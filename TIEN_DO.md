# TIẾN ĐỘ TOÀN DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> Cập nhật: **24/10/2026**  
> Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026  
> Công nghệ: **React + Vite + Ant Design** · **Node.js + Express + Prisma** · **PostgreSQL** · **Socket.io**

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

**Voucher demo:** `SALE10` (10%, tối thiểu 200k) · `GIAM50K` (50.000đ, tối thiểu 300k)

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

### Đã bổ sung (giai đoạn 1 – hoàn thiện)
- [x] Upload ảnh thật (multer) – `/api/admin/upload` + form SP / banner
- [x] Gợi ý tìm kiếm khi gõ (debounce 300ms + AutoComplete)
- [x] Gallery nhiều ảnh trên chi tiết SP + sản phẩm liên quan cùng danh mục
- [x] Banner CRUD trên UI admin (`/admin/banners`)
- [x] Responsive mobile: header drawer, tìm kiếm, ẩn menu ngang, layout giỏ/home

### Commit tiêu biểu
- `2fda1db` – khởi tạo website giai đoạn 1  
- *(giai đoạn 1 hoàn thiện)* – upload, suggest UI, gallery, banner, responsive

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
- [x] Cron tự huỷ đơn chuyển khoản quá 24 giờ
- [x] Webhook ngân hàng (SePay/Casso) xác nhận tiền tự động
- [x] Đánh giá sản phẩm sau đơn `completed`
- [x] UI trang sổ địa chỉ trong tài khoản
- [x] In hóa đơn PDF
- [x] Voucher / mã giảm giá (áp dụng ở checkout)

### Commit tiêu biểu
- `8f79214` – API sổ địa chỉ  
- `8390e65` – API đặt hàng / QR / trừ kho  
- `41e1a08` – UI checkout & đơn hàng  
- `505e5fd` – cron huỷ đơn CK 24h + webhook SePay/Casso  
- `8b3b78d` – đánh giá sau mua, sổ địa chỉ UI, hoá đơn PDF  
- `08f97b3` – khách hàng / ẩn review / API voucher  
- `a91acc4` – UI voucher + áp mã checkout  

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
- [x] Báo cáo nhập–xuất–tồn theo kỳ
- [x] Xuất Excel báo cáo (`exceljs`)
- [x] Quản lý khách hàng / khóa tài khoản UI
- [x] Ẩn review vi phạm
- [x] Kho: Excel toàn bộ tồn + AI phân tích bán chạy/chậm, tạo phiếu nhập nháp chờ admin duyệt

### Commit tiêu biểu
- `71911bf` – API kho  
- `7dec929` – API báo cáo  
- `69fc053` – UI kho  
- `f9b975c` – UI báo cáo + settings  
- `57d1a90` – báo cáo NXT + xuất Excel  

---

## Giai đoạn 4 – AI Marketing + RAG

### Đã làm được
- [x] Schema AI: `product_chunks`, `marketing_campaigns`, `ai_results`, `marketing_contents`
- [x] **RAG:** chunk mô tả / thành phần / công dụng / review → embedding → retrieve top-k
- [x] **pgvector thật:** Docker `pgvector/pgvector:pg16`, cột `embedding_vec vector(768)` + HNSW, dual-write JSON+vector, fallback cosine Node nếu extension chưa sẵn sàng
- [x] Embedding: Gemini `gemini-embedding-001` (768) **hoặc** hash local 768 khi không có API key
- [x] LLM: Gemini Flash **hoặc** **mock demo** (`AI_MOCK=true`) để chạy được không cần key
- [x] API: phân tích sản phẩm, sinh content FB/TikTok (3 phiên bản), lập kế hoạch marketing
- [x] API: reindex RAG, lưu nội dung, lịch sử AI, stats, danh sách chiến dịch
- [x] Gợi ý / tạo voucher + banner từ kế hoạch AI
- [x] Chatbot khách gắn RAG catalog sản phẩm
- [x] FE Admin **AI Marketing**: chọn SP → reindex → phân tích → kế hoạch → content → so sánh RAG → voucher/banner
- [x] Kết quả AI lưu DB để xem lại / báo cáo đồ án

### Chưa làm được (giai đoạn 4 / mở rộng) — làm sau
- [ ] Nút “AI Marketing” ngay trên trang chi tiết sản phẩm phía storefront
- [ ] Crawl Tiki hàng loạt 200–500 SP + script fake orders dài hạn
- [ ] **Thanh toán MoMo** (redirect + IPN) — hiện chỉ COD / CK + VietQR
- [ ] **Auto-post** đăng bài quảng cáo tự động lên MXH theo nội dung AI đã tạo (ngoài phạm vi bắt buộc)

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

## Checklist mở rộng (đã hoàn thành)

