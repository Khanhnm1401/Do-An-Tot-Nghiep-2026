# CÂY THƯ MỤC DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> **Công nghệ:** React + Vite + Ant Design (Frontend) · Node.js 22 + Express + Prisma (Backend + AI) · PostgreSQL + pgvector (Database)
>
> Chức năng, API và bảng dữ liệu tương ứng xem trong `WEBSITE_TMDT.md` và `YEU_CAU_DU_AN.md`.

---

## 1. Thư mục gốc

```
do-an-ai-marketing/
├── backend/                    # API Node.js + Express + module AI
├── frontend/                   # Website React (khách hàng + admin)
├── docs/                       # Báo cáo, slide, sơ đồ, ảnh chụp màn hình
│   ├── bao-cao/
│   ├── slide/
│   └── so-do/                  # ERD, sơ đồ kiến trúc, use case
├── docker-compose.yml          # PostgreSQL + pgvector
├── .nvmrc                      # Ghi "22" để cả nhóm dùng cùng phiên bản Node
├── .gitignore
└── README.md                   # Hướng dẫn cài đặt và chạy dự án
```

---

## 2. Backend (`backend/`)

Mỗi chức năng là một thư mục trong `src/modules/`, gồm 4 file:

| File | Nhiệm vụ |
|---|---|
| `*.routes.js` | Khai báo đường dẫn API, gắn middleware (đăng nhập, phân quyền, validate) |
| `*.controller.js` | Nhận request, gọi service, trả response |
| `*.service.js` | Xử lý nghiệp vụ và truy vấn database (Prisma) |
| `*.validator.js` | Schema `zod` kiểm tra dữ liệu đầu vào |

Module nào có thêm chức năng cho admin thì có thêm file `*.admin.routes.js` (gắn vào `/api/admin/...`).

