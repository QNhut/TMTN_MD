/// <reference types="node" />
/**
 * Vercel Serverless Function: POST /api/rsvp
 * Nhận xác nhận tham dự từ website và chuyển tiếp sang Google Apps Script (Google Sheet).
 *
 * File này tự chứa toàn bộ logic (không import file nội bộ) để chạy ổn định trên Vercel.
 * Cần cấu hình biến môi trường trên Vercel: GOOGLE_SHEET_WEBHOOK_URL (và tùy chọn GOOGLE_SHEET_SECRET).
 */

type AttendanceStatus = 'attending' | 'declined';

interface FieldErrors {
  name?: string;
  attendance?: string;
  message?: string;
  form?: string;
}

const MAX_NAME_LENGTH = 100;
const MIN_NAME_LENGTH = 2;
const MAX_MESSAGE_LENGTH = 300;
const DUPLICATE_MESSAGE =
  'Tên của bạn đã được ghi nhận trước đó rồi. Cảm ơn bạn đã gửi xác nhận cho Mộng Diễm nhé!';

// Best-effort rate limit per warm instance
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  bucket.count += 1;
  return true;
}

function validate(input: unknown):
  | { valid: true; data: { name: string; normalizedName: string; attendance: AttendanceStatus; message: string } }
  | { valid: false; errors: FieldErrors } {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: { form: 'Dữ liệu xác nhận không hợp lệ.' } };
  }
  const record = input as Record<string, unknown>;
  const errors: FieldErrors = {};

  const name =
    typeof record.name === 'string' ? record.name.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
  if (!name) errors.name = 'Vui lòng nhập họ và tên của bạn.';
  else if (name.length < MIN_NAME_LENGTH) errors.name = 'Họ và tên cần có ít nhất 2 ký tự.';
  else if (name.length > MAX_NAME_LENGTH) errors.name = `Họ và tên không vượt quá ${MAX_NAME_LENGTH} ký tự.`;

  const attendance = record.attendance;
  if (attendance !== 'attending' && attendance !== 'declined') {
    errors.attendance = 'Vui lòng chọn trạng thái tham dự của bạn.';
  }

  let message = '';
  if (record.message !== undefined && record.message !== null) {
    if (typeof record.message !== 'string') errors.message = 'Lời nhắn không hợp lệ.';
    else {
      message = record.message.normalize('NFC').trim();
      if (message.length > MAX_MESSAGE_LENGTH) errors.message = `Lời nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự.`;
    }
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    data: {
      name,
      normalizedName: name.toLocaleLowerCase('vi-VN'),
      attendance: attendance as AttendanceStatus,
      message,
    },
  };
}

function formatVietnamTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export async function GET(): Promise<Response> {
  return json({
    ok: true,
    googleSheetConfigured: Boolean((process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim()),
  });
}

export async function POST(request: Request): Promise<Response> {
  const webhookUrl = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
  const secret = (process.env.GOOGLE_SHEET_SECRET || '').trim();

  if (!webhookUrl) {
    console.error('[RSVP] Thiếu biến môi trường GOOGLE_SHEET_WEBHOOK_URL trên Vercel.');
    return json(
      {
        code: 'NOT_CONFIGURED',
        error: 'Hệ thống xác nhận chưa được cấu hình. Vui lòng báo lại cho Mộng Diễm nhé!',
      },
      500,
    );
  }

  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (!checkRateLimit(ip)) {
    return json(
      { code: 'RATE_LIMITED', error: 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau ít phút nhé.' },
      429,
    );
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const validation = validate(body);
  if (!validation.valid) {
    const e = validation.errors;
    return json(
      { code: 'VALIDATION_ERROR', error: e.form || e.name || e.attendance || e.message, errors: e },
      400,
    );
  }

  const now = new Date();
  const entry = {
    id: crypto.randomUUID(),
    submittedAt: now.toISOString(),
    ...validation.data,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: entry.id,
        submittedAt: entry.submittedAt,
        submittedAtVi: formatVietnamTimestamp(now),
        name: entry.name,
        normalizedName: entry.normalizedName,
        attendance: entry.attendance,
        attendanceLabel: entry.attendance === 'attending' ? 'Mình sẽ đến' : 'Mình bận mất rồi',
        message: entry.message,
        secret,
      }),
      signal: AbortSignal.timeout(25000),
    });

    const contentType = response.headers.get('content-type') || '';
    const rawText = await response.text();

    if (contentType.includes('text/html')) {
      console.error('[RSVP] Apps Script trả về HTML (có thể chưa đặt quyền "Bất kỳ ai").');
      return json(
        {
          code: 'GOOGLE_SHEET_ERROR',
          error: 'Hệ thống Google Sheet chưa được cấp quyền truy cập công khai. Vui lòng thử lại sau.',
        },
        502,
      );
    }

    let parsed: { ok?: boolean; code?: string; error?: string } | null = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    if (parsed?.code === 'DUPLICATE_RSVP') {
      return json({ code: 'DUPLICATE_RSVP', error: parsed.error || DUPLICATE_MESSAGE }, 409);
    }

    if (!response.ok || !parsed?.ok) {
      console.error('[RSVP] Apps Script lỗi:', response.status, rawText.slice(0, 500));
      return json(
        {
          code: 'GOOGLE_SHEET_ERROR',
          error: 'Hệ thống chưa thể lưu xác nhận lúc này. Vui lòng thử lại sau giây lát.',
        },
        502,
      );
    }

    return json(
      {
        ok: true,
        rsvp: {
          id: entry.id,
          name: entry.name,
          attendance: entry.attendance,
          submittedAt: entry.submittedAt,
        },
      },
      201,
    );
  } catch (err) {
    console.error('[RSVP] Không kết nối được Apps Script:', err);
    return json(
      {
        code: 'GOOGLE_SHEET_ERROR',
        error: 'Không thể kết nối đến Google Sheet lúc này. Vui lòng thử lại sau giây lát.',
      },
      502,
    );
  }
}