| Việc | Trạng thái |
|---|---|
| Cron huỷ đơn CK quá 24h | ✅ |
| Webhook SePay/Casso | ✅ |
| Đánh giá sau đơn completed | ✅ |
| UI sổ địa chỉ | ✅ |
| In hóa đơn PDF | ✅ |
| Báo cáo NXT theo kỳ | ✅ |
| Xuất Excel (`exceljs`) | ✅ |
| Quản lý khách hàng / khóa TK | ✅ |
| Ẩn review vi phạm | ✅ |
| Voucher / mã giảm giá | ✅ |

## Mở rộng sau GĐ4 – Realtime & Auth (đang làm)

| Việc | Trạng thái | Ghi chú |
|---|---|---|
| **Socket.io chat khách ↔ admin** | ✅ Hoàn thành | Widget khách + `/admin/chat` + rooms realtime |
| **Google login** | ✅ Hoàn thành | `POST /auth/google` + nút Google trên trang Login |
| **Chatbot khách (RAG)** | ✅ Hoàn thành | `POST /chatbot/ask` + tab Trợ lý AI trên widget chat |

### Socket.io chat – đã làm
- [x] Schema `chat_conversations` + `chat_messages`; User hỗ trợ `googleId` / `avatarUrl` / `passwordHash` optional
- [x] REST: `/api/chat/*` (khách), `/api/admin/chat/*` (admin)
- [x] Socket.io JWT handshake; events `chat:join`, `chat:send`, `chat:message`
- [x] FE: nút chat nổi (khách đã login) + trang Admin **Chat khách**
- [x] Disconnect socket khi logout

### Google login – đã làm
- [x] Backend verify ID token (`google-auth-library`) → tạo/liên kết user theo `googleId` + email
- [x] FE `@react-oauth/google` trên trang Đăng nhập
- [x] Env: `GOOGLE_CLIENT_ID` (backend) + `VITE_GOOGLE_CLIENT_ID` (frontend)
- [x] Tài khoản chỉ Google không dùng mật khẩu → báo rõ khi login email/pass

### Chatbot khách (RAG) – đã làm
- [x] API công khai `POST /api/chatbot/ask` (FAQ + RAG product chunks + gợi ý SP)
- [x] `generateText` trong LLM (Gemini / mock)
- [x] Widget chat: tab **Trợ lý AI** (mọi khách) / **Nhân viên** (cần đăng nhập)
- [x] Đọc DB **whitelist** (giá bán, công dụng, thành phần, cách dùng, còn/hết hàng…)
- [x] Chặn tuyệt đối: giá vốn, NCC, tồn chi tiết, mật khẩu, STK, dữ liệu admin/khách khác

## Checklist còn lại / làm sau (ưu tiên nếu còn thời gian)

| Ưu tiên | Việc |
|---|---|
| Cao | Bật Gemini thật (`GEMINI_API_KEY`) + tắt `AI_MOCK` để demo thuyết phục |
| Cao | Viết báo cáo / slide + quay video demo 8 bước AI |
| Trung bình | pgvector thật + đánh giá RAG vs non-RAG |
| Trung bình | **MoMo** (cổng thanh toán + IPN) |
| Trung bình | WebSocket thông báo realtime đơn hàng (ngoài chat) |
| Thấp | **Auto-post** nội dung AI lên Facebook/TikTok |
| Thấp | Crawl Tiki lớn |

> **Lưu ý DB:** GlowSkin dùng **PostgreSQL** (Docker volume `pgdata`). Đồ án tham chiếu (Bếp Sạch Việt) dùng **MySQL** — khác hệ quản trị CSDL.

> **Data SP mở rộng:** `npm run seed:hf-beauty` nạp ~100 SP từ [thebeautyapi/beautyproducts](https://huggingface.co/datasets/thebeautyapi/beautyproducts) (**CC BY-NC 4.0** — demo đồ án, không thương mại).

---

## Lịch sử commit chính (tóm tắt)

```
GĐ1  2fda1db  feat: khởi tạo website TMĐT GlowSkin
GĐ2  8f79214  feat: API sổ địa chỉ
     8390e65  feat: API đặt hàng COD/CK + VietQR + trừ kho
     41e1a08  feat: UI checkout & đơn hàng
     505e5fd  feat: cron huỷ đơn CK 24h + webhook
     8b3b78d  feat: đánh giá, sổ địa chỉ UI, PDF
GĐ3  71911bf  feat: API quản lý kho
     7dec929  feat: API báo cáo theo kỳ
     69fc053  feat: UI admin kho
     f9b975c  feat: UI báo cáo + cài đặt
     57d1a90  feat: NXT + Excel
     08f97b3  feat: khách hàng, ẩn review, API voucher
GĐ4  70fd355  feat: module AI Marketing + RAG
     c18eb00  feat: UI Admin AI Marketing
Mở rộng  feat: Socket.io chat realtime khách–admin
         feat: Google login OAuth
         feat: Chatbot khách RAG
```