```
backend/
├── prisma/
│   ├── schema.prisma               # Định nghĩa toàn bộ bảng
│   ├── migrations/                 # Prisma tự sinh, có migration bật extension vector
│   └── seed.js                     # Tạo admin, danh mục, settings mặc định
│
├── src/
│   ├── server.js                   # Khởi động server, chạy cron job
│   ├── app.js                      # Tạo app Express, gắn middleware chung và routes
│   ├── routes.js                   # Gom route của tất cả module
│   │
│   ├── config/
│   │   ├── env.js                  # Đọc và kiểm tra biến môi trường
│   │   ├── prisma.js               # Prisma client dùng chung
│   │   └── swagger.js              # Cấu hình tài liệu API tại /api-docs
│   │
│   ├── middlewares/
│   │   ├── auth.js                 # Xác thực JWT, gắn req.user
│   │   ├── requireRole.js          # Phân quyền: admin / staff / customer
│   │   ├── validate.js             # Chạy schema zod
│   │   ├── upload.js               # multer: upload ảnh
│   │   ├── errorHandler.js         # Bắt lỗi, trả JSON thống nhất
│   │   └── notFound.js             # 404
│   │
│   ├── utils/
│   │   ├── ApiError.js             # Lớp lỗi có mã HTTP
│   │   ├── asyncHandler.js         # Bọc controller async
│   │   ├── removeAccents.js        # Bỏ dấu tiếng Việt (tìm kiếm)
│   │   ├── slugify.js              # Tạo slug từ tên
│   │   ├── generateCode.js         # Sinh mã DH000123, PN000001, PX000001
│   │   ├── pagination.js           # Tính skip/take, trả meta phân trang
│   │   └── vietqr.js               # Tạo link ảnh QR chuyển khoản
│   │
│   ├── constants/
│   │   ├── orderStatus.js          # pending, confirmed, shipping, ...
│   │   ├── paymentStatus.js        # unpaid, awaiting_payment, paid, refunded
│   │   └── roles.js
│   │
│   ├── modules/
│   │   ├── auth/                   # Đăng ký, đăng nhập, /me
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   └── auth.validator.js
│   │   ├── users/                  # Thông tin cá nhân, đổi mật khẩu; admin: quản lý khách hàng
│   │   ├── addresses/              # Sổ địa chỉ
│   │   ├── categories/             # Danh mục 2 cấp (public + admin)
│   │   ├── brands/                 # Thương hiệu
│   │   ├── products/               # Danh sách, tìm kiếm, gợi ý, chi tiết; admin: CRUD, ẩn/hiện, nổi bật, import Excel
│   │   ├── reviews/                # Đánh giá; admin: ẩn review
│   │   ├── home/                   # Dữ liệu trang chủ (nổi bật, bán chạy, mới)
│   │   ├── cart/                   # Giỏ hàng, gộp giỏ local
│   │   ├── vouchers/               # Áp mã; admin: CRUD voucher
│   │   ├── orders/                 # Đặt hàng, đơn của tôi, huỷ, báo đã chuyển khoản; admin: đổi trạng thái, xác nhận thanh toán
│   │   ├── stock/                  # Admin: phiếu nhập, phiếu xuất, điều chỉnh, tồn kho, lịch sử kho
│   │   ├── suppliers/              # Admin: nhà cung cấp
│   │   ├── reports/                # Admin: bán hàng theo ngày/tháng/quý, sản phẩm, danh mục, nhập-xuất-tồn, xuất Excel
│   │   ├── dashboard/              # Admin: số liệu tổng quan
│   │   ├── settings/               # Cài đặt public + admin
│   │   ├── banners/                # Banner trang chủ
│   │   ├── uploads/                # Upload ảnh
│   │   └── marketing/              # AI Marketing: phân tích, sinh nội dung, kế hoạch, chiến dịch, lịch sử, reindex
│   │
│   ├── ai/                         # Lõi AI, được module marketing gọi tới
│   │   ├── llm.js                  # Gọi Gemini/OpenAI, ép trả JSON, thử lại khi lỗi
│   │   ├── embedding.js            # Tạo vector từ văn bản
│   │   ├── rag.js                  # Chia chunk, lưu pgvector, tìm top-k
│   │   └── prompts/
│   │       ├── analyzeProduct.js
│   │       ├── generateContent.js
│   │       └── marketingPlan.js
│   │
│   └── jobs/
│       ├── index.js                # Đăng ký các cron job
│       └── cancelExpiredOrders.js  # Huỷ đơn chuyển khoản quá 24 giờ, hoàn kho
│
├── scripts/                        # Chạy tay bằng `node scripts/<ten-file>.js`
│   ├── crawl-tiki.js               # Lấy sản phẩm + review từ Tiki → data/
│   ├── import-data.js              # Đưa dữ liệu từ data/ vào database
│   ├── fake-data.js                # Sinh khách hàng, đơn hàng, phiếu nhập giả
│   └── reindex-embeddings.js       # Tạo lại toàn bộ embedding cho RAG
│
├── data/                           # File JSON crawl về (không commit nếu quá nặng)
├── uploads/                        # Ảnh sản phẩm, banner (có .gitkeep)
├── .env                            # KHÔNG commit
├── .env.example                    # Mẫu biến môi trường, có commit
├── .gitignore
└── package.json
```

---

## 3. Frontend (`frontend/`)

