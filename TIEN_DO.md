# TIẾN ĐỘ DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> Cập nhật: **19/10/2026** – Giai đoạn 1 (khung website + duyệt sản phẩm + admin sản phẩm)
>
> Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026

---

## Tóm tắt giai đoạn này

Đã dựng được **khung chạy được** của website GlowSkin Beauty (React + Express + PostgreSQL): đăng ký/đăng nhập, trang chủ, danh mục, tìm kiếm, chi tiết sản phẩm, giỏ hàng (local + server), admin CRUD sản phẩm/danh mục và dashboard cơ bản.

**Chưa có:** thanh toán COD/chuyển khoản, kho nhập-xuất, báo cáo theo kỳ, AI Marketing, upload ảnh thật.

---

## Đã làm được

### Hạ tầng
- [x] Cấu trúc monorepo `backend/` + `frontend/` + `docker-compose.yml` + `README.md`
- [x] Git + đẩy lên GitHub
- [x] Backend Express + Prisma (schema users, categories, brands, products, images, reviews, cart, orders, settings, banners)
- [x] Seed dữ liệu demo: admin, customer, 5 danh mục con, 5 brand, 8 sản phẩm skincare
- [x] Frontend React + Vite + Ant Design + React Query + Zustand + React Router

### API Backend
- [x] `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- [x] `GET /api/categories` (cây 2 cấp)
- [x] `GET /api/products` (tìm không dấu, lọc danh mục, sắp xếp, phân trang)
- [x] `GET /api/products/suggest`, `GET /api/products/:slug`
- [x] `GET /api/home` (nổi bật, bán chạy, mới)
- [x] `GET /api/settings/public`, `GET /api/brands`
- [x] Giỏ hàng: `GET/POST/PUT/DELETE /api/cart`, `POST /api/cart/merge`
- [x] Admin: CRUD sản phẩm, ẩn/hiện, nổi bật, CRUD danh mục, dashboard số liệu hôm nay + tồn thấp

### Frontend – Khách hàng
- [x] Layout: header, menu danh mục, footer, theme màu xanh lá / be
- [x] Trang chủ (hero + 3 khu sản phẩm)
- [x] Đăng ký / Đăng nhập (JWT)
- [x] Danh mục / Tìm kiếm / Sắp xếp
- [x] Chi tiết sản phẩm (giá, tồn kho, thêm giỏ)
- [x] Giỏ hàng (guest lưu localStorage; đã login lưu DB + merge)
- [x] Placeholder Checkout & Đơn hàng của tôi

### Frontend – Admin
- [x] Layout admin + phân quyền `admin`
- [x] Dashboard (doanh thu/đơn hôm nay, tồn thấp)
- [x] Danh sách / thêm / sửa / xóa mềm sản phẩm
- [x] Quản lý danh mục (thêm / xóa cơ bản)

### Tài khoản demo (sau khi seed)
| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@shop.com` | `admin123` | admin |
| `customer@shop.com` | `123456` | customer |

---

## Chưa làm được (theo `WEBSITE_TMDT.md`)

### Khách hàng
- [ ] Sổ địa chỉ, đổi mật khẩu, quên mật khẩu
- [ ] Banner admin cấu hình (schema có, UI/API CRUD chưa)
- [ ] Bộ lọc giá / thương hiệu / sao trên UI (API đã hỗ trợ một phần)
- [ ] Gợi ý tìm kiếm khi gõ (API có, UI chưa gắn debounce)
- [ ] Gallery nhiều ảnh, sản phẩm liên quan
- [ ] **Checkout đầy đủ:** COD + chuyển khoản VietQR
- [ ] Đơn hàng của tôi: huỷ, timeline, đánh giá sau khi nhận
- [ ] Voucher / wishlist / responsive tinh chỉnh

### Admin
- [ ] Upload ảnh (multer) – hiện nhập URL
- [ ] Nhập Excel/CSV sản phẩm
- [ ] **Kho:** phiếu nhập / xuất / điều chỉnh / lịch sử
- [ ] **Đơn hàng admin:** đổi trạng thái, xác nhận thanh toán
- [ ] **Báo cáo** ngày / tháng / quý / năm, xuất Excel
- [ ] Quản lý khách hàng, review, voucher, banner, settings UI
- [ ] Biểu đồ dashboard chi tiết

### AI Marketing (`YEU_CAU_DU_AN.md`)
- [ ] Module AI, RAG, pgvector, Gemini/OpenAI
- [ ] Phân tích sản phẩm / sinh content / kế hoạch marketing
- [ ] Dashboard AI Marketing

### Hạ tầng còn thiếu / lưu ý
- [ ] Docker image: giai dùng `postgres:16` (kéo `pgvector` bị lỗi mạng). Khi làm AI sẽ đổi lại `pgvector/pgvector:pg16`
- [ ] Cron huỷ đơn chuyển khoản quá 24h
- [ ] Swagger `/api-docs`
- [ ] Crawl Tiki + fake orders

---

## Cách chạy giai đoạn này

```bash
# 1. Bật Docker Desktop, rồi:
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env   # nếu chưa có
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev

# 3. Frontend (terminal khác)
cd frontend
npm install --legacy-peer-deps
npm run dev
```

- Website: http://localhost:5173  
- API: http://localhost:5000/api/health  

---

## Kế hoạch giai đoạn tiếp theo (đề xuất)

1. **Đặt hàng + thanh toán** COD / chuyển khoản + QR + trừ kho khi xác nhận  
2. **Admin đơn hàng + kho nhập/xuất**  
3. **Báo cáo ngày/tháng/quý + cài đặt hiển thị**  
4. **AI Marketing + RAG**  

Mỗi giai đoạn xong sẽ cập nhật file này và push GitHub.
