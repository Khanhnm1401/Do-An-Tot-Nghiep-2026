# Đồ án tốt nghiệp 2026 – GlowSkin (TMĐT + AI Marketing)

Website thương mại điện tử mỹ phẩm/skincare (React + Node.js) tích hợp module **AI Marketing** (Gemini + RAG).

**Repo:** https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026

---

## Công nghệ

| Thành phần | Stack |
|---|---|
| Frontend | React + Vite + Ant Design |
| Backend | Node.js + Express + Prisma |
| Database | PostgreSQL 16 (+ extension **pgvector** nếu có) |

> **Lưu ý RAG:** Có pgvector → tìm kiếm vector nhanh. Không có pgvector → hệ thống **vẫn chạy**, RAG fallback sang cosine trên JSON. Website / admin / AI Marketing đều dùng được.

---

## Yêu cầu chung (máy nào cũng cần)

1. **Git**
2. **Node.js 20+** (khuyến nghị **22 LTS** — xem file `.nvmrc`)
   - Kiểm tra: `node -v` và `npm -v`
   - Tải: https://nodejs.org/
3. **PostgreSQL 16** — chọn **một** trong hai cách bên dưới:
   - **Cách A:** Docker Desktop (nhanh, đủ pgvector sẵn)
   - **Cách B:** Cài PostgreSQL trực tiếp trên máy (**không cần Docker**)

---

## 0. Clone dự án

```powershell
git clone https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026.git
cd Do-An-Tot-Nghiep-2026
```

*(Nếu đã có sẵn thư mục dự án thì `cd` vào thư mục gốc chứa `docker-compose.yml`, `backend`, `frontend`.)*

---

# Cách A — Có Docker (khuyến nghị)

### A1. Cài & bật Docker Desktop