```
frontend/
├── public/
│   ├── favicon.ico
│   └── logo.png
│
├── src/
│   ├── main.jsx                    # Điểm vào, bọc ConfigProvider (theme Ant Design), QueryClientProvider
│   ├── App.jsx
│   │
│   ├── router/
│   │   ├── index.jsx               # Khai báo toàn bộ route
│   │   ├── PrivateRoute.jsx        # Bắt buộc đăng nhập (checkout, tài khoản)
│   │   └── AdminRoute.jsx          # Bắt buộc role admin
│   │
│   ├── api/
│   │   ├── axiosClient.js          # baseURL, tự gắn token, xử lý lỗi 401
│   │   ├── auth.api.js
│   │   ├── product.api.js
│   │   ├── category.api.js
│   │   ├── cart.api.js
│   │   ├── order.api.js
│   │   ├── user.api.js
│   │   ├── setting.api.js
│   │   └── admin/
│   │       ├── dashboard.api.js
│   │       ├── product.api.js
│   │       ├── stock.api.js
│   │       ├── order.api.js
│   │       ├── report.api.js
│   │       ├── customer.api.js
│   │       ├── setting.api.js
│   │       └── marketing.api.js
│   │
│   ├── stores/                     # Zustand
│   │   ├── authStore.js            # user, token, đăng nhập/đăng xuất
│   │   ├── cartStore.js            # giỏ hàng (localStorage khi chưa đăng nhập)
│   │   └── settingStore.js         # cài đặt hiển thị lấy từ server
│   │
│   ├── hooks/
│   │   ├── useDebounce.js          # Gợi ý tìm kiếm
│   │   └── useSettings.js
│   │
│   ├── layouts/
│   │   ├── ClientLayout/
│   │   │   ├── index.jsx
│   │   │   ├── Header.jsx          # Logo, ô tìm kiếm, giỏ hàng, tài khoản
│   │   │   ├── CategoryMenu.jsx
│   │   │   ├── SearchBox.jsx
│   │   │   └── Footer.jsx
│   │   ├── AccountLayout.jsx       # Menu trái trang tài khoản
│   │   └── AdminLayout/
│   │       ├── index.jsx
│   │       ├── Sidebar.jsx
│   │       └── AdminHeader.jsx
│   │
│   ├── components/
│   │   ├── product/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductGrid.jsx
│   │   │   ├── ProductFilter.jsx   # Lọc giá, thương hiệu, số sao
│   │   │   ├── ProductSort.jsx
│   │   │   └── PriceTag.jsx        # Giá bán, giá gốc gạch ngang, % giảm
│   │   ├── cart/
│   │   │   ├── CartItem.jsx
│   │   │   └── CartSummary.jsx
│   │   ├── order/
│   │   │   ├── OrderStatusTag.jsx
│   │   │   ├── OrderTimeline.jsx   # Lịch sử trạng thái
│   │   │   └── BankTransferQR.jsx  # Mã QR VietQR
│   │   ├── charts/
│   │   │   ├── RevenueLineChart.jsx
│   │   │   ├── SalesBarChart.jsx
│   │   │   └── PieChartCard.jsx
│   │   └── common/
│   │       ├── QuantityInput.jsx
│   │       ├── RatingStars.jsx
│   │       ├── ImageUpload.jsx
│   │       ├── RichTextEditor.jsx
│   │       ├── PageLoading.jsx
│   │       └── EmptyState.jsx
│   │
│   ├── pages/
│   │   ├── client/
│   │   │   ├── Home/               # /
│   │   │   ├── Login/              # /login
│   │   │   ├── Register/           # /register
│   │   │   ├── Category/           # /category/:slug
│   │   │   ├── Search/             # /search?q=
│   │   │   ├── ProductDetail/      # /product/:slug
│   │   │   ├── Cart/               # /cart
│   │   │   ├── Checkout/           # /checkout
│   │   │   ├── OrderSuccess/       # /order-success/:code
│   │   │   └── Account/
│   │   │       ├── Profile.jsx     # /account/profile
│   │   │       ├── Addresses.jsx   # /account/addresses
│   │   │       ├── Orders.jsx      # /account/orders
│   │   │       └── OrderDetail.jsx # /account/orders/:code
│   │   │
│   │   ├── admin/
│   │   │   ├── Dashboard/          # /admin
│   │   │   ├── Products/
│   │   │   │   ├── ProductList.jsx # /admin/products
│   │   │   │   └── ProductForm.jsx # /admin/products/new, /admin/products/:id
│   │   │   ├── Categories/         # /admin/categories
│   │   │   ├── Brands/             # /admin/brands
│   │   │   ├── Stock/
│   │   │   │   ├── Receipts.jsx    # /admin/stock/receipts
│   │   │   │   ├── ReceiptForm.jsx
│   │   │   │   ├── Issues.jsx      # /admin/stock/issues
│   │   │   │   ├── IssueForm.jsx
│   │   │   │   └── Inventory.jsx   # /admin/stock/inventory (tồn kho + lịch sử)
│   │   │   ├── Suppliers/          # /admin/suppliers
│   │   │   ├── Orders/
│   │   │   │   ├── OrderList.jsx   # /admin/orders
│   │   │   │   └── OrderDetail.jsx # /admin/orders/:id
│   │   │   ├── Reports/            # /admin/reports (tab: bán hàng, sản phẩm, danh mục, kho)
│   │   │   ├── Customers/          # /admin/customers
│   │   │   ├── Reviews/            # /admin/reviews
│   │   │   ├── Vouchers/           # /admin/vouchers
│   │   │   ├── Banners/            # /admin/banners
│   │   │   ├── Settings/           # /admin/settings
│   │   │   └── AiMarketing/
│   │   │       ├── index.jsx       # /admin/ai-marketing (tổng quan, lịch sử)
│   │   │       ├── CampaignForm.jsx
│   │   │       ├── AnalysisResult.jsx
│   │   │       ├── ContentEditor.jsx
│   │   │       ├── MarketingPlan.jsx   # Biểu đồ ngân sách, KPI
│   │   │       └── ContentCalendar.jsx
│   │   │
│   │   └── NotFound.jsx
│   │
│   ├── theme/
│   │   └── antdTheme.js            # Màu chủ đạo, font, bo góc (cả nhóm dùng chung)
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   ├── formatCurrency.js       # 150000 → "150.000 ₫"
│   │   ├── formatDate.js
│   │   └── removeAccents.js
│   └── constants/
│       ├── orderStatus.js          # Nhãn tiếng Việt + màu Tag cho từng trạng thái
│       └── routes.js
│
├── index.html
├── vite.config.js                  # Proxy /api và /uploads sang backend
├── .env                            # VITE_API_URL (KHÔNG commit)
├── .env.example
└── package.json
```

