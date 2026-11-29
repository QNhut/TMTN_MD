/**
 * Google Apps Script – Nhận dữ liệu xác nhận tham dự (RSVP) từ website thiệp mời tốt nghiệp
 * và ghi tự động vào Google Sheet.
 *
 * HƯỚNG DẪN NHANH:
 * 1. Mở Google Sheet của bạn -> Tiện ích mở rộng (Extensions) -> Apps Script.
 * 2. Xóa code mặc định, dán toàn bộ file này vào và nhấn Lưu (Ctrl+S / Cmd+S).
 * 3. Bấm Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment) -> Ứng dụng web (Web app):
 *    - Thực thi dưới tên (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 4. Copy URL Web App (dạng https://script.google.com/macros/s/.../exec)
 *    và dán vào biến GOOGLE_SHEET_WEBHOOK_URL trong file MD/.env.local.
 */

// (Tùy chọn) Đặt mã bí mật nếu muốn chỉ backend của bạn mới được ghi vào Sheet.
// Nếu đặt giá trị ở đây, hãy đặt giống hệt ở biến GOOGLE_SHEET_SECRET trong MD/.env.local.
const SECRET_TOKEN = '';

// Tên tab trong Google Sheet (nếu chưa có sẽ tự dùng tab đầu tiên đang mở)
const PREFERRED_SHEET_NAME = 'RSVP';

const HEADERS = [
  'Thời gian gửi',
  'Họ và tên',
  'Trạng thái',
  'Lời nhắn',
  'Mã xác nhận',
  'Tên chuẩn hóa',
];

function getTargetSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(PREFERRED_SHEET_NAME) || ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#9C2527');
    headerRange.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function sanitizeCell_(value) {
  const str = String(value == null ? '' : value);
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function normalizeName_(rawName) {
  return String(rawName || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'graduation-rsvp-google-sheet',
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return jsonResponse_({
      ok: false,
      code: 'BUSY',
      error: 'Hệ thống đang xử lý nhiều yêu cầu. Vui lòng thử lại sau giây lát.',
    });
  }

  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);

    if (SECRET_TOKEN && data.secret !== SECRET_TOKEN) {
      return jsonResponse_({
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Sai mã xác thực GOOGLE_SHEET_SECRET.',
      });
    }

    const name = String(data.name || '').trim();
    const normalizedName = data.normalizedName
      ? String(data.normalizedName).trim()
      : normalizeName_(name);
    const attendanceLabel =
      data.attendanceLabel ||
      (data.attendance === 'attending' ? 'Mình sẽ đến' : 'Mình bận mất rồi');
    const message = String(data.message || '').trim();
    const id = String(data.id || Utilities.getUuid());
    const submittedAtVi =
      data.submittedAtVi ||
      Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');

    if (!name) {
      return jsonResponse_({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Thiếu họ và tên.',
      });
    }

    const sheet = getTargetSheet_();
    const lastRow = sheet.getLastRow();

    // Kiểm tra trùng tên trong cột F (Tên chuẩn hóa) hoặc cột B (Họ và tên)
    if (lastRow > 1) {
      const existingValues = sheet.getRange(2, 2, lastRow - 1, 5).getValues();
      for (let i = 0; i < existingValues.length; i++) {
        const rowName = normalizeName_(existingValues[i][0]);
        const rowNormalized = String(existingValues[i][4] || '').trim().toLowerCase();
        if (rowNormalized === normalizedName || rowName === normalizedName) {
          return jsonResponse_({
            ok: false,
            code: 'DUPLICATE_RSVP',
            error:
              'Tên của bạn đã được ghi nhận trước đó rồi. Cảm ơn bạn đã gửi xác nhận cho Mộng Diễm nhé!',
          });
        }
      }
    }

    sheet.appendRow([
      sanitizeCell_(submittedAtVi),
      sanitizeCell_(name),
      sanitizeCell_(attendanceLabel),
      sanitizeCell_(message),
      sanitizeCell_(id),
      sanitizeCell_(normalizedName),
    ]);

    return jsonResponse_({
      ok: true,
      id: id,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      code: 'SCRIPT_ERROR',
      error: err && err.message ? err.message : 'Lỗi không xác định khi ghi Google Sheet.',
    });
  } finally {
    lock.releaseLock();
  }
}
