# Đồ án tốt nghiệp 2026 – Website TMĐT + AI Marketing

Website thương mại điện tử mỹ phẩm/skincare (React + Node.js) tích hợp module AI Marketing.

## Công nghệ

- **Frontend:** React + Vite + Ant Design
- **Backend:** Node.js + Express + Prisma
- **Database:** PostgreSQL 16 + pgvector (Docker)

## Yêu cầu

- Node.js 20+ (khuyến nghị 22 LTS)
- Docker Desktop (để chạy PostgreSQL)

## Chạy dự án

```bash
# 1. Database
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev

# 3. Frontend (terminal khác)
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Website: http://localhost:5173  
- API: http://localhost:5000/api  
- Tài khoản admin mặc định: `admin@shop.com` / `admin123`

## Tài liệu

- **`HUONG_DAN_CHAY.md` – hướng dẫn chạy chi tiết (đọc file này trước)**
- `WEBSITE_TMDT.md` – đặc tả chức năng
- `YEU_CAU_DU_AN.md` – AI Marketing
- `CAY_THU_MUC.md` – cấu trúc thư mục
- `TIEN_DO.md` – tiến độ đã làm / chưa làm
