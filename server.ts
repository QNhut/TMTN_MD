import express from 'express';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { validateRsvpPayload, type AttendanceStatus } from './src/utils/rsvpValidation';

interface StoredRsvpRecord {
  id: string;
  name: string;
  normalizedName: string;
  attendance: AttendanceStatus;
  message: string;
  submittedAt: string;
}

type GoogleSheetSyncResult =
  | { status: 'synced' }
  | { status: 'duplicate'; message: string }
  | { status: 'error'; message: string };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env and .env.local (.env.local takes precedence)
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '.env.local'), override: true });

const DATA_DIR = path.resolve(__dirname, 'data');
const RSVP_FILE_PATH = path.resolve(DATA_DIR, 'rsvps.json');

// Confine storage path strictly inside DATA_DIR
if (!RSVP_FILE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('RSVP storage path escapes confined data directory');
}

const PORT = Number(process.env.PORT) || 3000;
const ENV_FILE_PATH = path.resolve(__dirname, '.env');
const ENV_LOCAL_FILE_PATH = path.resolve(__dirname, '.env.local');
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_BUCKETS = 2000;

const ipBuckets = new Map<string, { count: number; resetAt: number }>();
let writeChain: Promise<void> = Promise.resolve();

async function getGoogleSheetConfig(): Promise<{ webhookUrl: string; secret: string }> {
  let webhookUrl = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
  let secret = (process.env.GOOGLE_SHEET_SECRET || '').trim();

  for (const envPath of [ENV_FILE_PATH, ENV_LOCAL_FILE_PATH]) {
    try {
      const raw = await fs.readFile(envPath, 'utf8');
      const parsed = dotenv.parse(raw);
      if (parsed.GOOGLE_SHEET_WEBHOOK_URL !== undefined) {
        webhookUrl = parsed.GOOGLE_SHEET_WEBHOOK_URL.trim();
      }
      if (parsed.GOOGLE_SHEET_SECRET !== undefined) {
        secret = parsed.GOOGLE_SHEET_SECRET.trim();
      }
    } catch {
      // File may not exist
    }
  }

  return { webhookUrl, secret };
}

function formatVietnamTimestamp(isoDate: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(isoDate));
}

