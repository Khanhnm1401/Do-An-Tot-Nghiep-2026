# Hướng dẫn chạy dự án GlowSkin

File này hướng dẫn chạy **Website TMĐT + AI Marketing** trên máy local (Windows).

---

## 1. Cài phần mềm cần có

| Phần mềm | Ghi chú |
|---|---|
| **Node.js 20+** | Khuyến nghị **22 LTS** – kiểm tra: `node -v` |
| **Docker Desktop** | Bật Docker trước khi chạy database |
| **Git** | (tuỳ chọn) nếu clone từ GitHub |

Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026

---

## 2. Mở thư mục dự án

Trong PowerShell / Terminal:

```powershell
cd "C:\Users\Admin\Desktop\Đồ án 2026"
```

*(Đổi đường dẫn nếu bạn để project ở chỗ khác.)*

---

## 3. Bật database (PostgreSQL)

1. Mở **Docker Desktop**, đợi đến khi status **Running**.
2. Trong thư mục gốc dự án chạy:

```powershell
docker compose up -d
```

3. Kiểm tra container đang chạy:

```powershell
docker ps
```

Phải thấy container `ai-mkt-db` image **`pgvector/pgvector:pg16`** (Postgres cổng **5432**).

| Thông tin DB | Giá trị |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| Database | `ai_marketing` |
| User | `postgres` |
| Password | `123456` |

**RAG / pgvector** (sau khi DB healthy):

```powershell
cd backend
npx prisma migrate deploy
npm run pgvector:setup
npm run pgvector:reindex   # đồng bộ embedding 768 + dual-write
npm run pgvector:test
```

**Ảnh sản phẩm / banner local** (tránh phụ thuộc Unsplash/HuggingFace trên trình duyệt):

```powershell
cd backend
npm run images:localize
npm run images:localize-banners
```

Script tải ảnh remote → `backend/uploads/products/` (hoặc `uploads/banners/`) và cập nhật URL thành `/uploads/...` (Vite đã proxy `/uploads` → backend).

Nếu vừa đổi từ `postgres:16` sang `pgvector/pgvector:pg16` mà extension vẫn thiếu: `docker compose down` rồi `docker compose up -d` (volume `pgdata` giữ dữ liệu).

---

## 4. Chạy Backend (API)

Mở **terminal 1**:

```powershell
cd "C:\Users\Admin\Desktop\Đồ án 2026\backend"

# Lần đầu: copy file môi trường
copy .env.example .env

npm install
npx prisma migrate dev
npx prisma db seed
# (tuỳ chọn) thêm ~100 SP từ Hugging Face beautyproducts — CC BY-NC 4.0
npm run seed:hf-beauty
npm run dev
```

