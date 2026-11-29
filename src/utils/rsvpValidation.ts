import type { RecipientGroupKey } from '../data/invitationData';

export type AttendanceStatus = 'attending' | 'declined';

export interface ValidatedRsvpPayload {
  name: string;
  normalizedName: string;
  attendance: AttendanceStatus;
  message: string;
}

export interface RsvpValidationErrors {
  name?: string;
  attendance?: string;
  message?: string;
  form?: string;
}

export type RsvpValidationResult =
  | { valid: true; data: ValidatedRsvpPayload }
  | { valid: false; errors: RsvpValidationErrors };

const MAX_NAME_LENGTH = 100;
const MIN_NAME_LENGTH = 2;
const MAX_MESSAGE_LENGTH = 300;

const ALLOWED_RECIPIENT_GROUPS: ReadonlySet<RecipientGroupKey> = new Set([
  'default',
  'ban',
  'anh',
  'chi',
  'em',
  'moinguoi',
]);

/**
 * Normalizes a guest's Vietnamese name for consistent duplicate detection.
 */
export function normalizeGuestName(rawName: string): string {
  return rawName
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('vi-VN');
}

/**
 * Strictly validates an RSVP payload on both client and server.
 */
export function validateRsvpPayload(input: unknown): RsvpValidationResult {
  if (!input || typeof input !== 'object') {
    return {
      valid: false,
      errors: { form: 'Dữ liệu xác nhận không hợp lệ.' },
    };
  }

  const record = input as Record<string, unknown>;
  const errors: RsvpValidationErrors = {};

  const rawName = typeof record.name === 'string' ? record.name.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
  if (!rawName) {
    errors.name = 'Vui lòng nhập họ và tên của bạn.';
  } else if (rawName.length < MIN_NAME_LENGTH) {
    errors.name = 'Họ và tên cần có ít nhất 2 ký tự.';
  } else if (rawName.length > MAX_NAME_LENGTH) {
    errors.name = `Họ và tên không vượt quá ${MAX_NAME_LENGTH} ký tự.`;
  }

  const rawAttendance = record.attendance;
  if (rawAttendance !== 'attending' && rawAttendance !== 'declined') {
    errors.attendance = 'Vui lòng chọn trạng thái tham dự của bạn.';
  }

  let cleanMessage = '';
  if (record.message !== undefined && record.message !== null) {
    if (typeof record.message !== 'string') {
      errors.message = 'Lời nhắn không hợp lệ.';
    } else {
      cleanMessage = record.message.normalize('NFC').trim();
      if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
        errors.message = `Lời nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự.`;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name: rawName,
      normalizedName: normalizeGuestName(rawName),
      attendance: rawAttendance as AttendanceStatus,
      message: cleanMessage,
    },
  };
}

export function buildGoogleMapsUrl(query: string): string {
  const params = new URLSearchParams({
    api: '1',
    query,
  });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export function buildGoogleCalendarUrl(options: {
  title: string;
  startUtc: string;
  endUtc: string;
  location: string;
  details: string;
}): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: options.title,
    dates: `${options.startUtc}/${options.endUtc}`,
    location: options.location,
    details: options.details,
    ctz: 'Asia/Ho_Chi_Minh',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function parseRecipientGroup(raw: string | null | undefined): RecipientGroupKey {
  if (!raw) return 'default';
  const normalized = raw.trim().toLowerCase() as RecipientGroupKey;
  return ALLOWED_RECIPIENT_GROUPS.has(normalized) ? normalized : 'default';
}