async function syncRsvpToGoogleSheet(
  entry: StoredRsvpRecord,
  config: { webhookUrl: string; secret: string },
): Promise<GoogleSheetSyncResult> {
  if (!config.webhookUrl) {
    return { status: 'synced' };
  }

  try {
    const response = await fetch(config.webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: entry.id,
        submittedAt: entry.submittedAt,
        submittedAtVi: formatVietnamTimestamp(entry.submittedAt),
        name: entry.name,
        normalizedName: entry.normalizedName,
        attendance: entry.attendance,
        attendanceLabel: entry.attendance === 'attending' ? 'Mình sẽ đến' : 'Mình bận mất rồi',
        message: entry.message,
        secret: config.secret,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const contentType = response.headers.get('content-type') || '';
    const rawText = await response.text();

    if (contentType.includes('text/html')) {
      console.error(
        '[Google Sheet RSVP] Apps Script trả về trang HTML thay vì JSON. Hãy kiểm tra quyền truy cập Web App đã chọn "Bất kỳ ai (Anyone)" và URL kết thúc bằng /exec chưa.',
      );
      return {
        status: 'error',
        message: 'Hệ thống Google Sheet chưa được cấp quyền truy cập công khai. Vui lòng thử lại sau.',
      };
    }

    let parsed: { ok?: boolean; code?: string; error?: string } | null = null;
    try {
      parsed = JSON.parse(rawText) as { ok?: boolean; code?: string; error?: string };
    } catch {
      parsed = null;
    }

    if (parsed?.code === 'DUPLICATE_RSVP') {
      return {
        status: 'duplicate',
        message:
          parsed.error ||
          'Tên của bạn đã được ghi nhận trước đó rồi. Cảm ơn bạn đã gửi xác nhận cho Mộng Diễm nhé!',
      };
    }

    if (!response.ok || !parsed?.ok) {
      console.error('[Google Sheet RSVP] Lỗi phản hồi từ Apps Script:', response.status, rawText);
      return {
        status: 'error',
        message: 'Hệ thống chưa thể đồng bộ xác nhận lên Google Sheet lúc này. Vui lòng thử lại sau giây lát.',
      };
    }

    return { status: 'synced' };
  } catch (err) {
    console.error('[Google Sheet RSVP] Lỗi kết nối Google Apps Script:', err);
    return {
      status: 'error',
      message: 'Không thể kết nối đến Google Sheet lúc này. Vui lòng thử lại sau giây lát.',
    };
  }
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipBuckets.size >= MAX_BUCKETS) {
    for (const [key, val] of ipBuckets) {
      if (now >= val.resetAt) ipBuckets.delete(key);
    }
    if (ipBuckets.size >= MAX_BUCKETS) {
      const oldestKey = ipBuckets.keys().next().value;
      if (oldestKey) ipBuckets.delete(oldestKey);
    }
  }
  const bucket = ipBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

async function readRsvpRecords(): Promise<StoredRsvpRecord[]> {
  try {
    const raw = await fs.readFile(RSVP_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as StoredRsvpRecord[];
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeRsvpRecords(records: StoredRsvpRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(DATA_DIR, `rsvps.${crypto.randomUUID()}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Temporary file path escapes confined data directory');
  }
  await fs.writeFile(tempPath, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(tempPath, RSVP_FILE_PATH);
}

function enqueueMutation<T>(task: () => Promise<T>): Promise<T> {
  const next = writeChain.then(task, task);
  writeChain = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    );
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });
  app.use(express.json({ limit: '8kb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  const ALLOWED_PRIVATE_MEDIA: Record<string, string> = {
    '1': 'photo-1.jpg',
    '2': 'photo-2.jpg',
    '3': 'photo-3.jpg',
    '4': 'photo-4.jpg',
  };

  app.get('/api/media', async (req, res) => {
    if (req.headers['x-media-request'] !== '1') {
      res.status(403).type('text/plain').send('Forbidden');
      return;
    }

    const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().toLowerCase();
    const referer = (req.headers.referer || '').toString();
    let refererValid = false;
    try {
      refererValid = Boolean(referer && host && new URL(referer).host.toLowerCase() === host);
    } catch {
      refererValid = false;
    }
    if (!refererValid) {
      res.status(403).type('text/plain').send('Forbidden');
      return;
    }

    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    const filename = ALLOWED_PRIVATE_MEDIA[id];
    if (!filename) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }

    try {
      const mediaDir = path.resolve(__dirname, 'private-media');
      const filePath = path.resolve(mediaDir, filename);
      if (!filePath.startsWith(mediaDir + path.sep)) {
        res.status(403).type('text/plain').send('Forbidden');
        return;
      }
      const bytes = await fs.readFile(filePath);
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
      res.send(bytes);
    } catch {
      res.status(404).type('text/plain').send('Not Found');
    }
  });

  app.post('/api/rsvp', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: 'Bạn thao tác hơi nhanh. Vui lòng thử lại sau ít phút nhé.',
      });
      return;
    }

    // Chặn bot tự điền trường honeypot ẩn
    if (
      req.body &&
      typeof req.body === 'object' &&
      typeof (req.body as Record<string, unknown>).website === 'string' &&
      ((req.body as Record<string, unknown>).website as string).trim().length > 0
    ) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: 'Yêu cầu không hợp lệ.',
      });
      return;
    }

    const validation = validateRsvpPayload(req.body);
    if (!validation.valid) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        error: validation.errors.form || validation.errors.name || validation.errors.attendance || validation.errors.message,
        errors: validation.errors,
      });
      return;
    }

    try {
      const entry: StoredRsvpRecord = {
        id: crypto.randomUUID(),
        name: validation.data.name,
        normalizedName: validation.data.normalizedName,
        attendance: validation.data.attendance,
        message: validation.data.message,
        submittedAt: new Date().toISOString(),
      };

      const sheetConfig = await getGoogleSheetConfig();
      if (sheetConfig.webhookUrl) {
        const sheetResult = await syncRsvpToGoogleSheet(entry, sheetConfig);
        if (sheetResult.status === 'duplicate') {
          res.status(409).json({
            code: 'DUPLICATE_RSVP',
            error: sheetResult.message,
          });
          return;
        }
        if (sheetResult.status === 'error') {
          res.status(502).json({
            code: 'GOOGLE_SHEET_ERROR',
            error: sheetResult.message,
          });
          return;
        }

        // Lưu bản sao dự phòng tại data/rsvps.json (không chặn nếu Sheet đã ghi thành công)
        void enqueueMutation(async () => {
          const records = await readRsvpRecords();
          const filtered = records.filter((item) => item.normalizedName !== entry.normalizedName);
          filtered.push(entry);
          await writeRsvpRecords(filtered);
        }).catch((err) => {
          console.warn('[Local RSVP Backup] Không thể ghi bản sao local:', err);
        });

        res.status(201).json({
          ok: true,
          rsvp: {
            id: entry.id,
            name: entry.name,
            attendance: entry.attendance,
            submittedAt: entry.submittedAt,
          },
        });
        return;
      }

      // Chế độ mặc định khi chưa cấu hình GOOGLE_SHEET_WEBHOOK_URL: lưu local tại data/rsvps.json
      const result = await enqueueMutation(async () => {
        const records = await readRsvpRecords();
        const duplicate = records.find(
          (item) => item.normalizedName === validation.data.normalizedName,
        );

        if (duplicate) {
          return { duplicate: true as const, existing: duplicate };
        }

        records.push(entry);
        await writeRsvpRecords(records);

        return { duplicate: false as const, entry };
      });

      if (result.duplicate) {
        res.status(409).json({
          code: 'DUPLICATE_RSVP',
          error:
            'Tên của bạn đã được ghi nhận trước đó rồi. Cảm ơn bạn đã gửi xác nhận cho Mộng Diễm nhé!',
        });
        return;
      }

      res.status(201).json({
        ok: true,
        rsvp: {
          id: result.entry.id,
          name: result.entry.name,
          attendance: result.entry.attendance,
          submittedAt: result.entry.submittedAt,
        },
      });
    } catch {
      res.status(500).json({
        code: 'STORAGE_ERROR',
        error: 'Hệ thống chưa thể lưu xác nhận lúc này. Vui lòng thử lại sau giây lát.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const initialSheetConfig = await getGoogleSheetConfig();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Graduation invitation server running on http://localhost:${PORT}`);
    if (initialSheetConfig.webhookUrl) {
      console.log('Google Sheets RSVP sync: ENABLED');
    } else {
      console.log('Google Sheets RSVP sync: NOT CONFIGURED (đang lưu tạm vào data/rsvps.json)');
    }
  });
}

void createServer();
