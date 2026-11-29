/// <reference types="node" />
/**
 * Vercel Serverless Function: GET /api/media?id=1..4
 * Phục vụ ảnh chân dung riêng tư từ thư mục private-media (không public trên CDN).
 * Chặn mở trực tiếp link ảnh ở tab mới, hotlink từ trang khác, và tải qua curl/wget.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_MEDIA: Record<string, string> = {
  '1': 'photo-1.jpg',
  '2': 'photo-2.jpg',
  '3': 'photo-3.jpg',
  '4': 'photo-4.jpg',
};

function forbidden(): Response {
  return new Response('Forbidden', {
    status: 403,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isAuthorizedMediaRequest(request: Request): boolean {
  // Bắt buộc header nội bộ từ fetch() — mở URL trực tiếp trên thanh địa chỉ sẽ không có header này
  if (request.headers.get('x-media-request') !== '1') {
    return false;
  }

  // Chặn mở tab mới (navigate) hoặc nhúng từ domain khác
  const secFetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin') {
    return false;
  }

  const secFetchMode = (request.headers.get('sec-fetch-mode') || '').toLowerCase();
  if (secFetchMode && secFetchMode === 'navigate') {
    return false;
  }

  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .trim()
    .toLowerCase();
  if (!host) {
    return false;
  }

  const referer = request.headers.get('referer');
  if (!referer) {
    return false;
  }

  try {
    return new URL(referer).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

export async function GET(request: Request): Promise<Response> {
  if (!isAuthorizedMediaRequest(request)) {
    return forbidden();
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  const filename = ALLOWED_MEDIA[id];

  if (!filename) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  try {
    const mediaDir = path.resolve(process.cwd(), 'private-media');
    const filePath = path.resolve(mediaDir, filename);
    if (!filePath.startsWith(mediaDir + path.sep)) {
      return forbidden();
    }

    const bytes = await fs.readFile(filePath);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Disposition': 'inline',
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    });
  } catch {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
