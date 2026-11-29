# Thiệp mời tốt nghiệp – Nguyễn Thị Mộng Diễm

Website thiệp mời (React + Vite + Tailwind). Form xác nhận tham dự (RSVP) được lưu vào Google Sheet qua Google Apps Script.

## Chạy ở máy

```bash
npm install
npm run dev        # http://localhost:3000
```

Tạo file `.env.local` (cùng thư mục `package.json`):

```env
GOOGLE_SHEET_WEBHOOK_URL="https://script.google.com/macros/s/XXXX/exec"
```

Mã Apps Script để dán vào Google Sheet: `google-apps-script/Code.gs`.

## Cấu trúc backend

| Môi trường | File xử lý `/api/rsvp` |
| --- | --- |
| Chạy ở máy (`npm run dev`) | `server.ts` (Express) |
| Vercel | `api/rsvp.ts` (Serverless Function) |

## Deploy lên Vercel

1. Đẩy code lên GitHub (file `.env.local` và thư mục `data/` đã được `.gitignore` bỏ qua).
2. Vercel → **Add New → Project** → chọn repo này.
3. **Root Directory**: chọn thư mục chứa `package.json` (nếu repo có thư mục cha).
4. **Environment Variables**: thêm `GOOGLE_SHEET_WEBHOOK_URL` = URL Web App Apps Script.
5. Bấm **Deploy**. Kiểm tra: mở `https://<tên-miền>/api/rsvp` → phải thấy `{"ok":true,"googleSheetConfigured":true}`.

Nếu thêm/sửa biến môi trường sau khi deploy, cần vào **Deployments → Redeploy** để áp dụng.
