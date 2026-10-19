# TIẾN ĐỘ TOÀN DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> Cập nhật: **19/10/2026**  
> Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026  
> Công nghệ: **React + Vite + Ant Design** · **Node.js + Express + Prisma** · **PostgreSQL**

---

## Tổng quan 4 giai đoạn

| Giai đoạn | Nội dung chính | Trạng thái |
|---|---|---|
| **1** | Khung website, sản phẩm, giỏ hàng, admin sản phẩm | ✅ Hoàn thành |
| **2** | Đặt hàng COD / chuyển khoản, VietQR, quản lý đơn | ✅ Hoàn thành |
| **3** | Kho nhập-xuất, báo cáo theo kỳ, cài đặt | ✅ Hoàn thành |
| **4** | AI Marketing + RAG (phân tích, content, kế hoạch) | ✅ Hoàn thành (core) |

**Tài khoản demo**

| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@shop.com` | `admin123` | Admin |
| `customer@shop.com` | `123456` | Khách hàng |

**Chạy dự án**

```bash
docker compose up -d
cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev
cd frontend && npm install --legacy-peer-deps && npm run dev
```

- Website: http://localhost:5173  
- API: http://localhost:5000/api/health  
- AI Marketing: http://localhost:5173/admin/ai-marketing  

---

## Giai đoạn 1 – Khung website & sản phẩm

### Đã làm được
- [x] Monorepo `backend/` + `frontend/` + Docker PostgreSQL + README + GitHub
- [x] Prisma schema: users, categories, brands, products, images, reviews, cart, orders, settings, banners
- [x] Seed: admin, customer, danh mục skincare, brand, 8 sản phẩm demo
- [x] Auth: đăng ký, đăng nhập JWT, phân quyền admin/customer
- [x] API danh mục (cây 2 cấp), sản phẩm (tìm **không dấu**, lọc, sắp xếp, phân trang)
- [x] API trang chủ (nổi bật / bán chạy / mới), settings public, brands
- [x] Giỏ hàng: guest `localStorage`, user lưu DB + merge khi login
- [x] FE khách: layout, trang chủ, login/register, danh mục, tìm kiếm, chi tiết SP, giỏ hàng
- [x] FE admin: layout, dashboard cơ bản, CRUD sản phẩm, danh mục

### Chưa làm được (giai đoạn 1)
- [ ] Upload ảnh thật (multer) – đang nhập URL
- [ ] Gợi ý tìm kiếm khi gõ (API có, UI chưa gắn debounce)
- [ ] Gallery nhiều ảnh / sản phẩm liên quan
- [ ] Banner CRUD trên UI
- [ ] Responsive tinh chỉnh mobile

### Commit tiêu biểu
- `2fda1db` – khởi tạo website giai đoạn 1

---

## Giai đoạn 2 – Đặt hàng & thanh toán

### Đã làm được
- [x] API sổ địa chỉ giao hàng (CRUD + địa chỉ mặc định)
- [x] Đặt hàng từ giỏ: **COD** hoặc **chuyển khoản**
- [x] VietQR theo mã đơn + số tiền (đọc bank từ settings/DB)
- [x] Đơn của tôi: danh sách, chi tiết, huỷ khi `pending`, báo đã chuyển khoản
- [x] Admin đơn hàng: lọc, xác nhận tiền, đổi trạng thái theo luồng
- [x] Lịch sử trạng thái đơn (`order_status_history`)
- [x] Trừ tồn khi **xác nhận** đơn; hoàn kho khi huỷ/hoàn sau xác nhận
- [x] Phí ship / miễn phí ship theo settings
- [x] FE: Checkout, Order Success + QR, Đơn hàng của tôi, Admin Orders

### Chưa làm được (giai đoạn 2)
- [ ] Cron tự huỷ đơn chuyển khoản quá 24 giờ
- [ ] Webhook ngân hàng (SePay/Casso) xác nhận tiền tự động
- [ ] Đánh giá sản phẩm sau đơn `completed`
- [ ] UI trang sổ địa chỉ riêng trong tài khoản (API đã có, checkout đã dùng)
- [ ] In hóa đơn PDF

### Commit tiêu biểu
- `8f79214` – API sổ địa chỉ  
- `8390e65` – API đặt hàng / QR / trừ kho  
- `41e1a08` – UI checkout & đơn hàng  
- `1ee56e1` – cập nhật tiến độ giai đoạn 2  

---

## Giai đoạn 3 – Kho, báo cáo, cài đặt

### Đã làm được
- [x] Schema kho: nhà cung cấp, phiếu nhập, phiếu xuất, `stock_movements`
- [x] Phiếu nhập: cộng tồn + **giá vốn bình quân gia quyền**
- [x] Phiếu xuất thủ công (hỏng / trả NCC)
- [x] Xuất bán tự động + ghi movement khi admin xác nhận đơn
- [x] Điều chỉnh kiểm kê (bắt buộc lý do)
- [x] Tồn kho + lịch sử biến động
- [x] Báo cáo doanh thu / SL bán / lợi nhuận theo **ngày | tháng | quý | năm**
- [x] Báo cáo theo sản phẩm, danh mục, phương thức thanh toán
- [x] FE Admin: Kho (4 trang), Báo cáo (Recharts), Cài đặt cửa hàng / ship / VietQR

### Chưa làm được (giai đoạn 3)
- [ ] Báo cáo nhập–xuất–tồn theo kỳ (form đầy đủ)
- [ ] Xuất Excel báo cáo (`exceljs`)
- [ ] Quản lý khách hàng / khóa tài khoản UI
- [ ] Ẩn review vi phạm
- [ ] Voucher / mã giảm giá

### Commit tiêu biểu
- `71911bf` – API kho  
- `7dec929` – API báo cáo  
- `69fc053` – UI kho  
- `f9b975c` – UI báo cáo + settings  
- `8190fda` – cập nhật tiến độ giai đoạn 3  

---

## Giai đoạn 4 – AI Marketing + RAG

### Đã làm được
- [x] Schema AI: `product_chunks`, `marketing_campaigns`, `ai_results`, `marketing_contents`
- [x] **RAG:** chunk mô tả / thành phần / công dụng / review → embedding → retrieve top-k (cosine)
- [x] Embedding: Gemini `text-embedding-004` **hoặc** hash local khi không có API key
- [x] LLM: Gemini Flash **hoặc** **mock demo** (`AI_MOCK=true`) để chạy được không cần key
- [x] API: phân tích sản phẩm, sinh content FB/TikTok (3 phiên bản), lập kế hoạch marketing
- [x] API: reindex RAG, lưu nội dung, lịch sử AI, stats, danh sách chiến dịch
- [x] FE Admin **AI Marketing**: chọn SP → reindex → phân tích → kế hoạch (biểu đồ ngân sách + lịch) → sinh content → lưu
- [x] Kết quả AI lưu DB để xem lại / báo cáo đồ án

### Chưa làm được (giai đoạn 4 / mở rộng)
- [ ] Đổi Docker sang image `pgvector/pgvector:pg16` (hiện embedding lưu **JSON** + cosine trong Node; đủ demo, chưa dùng chỉ mục vector DB)
- [ ] Nút “AI Marketing” ngay trên trang chi tiết sản phẩm phía storefront
- [ ] So sánh chất lượng **có RAG / không RAG** (bảng đánh giá 20 SP cho báo cáo)
- [ ] Crawl Tiki hàng loạt 200–500 SP + script fake orders dài hạn
- [ ] Chatbot tư vấn sản phẩm (RAG) phía khách
- [ ] Fine-tuning / tự đăng ads (ngoài phạm vi bắt buộc)

### Biến môi trường AI (`backend/.env`)
```env
GEMINI_API_KEY=          # dán key Gemini để dùng model thật
GEMINI_MODEL=gemini-2.0-flash
AI_MOCK=true             # true = demo không cần key; false + có key = gọi Gemini
```

### Commit tiêu biểu
- `70fd355` – module AI + RAG backend  
- `c18eb00` – giao diện Admin AI Marketing  
- *(commit docs)* – viết lại tiến độ toàn bộ 4 giai đoạn  

### Demo nhanh giai đoạn 4
1. Đăng nhập admin → **AI Marketing**  
2. Chọn sản phẩm → **Đồng bộ RAG** → **Phân tích**  
3. Tab kế hoạch: điền mục tiêu/ngân sách/kênh → sinh kế hoạch  
4. Tab nội dung: chọn Facebook/TikTok → sinh 3 bản → **Lưu**  

---

## Checklist còn lại toàn dự án (ưu tiên nếu còn thời gian)

| Ưu tiên | Việc |
|---|---|
| Cao | Bật Gemini thật (`GEMINI_API_KEY`) + tắt `AI_MOCK` để demo thuyết phục |
| Cao | Viết báo cáo / slide + quay video demo 8 bước AI |
| Trung bình | Upload ảnh, cron huỷ đơn CK, đánh giá sau mua |
| Trung bình | pgvector thật + đánh giá RAG vs non-RAG |
| Thấp | Voucher, Excel, chatbot khách, crawl Tiki lớn |

---

## Lịch sử commit chính (tóm tắt)

```
GĐ1  2fda1db  feat: khởi tạo website TMĐT GlowSkin
GĐ2  8f79214  feat: API sổ địa chỉ
     8390e65  feat: API đặt hàng COD/CK + VietQR + trừ kho
     41e1a08  feat: UI checkout & đơn hàng
GĐ3  71911bf  feat: API quản lý kho
     7dec929  feat: API báo cáo theo kỳ
     69fc053  feat: UI admin kho
     f9b975c  feat: UI báo cáo + cài đặt
GĐ4  70fd355  feat: module AI Marketing + RAG
     c18eb00  feat: UI Admin AI Marketing
     (docs)   docs: viết lại tiến độ toàn bộ 4 giai đoạn
```