**Nguồn data HF:** [thebeautyapi/beautyproducts](https://huggingface.co/datasets/thebeautyapi/beautyproducts) — giấy phép **CC BY-NC 4.0** (chỉ demo/đồ án, không thương mại).

Khi thành công sẽ thấy dạng:

```text
API chạy tại http://localhost:5000
[cron] Đã đăng ký: huỷ đơn CK quá 24h ...
```

- Health check: http://localhost:5000/api/health  
- Ảnh upload: http://localhost:5000/uploads/...

### Biến môi trường AI (trong `backend/.env`)

```env
AI_MOCK=true
GEMINI_API_KEY=
```

- `AI_MOCK=true` → demo AI **không cần** key Gemini (khuyến nghị khi mới chạy).
- Muốn dùng Gemini thật: dán key vào `GEMINI_API_KEY` và đặt `AI_MOCK=false`.

---

## 5. Chạy Frontend (website)

Mở **terminal 2** (giữ terminal backend đang chạy):

```powershell
cd "C:\Users\Admin\Desktop\Đồ án 2026\frontend"

# Lần đầu
copy .env.example .env

npm install --legacy-peer-deps
npm run dev
```

Mở trình duyệt:

- Website: **http://localhost:5173**
- Admin: **http://localhost:5173/admin**

---

## 6. Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@shop.com` | `admin123` |
| Khách hàng | `customer@shop.com` | `123456` |

**Voucher demo:** `SALE10` (giảm 10%) · `GIAM50K` (giảm 50.000đ)

### Email đơn hàng & quên mật khẩu

- Đặt hàng / đổi trạng thái đơn → gửi email tới email tài khoản khách.
- Quên mật khẩu: `/forgot-password` → link trong email → `/reset-password?token=...`
- Không cấu hình SMTP: backend dùng **Ethereal** (in `Preview:` URL ra console).
- Production: điền SMTP vào `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=app-password
SMTP_FROM="GlowSkin <your@gmail.com>"
```

### Trang chính sách

- `/policies/dieu-khoan` · `/policies/doi-tra` · `/policies/bao-mat` · `/policies/van-chuyen`
- Link ở footer website.

### Đăng nhập / Đăng ký Google (OAuth)

1. Vào [Google Cloud Console](https://console.cloud.google.com/) → tạo project (hoặc chọn project sẵn).
2. **APIs & Services → OAuth consent screen** → External → điền tên app → Save.
3. **Credentials → Create credentials → OAuth client ID** → loại **Web application**.
4. Thêm:
   - **Authorized JavaScript origins:** `http://localhost:5173`
   - **Authorized redirect URIs:** `http://localhost:5173` (tuỳ chọn với GIS One Tap)
5. Copy **Client ID**, dán vào **cùng giá trị** ở 2 file:

```env
# backend/.env
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com

# frontend/.env
VITE_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
```

6. Restart backend + frontend (`npm run dev`). Trang `/login` sẽ hiện nút Google ở cả tab **Đăng nhập** và **Đăng ký**.
7. Lần đầu bấm Google với email mới → tự **đăng ký** tài khoản khách; lần sau → **đăng nhập**.

---

## 7. Quy trình lần sau (đã cài rồi)

Mỗi lần mở máy chỉ cần:

```powershell
# 1) Bật Docker Desktop rồi:
cd "C:\Users\Admin\Desktop\Đồ án 2026"
docker compose up -d

# 2) Terminal backend
cd backend
npm run dev

# 3) Terminal frontend
cd frontend
npm run dev
```

Không cần `migrate` / `seed` lại trừ khi đổi schema hoặc muốn reset dữ liệu demo.

---

## 8. Lỗi thường gặp

### Docker không chạy / không kết nối DB

```text
Can't reach database server at localhost:5432
```

→ Mở **Docker Desktop**, chờ sẵn sàng, rồi `docker compose up -d`.

### Port đang bị chiếm (EADDRINUSE · cổng 5000)

Backend tự giải phóng cổng trước khi chạy:

```powershell
cd backend
npm run restart
# hoặc
npm run free-port
npm run dev
```

Nếu vẫn lỗi: tắt hết Node cũ rồi chạy lại.

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
cd backend
npm run dev
```

- `5173` (frontend) bị chiếm → tắt terminal Vite cũ, hoặc đổi port Vite.

### Prisma EPERM khi `prisma generate` (Windows)

Process Node đang giữ file engine. Cách xử lý:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
cd backend
npx prisma generate
```

### Frontend cài package lỗi peer dependency

```powershell
cd frontend
npm install --legacy-peer-deps
```

### Muốn seed lại dữ liệu demo

```powershell
cd backend
npx prisma db seed
```

---

## 9. Checklist kiểm tra nhanh

1. http://localhost:5000/api/health → `{ "success": true }`
2. http://localhost:5173 → trang chủ GlowSkin
3. Đăng nhập admin → Dashboard / Sản phẩm / Đơn hàng / AI Marketing
4. Đăng nhập khách → thêm giỏ → checkout

---

## 10. Tài liệu khác trong repo

| File | Nội dung |
|---|---|
| `README.md` | Giới thiệu ngắn |
| `TIEN_DO.md` | Tiến độ đã làm |
| `WEBSITE_TMDT.md` | Đặc tả chức năng website |
| `YEU_CAU_DU_AN.md` | Yêu cầu AI Marketing |
| `CAY_THU_MUC.md` | Cấu trúc thư mục |
