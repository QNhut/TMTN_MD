/// <reference types="node" />
/**
 * Vercel Serverless Function: POST /api/rsvp
 * Hardened against CSRF, bot spam, oversized payloads, injection, and flood DoS.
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
const MAX_BODY_BYTES = 8 * 1024; // 8 KB hard cap
const DUPLICATE_MESSAGE =
  'Tên của bạn đã được ghi nhận trước đó rồi. Cảm ơn bạn đã gửi xác nhận cho Mộng Diễm nhé!';

// Bounded per-IP rate limit (chống spam/flood & chống tràn bộ nhớ)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 phút
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_BUCKETS = 2000;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function json(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim().slice(0, 64);
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64);
  return 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  // Dọn các bucket hết hạn nếu Map lớn để chống tấn công tràn RAM (OOM)
  if (ipBuckets.size >= MAX_BUCKETS) {
    for (const [key, value] of ipBuckets) {
      if (now >= value.resetAt) {
        ipBuckets.delete(key);
      }
    }
    if (ipBuckets.size >= MAX_BUCKETS) {
      const oldestKey = ipBuckets.keys().next().value;
      if (oldestKey) ipBuckets.delete(oldestKey);
    }
  }

  const bucket = ipBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function isSameOriginRequest(request: Request): boolean {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .trim()
    .toLowerCase();
  if (!host) return false;

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  // Cho phép test nội bộ khi host là localhost (không có Origin/Referer)
  return host.startsWith('localhost') || host.startsWith('127.0.0.1');
}

function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS_RE, '');
}

function validate(input: unknown):
  | {
      valid: true;
      honeypotTripped: boolean;
      data: { name: string; normalizedName: string; attendance: AttendanceStatus; message: string };
    }
  | { valid: false; errors: FieldErrors } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: { form: 'Dữ liệu xác nhận không hợp lệ.' } };
  }
  const record = input as Record<string, unknown>;

  // Honeypot field: người thật không thấy trường này, chỉ bot tự điền
  const honeypot = typeof record.website === 'string' ? record.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      valid: true,
      honeypotTripped: true,
      data: { name: '', normalizedName: '', attendance: 'attending', message: '' },
    };
  }

  const errors: FieldErrors = {};

  const name =
    typeof record.name === 'string'
      ? stripControlChars(record.name).normalize('NFC').trim().replace(/\s+/g, ' ')
      : '';
  if (!name) errors.name = 'Vui lòng nhập họ và tên của bạn.';
  else if (name.length < MIN_NAME_LENGTH) errors.name = 'Họ và tên cần có ít nhất 2 ký tự.';
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `Họ và tên không vượt quá ${MAX_NAME_LENGTH} ký tự.`;
  else if (/[<>]/.test(name)) errors.name = 'Họ và tên không được chứa ký tự đặc biệt < hoặc >.';

  const attendance = record.attendance;
  if (attendance !== 'attending' && attendance !== 'declined') {
    errors.attendance = 'Vui lòng chọn trạng thái tham dự của bạn.';
  }

  let message = '';
  if (record.message !== undefined && record.message !== null) {
    if (typeof record.message !== 'string') {
      errors.message = 'Lời nhắn không hợp lệ.';
    } else {
      message = stripControlChars(record.message).normalize('NFC').trim();
      if (message.length > MAX_MESSAGE_LENGTH) {
        errors.message = `Lời nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự.`;
      }
    }
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    honeypotTripped: false,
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

// Health check tối giản — không tiết lộ cấu hình hay dữ liệu nội bộ
export async function GET(): Promise<Response> {
  return json({ ok: true });
}

export async function POST(request: Request): Promise<Response> {
  // 1. Chống CSRF / gọi trái phép từ domain lạ
  if (!isSameOriginRequest(request)) {
    return json({ code: 'FORBIDDEN', error: 'Yêu cầu không hợp lệ.' }, 403);
  }

  // 2. Bắt buộc Content-Type: application/json
  const reqContentType = (request.headers.get('content-type') || '').toLowerCase();
  if (!reqContentType.includes('application/json')) {
    return json({ code: 'UNSUPPORTED_MEDIA_TYPE', error: 'Định dạng dữ liệu không được hỗ trợ.' }, 415);
  }

  // 3. Chặn payload quá lớn chống tràn bộ nhớ / DoS
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return json({ code: 'PAYLOAD_TOO_LARGE', error: 'Dữ liệu gửi lên quá lớn.' }, 413);
  }

  // 4. Giới hạn tần suất theo IP
  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return json(
      { code: 'RATE_LIMITED', error: 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau ít phút nhé.' },
      429,
      { 'Retry-After': String(rate.retryAfterSec) },
    );
  }

  const webhookUrl = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
  const secret = (process.env.GOOGLE_SHEET_SECRET || '').trim();

  if (!webhookUrl) {
    console.error('[RSVP] Thiếu biến môi trường GOOGLE_SHEET_WEBHOOK_URL trên Vercel.');
    return json(
      {
        code: 'SERVICE_UNAVAILABLE',
        error: 'Hệ thống xác nhận đang tạm bảo trì. Vui lòng thử lại sau nhé!',
      },
      503,
    );
  }

  let body: unknown = null;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return json({ code: 'PAYLOAD_TOO_LARGE', error: 'Dữ liệu gửi lên quá lớn.' }, 413);
    }
    body = JSON.parse(rawBody);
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

  // Nếu bot điền honeypot → từ chối mà không gọi sang Google Sheet
  if (validation.honeypotTripped) {
    return json({ code: 'VALIDATION_ERROR', error: 'Yêu cầu không hợp lệ.' }, 400);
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
      console.error('[RSVP] Apps Script trả về HTML (kiểm tra quyền "Bất kỳ ai").');
      return json(
        {
          code: 'UPSTREAM_ERROR',
          error: 'Hệ thống chưa thể lưu xác nhận lúc này. Vui lòng thử lại sau giây lát.',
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
      console.error('[RSVP] Apps Script lỗi:', response.status);
      return json(
        {
          code: 'UPSTREAM_ERROR',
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
        code: 'UPSTREAM_ERROR',
        error: 'Không thể kết nối đến máy chủ lưu xác nhận lúc này. Vui lòng thử lại sau giây lát.',
      },
      502,
    );
  }
}