> Mỗi thư mục trang (VD: `Home/`) có `index.jsx` và các component chỉ dùng riêng cho trang đó. Component dùng ở từ 2 trang trở lên thì chuyển vào `components/`.

---

## 4. Ai phụ trách thư mục nào

| Thành viên | Thư mục chính |
|---|---|
| **Người 1 – Backend** | `backend/prisma/`, `backend/src/` (trừ `ai/` và `modules/marketing/`), `docker-compose.yml` |
| **Người 2 – AI** | `backend/src/ai/`, `backend/src/modules/marketing/`, `backend/scripts/`, `backend/data/` |
| **Người 3 – Frontend** | `frontend/` (phần `pages/admin/AiMarketing/` làm chung với Người 2) |

> `prisma/schema.prisma` là file dùng chung. Ai sửa thì báo nhóm và tạo migration ngay, tránh bị lệch database giữa các máy.

---

## 5. File mẫu cần tạo trước

### `backend/.env.example`

```env
PORT=5000
DATABASE_URL=postgresql://postgres:123456@localhost:5432/ai_marketing
JWT_SECRET=doi-chuoi-bi-mat-nay
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

GEMINI_API_KEY=
OPENAI_API_KEY=

BANK_ID=MB
BANK_ACCOUNT_NO=0123456789
BANK_ACCOUNT_NAME=NGUYEN VAN A
```

### `frontend/.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

### `docker-compose.yml`

```yaml
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_PASSWORD: 123456
      POSTGRES_DB: ai_marketing
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

### `.gitignore` (thư mục gốc)

```
node_modules/
.env
dist/
backend/uploads/*
!backend/uploads/.gitkeep
backend/data/*.json
```