1. Cài [Docker Desktop](https://www.docker.com/products/docker-desktop/)
2. Mở Docker Desktop → đợi status **Running**
3. Trong thư mục gốc dự án:

```powershell
docker compose up -d
docker ps
```

Phải thấy container `ai-mkt-db` (image `pgvector/pgvector:pg16`, cổng **5432**).

| Thông tin DB | Giá trị |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| Database | `ai_marketing` |
| User | `postgres` |
| Password | `123456` |

→ Sang mục **[Chạy Backend + Frontend](#chạy-backend--frontend)** (dùng chung cho cả A và B).

---

# Cách B — Không có Docker (PostgreSQL cài local)

Làm lần lượt các bước dưới đây trên **Windows**. Linux/macOS tương tự (đổi lệnh cài package cho phù hợp).

### B1. Cài PostgreSQL 16

1. Tải installer: https://www.enterprisedb.com/downloads/postgres-postgresql-downloads  
   (chọn **Windows x86-64**, bản **16.x**)
2. Cài đặt:
   - Port: **5432**
   - Superuser password: đặt **`123456`** (trùng `.env.example` — hoặc nhớ mật khẩu rồi sửa `DATABASE_URL` sau)
   - Có thể bỏ chọn Stack Builder nếu không cần
3. Đảm bảo dịch vụ PostgreSQL đang chạy (Services → `postgresql-x64-16` → Running)

### B2. Tạo database `ai_marketing`

Mở **SQL Shell (psql)** hoặc **pgAdmin**, đăng nhập user `postgres`, chạy:

```sql
CREATE DATABASE ai_marketing;
```

Hoặc bằng PowerShell (nếu `psql` đã có trong PATH):

```powershell
psql -U postgres -c "CREATE DATABASE ai_marketing;"
```

*(Nhập mật khẩu `123456` khi được hỏi.)*

### B3. (Tuỳ chọn) Cài extension pgvector

- **Không bắt buộc** để chạy website / admin / AI Marketing (demo mock).
- Nếu muốn badge **RAG · pgvector** giống Docker:
  - Cách dễ nhất vẫn là dùng **Cách A (Docker)** với image `pgvector/pgvector:pg16`
  - Hoặc tự build/cài [pgvector](https://github.com/pgvector/pgvector) trên Postgres local (phức tạp hơn trên Windows)

Không cài được pgvector → bỏ qua, tiếp tục các bước dưới. Backend sẽ dùng RAG JSON.

### B4. Kiểm tra kết nối

```powershell
psql -U postgres -d ai_marketing -c "SELECT version();"
```

Thành công → sang mục tiếp theo.

---

# Chạy Backend + Frontend

Áp dụng sau khi DB đã sẵn (Cách A hoặc B).

## 1. Backend (terminal 1)

```powershell
cd backend

# Lần đầu: tạo file môi trường
copy .env.example .env
# macOS / Linux: cp .env.example .env

# Nếu mật khẩu Postgres khác 123456, sửa dòng DATABASE_URL trong .env:
# DATABASE_URL=postgresql://postgres:MAT_KHAU_CUA_BAN@localhost:5432/ai_marketing?schema=public

npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Khi OK sẽ thấy dạng:

```text
API chạy tại http://localhost:5000
```

- Health: http://localhost:5000/api/health → `{ "success": true, ... }`

### (Tuỳ chọn) Sau khi DB + migrate OK

```powershell
# Có Docker/pgvector: bật cột vector + reindex
npm run pgvector:setup
npm run pgvector:reindex

# Thêm ~100 SP mẫu (HF beauty — CC BY-NC 4.0, chỉ demo)
npm run seed:hf-beauty

# Tải ảnh về local (tránh phụ thuộc URL ngoài)
npm run images:localize
npm run images:localize-banners
```

### AI mặc định (không cần key)

Trong `backend/.env` (đã copy từ `.env.example`):

```env
AI_MOCK=true
GEMINI_API_KEY=
```

- `AI_MOCK=true` → AI Marketing chạy **mock**, không cần Gemini.
- Muốn Gemini thật: lấy key tại https://aistudio.google.com/apikey → điền `GEMINI_API_KEY` → đặt `AI_MOCK=false` → restart backend.

---

## 2. Frontend (terminal 2 — giữ backend đang chạy)

```powershell
cd frontend

copy .env.example .env
# macOS / Linux: cp .env.example .env

npm install --legacy-peer-deps
npm run dev
```

Mở trình duyệt:

| URL | Mô tả |
|---|---|
| http://localhost:5173 | Website khách |
| http://localhost:5173/admin | Admin |
| http://localhost:5000/api/health | Kiểm tra API |

---

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@shop.com` | `admin123` |
| Khách | `customer@shop.com` | `123456` |

**Voucher demo:** `SALE10` (giảm 10%) · `GIAM50K` (giảm 50.000đ)

---

## Checklist “chạy thành công 100%”

Làm lần lượt, đánh dấu từng mục:

1. [ ] `node -v` ≥ 20
2. [ ] Postgres lắng nghe `localhost:5432` (Docker **hoặc** cài local)
3. [ ] Database `ai_marketing` tồn tại
4. [ ] `backend/.env` và `frontend/.env` đã tạo từ `.env.example`
5. [ ] `cd backend` → `npm install` → `npx prisma migrate deploy` → `npx prisma db seed` → `npm run dev` **không lỗi**
6. [ ] http://localhost:5000/api/health trả `success: true`
7. [ ] `cd frontend` → `npm install --legacy-peer-deps` → `npm run dev` **không lỗi**
8. [ ] http://localhost:5173 mở được trang chủ
9. [ ] Đăng nhập admin `admin@shop.com` / `admin123` → vào **AI Marketing**, **Đơn hàng**, **Sản phẩm**
10. [ ] Đăng nhập khách → thêm giỏ → checkout (luồng cơ bản)

Đủ 10 mục trên = máy mới đã chạy ổn định cho demo đồ án.

---

## Mỗi lần mở máy sau này (đã cài rồi)

**Có Docker:**

```powershell
cd Do-An-Tot-Nghiep-2026
docker compose up -d
# terminal 1
cd backend
npm run dev
# terminal 2
cd frontend
npm run dev
```

**Không Docker:** chỉ cần Postgres Windows service đang Running, rồi chạy `npm run dev` ở `backend` và `frontend` như trên.

Không cần `migrate` / `seed` lại trừ khi đổi schema hoặc muốn reset data demo.

---

## Lỗi thường gặp & cách xử lý

### `Can't reach database server at localhost:5432`

- **Docker:** mở Docker Desktop → `docker compose up -d` → `docker ps` thấy `ai-mkt-db`
- **Local:** Services → bật PostgreSQL; kiểm tra port 5432; đúng mật khẩu trong `DATABASE_URL`

### Port 5000 bị chiếm (`EADDRINUSE`)

```powershell
cd backend
npm run restart
# hoặc
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
npm run dev
```

### Frontend lỗi peer dependency khi `npm install`

```powershell
cd frontend
npm install --legacy-peer-deps
```

### Prisma `EPERM` / generate fail trên Windows

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
cd backend
npx prisma generate
```

### Muốn seed lại dữ liệu demo

```powershell
cd backend
npx prisma db seed
```

### Extension `vector` / pgvector không có

Không chặn chạy app. Bỏ qua `npm run pgvector:*` hoặc chuyển sang Cách A (Docker).

### Email / quên mật khẩu

- Không cấu hình SMTP → backend dùng **Ethereal**, in URL preview trong console.
- Production / Brevo / Gmail: điền `SMTP_*` trong `backend/.env` (xem `backend/.env.example`).

### Google Đăng nhập (tuỳ chọn)

1. [Google Cloud Console](https://console.cloud.google.com/) → OAuth Client (Web)
2. Authorized JavaScript origins: `http://localhost:5173`
3. Điền **cùng Client ID** vào:
   - `backend/.env` → `GOOGLE_CLIENT_ID=`
   - `frontend/.env` → `VITE_GOOGLE_CLIENT_ID=`
4. Restart backend + frontend

---

## Tài liệu thêm

| File | Nội dung |
|---|---|
| `HUONG_DAN_CHAY.md` | Hướng dẫn chạy chi tiết / ghi chú thêm |
| `docs/bao-cao/` | Báo cáo đồ án, Q&A hội đồng, hướng dẫn demo |
| `WEBSITE_TMDT.md` | Đặc tả chức năng website |
| `YEU_CAU_DU_AN.md` | Yêu cầu AI Marketing |
| `CAY_THU_MUC.md` | Cấu trúc thư mục |
| `TIEN_DO.md` | Tiến độ |
| `design-system/glowskin/MASTER.md` | Brand / design tokens GlowSkin |
