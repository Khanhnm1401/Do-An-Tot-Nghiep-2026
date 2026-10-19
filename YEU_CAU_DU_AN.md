# YÊU CẦU DỰ ÁN – AI MARKETING CHO WEBSITE THƯƠNG MẠI ĐIỆN TỬ

> **Đề tài:** Xây dựng hệ thống hỗ trợ phân tích sản phẩm, lập kế hoạch và sinh nội dung marketing bằng AI cho website thương mại điện tử.
>
> **Thời gian thực hiện:** rút gọn từ 8 tuần xuống còn **4 tuần (1 tháng)**
> **Nhân sự:** 3 người (Backend, AI, Frontend)

---

## 1. Mục tiêu dự án

Dùng website thương mại điện tử và dữ liệu sẵn có để xây dựng một **module Marketing AI** gồm các chức năng:

1. **Phân tích sản phẩm** (điểm mạnh, điểm yếu, khách hàng mục tiêu, lợi thế bán hàng).
2. **Sinh nội dung quảng cáo** (Facebook, TikTok).
3. **Lập kế hoạch marketing** (mục tiêu, khách hàng, kênh, ngân sách, lịch nội dung, KPI).
4. **RAG** (Retrieval-Augmented Generation): AI lấy dữ liệu thật của website (sản phẩm, đánh giá) để trả lời đúng thực tế, không "bịa".

### Ngoài phạm vi (KHÔNG bắt buộc làm)

- Tự động chạy quảng cáo thật (Facebook Ads, TikTok Ads).
- Tự động đăng bài lên nhiều nền tảng.
- Fine-tuning mô hình.

---

## 2. Kiến trúc hệ thống

```mermaid
flowchart LR
    A[Frontend React<br/>Website + Marketing Dashboard] --> B[Backend Node.js<br/>Express]
    B --> C[(Database<br/>PostgreSQL + pgvector)]
    B --> D[Module AI<br/>Node.js]
    D --> E[LLM API<br/>Gemini / OpenAI]
    D --> F[RAG<br/>Embedding + Vector Search]
    F --> C
```

Luồng xử lý: **Website (React) → Backend (Node.js/Express) → Module AI (Node.js) → LLM API + RAG/Vector Search → Kết quả AI → Giao diện Marketing**.

> Kế hoạch gốc ghi AI Service dùng Python/FastAPI. Vì AI chỉ **gọi API** (LLM, embedding) chứ không tự huấn luyện mô hình, Node.js làm được toàn bộ, nên cả dự án dùng chung **một ngôn ngữ JavaScript**.

---

## 3. Yêu cầu chức năng chi tiết

### 3.1. Phần website thương mại điện tử

> Nhóm chưa có website nên phải tự xây dựng. Đặc tả đầy đủ (khách hàng, giỏ hàng, thanh toán COD/chuyển khoản, quản lý kho, đơn hàng, báo cáo, dashboard...) xem file **`WEBSITE_TMDT.md`**. Kế hoạch 4 tuần gộp cả website và AI cũng nằm trong file đó (mục 9).

### 3.2. AI phân tích sản phẩm

- **Đầu vào:** `product_id`.
- **AI lấy dữ liệu:** thông tin sản phẩm + đánh giá của khách + sản phẩm tương tự (qua RAG).
- **Đầu ra (JSON):**
  - Tóm tắt sản phẩm
  - Điểm mạnh / điểm yếu (lấy từ mô tả và review)
  - USP (lợi điểm bán hàng độc nhất)
  - Chân dung khách hàng mục tiêu (độ tuổi, giới tính, nhu cầu, nỗi đau)
  - So sánh nhanh với sản phẩm cùng danh mục (giá, đánh giá)

### 3.3. AI sinh nội dung quảng cáo

- **Đầu vào:** sản phẩm, kênh (Facebook / TikTok), giọng văn (vui vẻ, chuyên nghiệp, sang trọng...), khách hàng mục tiêu, độ dài.
- **Đầu ra:**
  - **Facebook:** tiêu đề, nội dung bài viết, CTA, hashtag.
  - **TikTok:** hook 3 giây đầu, kịch bản video theo cảnh, caption, hashtag.
- Có thể **sinh nhiều phiên bản** (2–3 bản) để admin chọn.
- Admin **chỉnh sửa và lưu** nội dung.

### 3.4. AI lập kế hoạch marketing

- **Đầu vào (form):** sản phẩm, mục tiêu (tăng doanh số / nhận diện thương hiệu / ra mắt sản phẩm), khách hàng mục tiêu, ngân sách, thời gian (ngày bắt đầu – kết thúc), kênh marketing.
- **Đầu ra (JSON có cấu trúc):**
  - Mục tiêu SMART
  - Chân dung khách hàng
  - Chiến lược theo từng kênh
  - Phân bổ ngân sách theo kênh (để vẽ biểu đồ tròn)
  - Lịch nội dung theo ngày (để hiển thị dạng lịch)
  - KPI (lượt tiếp cận, tương tác, CTR, chuyển đổi...)

### 3.5. RAG (bắt buộc)

1. **Chuẩn bị dữ liệu:** ghép mô tả sản phẩm, thành phần/thông số, review, danh mục thành các đoạn văn bản (chunk).
2. **Embedding:** chuyển mỗi chunk thành vector, lưu vào Vector DB.
3. **Truy vấn:** khi gọi AI, tạo câu truy vấn từ sản phẩm + mục tiêu → tìm top-k đoạn liên quan.
4. **Đưa context vào prompt:** LLM sinh kết quả dựa trên dữ liệu thật.
5. Có API **đồng bộ lại (reindex)** khi sản phẩm thay đổi.

### 3.6. Marketing Dashboard (Frontend)

- Trang tổng quan: số chiến dịch, số nội dung đã tạo, biểu đồ.
- Form tạo chiến dịch marketing.
- Màn hình hiển thị kết quả AI (phân tích / kế hoạch / nội dung).
- Trình chỉnh sửa và lưu nội dung.
- Biểu đồ phân bổ ngân sách, lịch marketing (calendar).
- Lịch sử các lần dùng AI.

### 3.7. Luồng demo cuối cùng (phải chạy được trọn vẹn)

1. Admin đăng nhập.
2. Chọn một sản phẩm trên website.
3. Bấm chức năng **AI Marketing**.
4. Nhập mục tiêu, khách hàng, ngân sách, thời gian, kênh marketing.
5. AI lấy thông tin sản phẩm kết hợp RAG.
6. AI phân tích và sinh kế hoạch marketing.
7. AI sinh nội dung Facebook/TikTok.
8. Admin chỉnh sửa và lưu kế hoạch/nội dung.

---

## 4. Gợi ý mặt hàng nên bán (dễ lấy dữ liệu)

### Khuyến nghị: **Mỹ phẩm / Chăm sóc da (Skincare)**

| Tiêu chí | Lý do |
|---|---|
| Dữ liệu phong phú | Mô tả dài, có thành phần, công dụng, loại da phù hợp → RAG có nhiều thứ để truy xuất |
| Có nhiều review | Review nói rõ ưu/nhược điểm → AI phân tích sản phẩm rất "có tâm" |
| Hợp với marketing | Đây là ngành chạy Facebook/TikTok nhiều nhất, nội dung sinh ra dễ thuyết phục khi demo |
| Khách hàng rõ ràng | Theo loại da, độ tuổi, giới tính → chân dung khách hàng dễ phân tích |

### Các lựa chọn khác

| Mặt hàng | Ưu điểm | Nhược điểm |
|---|---|---|
| Sách | Dữ liệu cực dễ lấy (Tiki), mô tả dài | Nội dung marketing kém "sinh động" |
| Phụ kiện công nghệ (tai nghe, sạc, chuột...) | Thông số rõ ràng, dễ so sánh | Mô tả hay bị khô, review ngắn |
| Thời trang | Hợp TikTok | Mô tả ngắn, nhiều biến thể size/màu khó xử lý |

### Nguồn dữ liệu

| Nguồn | Ngôn ngữ | Ghi chú |
|---|---|---|
| **Tiki API công khai** (khuyến nghị) | Tiếng Việt | Gọi JSON trực tiếp, không cần đăng nhập. Danh sách: `https://tiki.vn/api/personalish/v1/blocks/listings?limit=40&category=<id>&page=1`; chi tiết: `https://tiki.vn/api/v2/products/<id>`; review: `https://tiki.vn/api/v2/reviews?product_id=<id>&page=1`. Nên crawl khoảng **200–500 sản phẩm** kèm review (API có thể thay đổi, cần kiểm tra lại khi crawl) |
| Kaggle – *Sephora Products and Skincare Reviews* | Tiếng Anh | Khoảng 8.000 sản phẩm + rất nhiều review, tải về là dùng |
| [DummyJSON](https://dummyjson.com/products) | Tiếng Anh | Có danh mục `beauty`, `skin-care`; dùng để test nhanh, dữ liệu ít |

> **Khuyến nghị:** crawl Tiki danh mục **"Làm Đẹp – Sức Khỏe"** để có dữ liệu **tiếng Việt thật** → nội dung AI sinh ra bằng tiếng Việt tự nhiên, demo thuyết phục hơn. Dữ liệu đơn hàng (để vẽ biểu đồ bán chạy) có thể **tự sinh giả** bằng script.

---

## 5. Công nghệ đề xuất (dễ nhất cho 1 tháng)

### Nguyên tắc chọn

- **Một ngôn ngữ cho tất cả:** React (Frontend) + Node.js (Backend + AI) đều là JavaScript, cả nhóm đọc được code của nhau, dễ hỗ trợ chéo.
- **AI nằm trong backend Node.js** (thư mục `src/ai/`). Nếu giảng viên yêu cầu AI Service tách riêng như kế hoạch gốc, chỉ cần tách thư mục này thành một app Express thứ hai, code giữ nguyên.
- **Một database cho cả dữ liệu thường và vector:** PostgreSQL + pgvector → không phải học thêm Vector DB riêng.
- **Thư viện UI có sẵn component admin** → Frontend không phải tự vẽ bảng, form, lịch, biểu đồ.

### Bảng công nghệ

| Phần | Công nghệ đề xuất | Lý do |
|---|---|---|
| **Frontend** | **React + Vite + Ant Design** | Ant Design có sẵn Table, Form, Calendar, Layout admin; Vite chạy nhanh, cấu hình đơn giản |
| Biểu đồ | **Recharts** (hoặc `@ant-design/charts`) | Biểu đồ tròn ngân sách, cột KPI |
| Lịch marketing | Ant Design `Calendar` (hoặc **FullCalendar**) | Hiển thị lịch nội dung |
| Gọi API | Axios + React Query | Quản lý loading/lỗi gọn |
| State | Zustand | Lưu user, giỏ hàng; đơn giản hơn Redux |
| **Backend** | **Node.js (LTS) + Express** | Phổ biến nhất, nhiều tài liệu tiếng Việt, ít cấu hình hơn NestJS |
| ORM | **Prisma** | Viết schema một file, tự sinh migration và code truy vấn có gợi ý. Truy vấn vector dùng `prisma.$queryRaw` |
| Validate dữ liệu | `zod` | Kiểm tra body request gọn |
| Xác thực | `jsonwebtoken` + `bcrypt` | JWT + mã hoá mật khẩu |
| Tài liệu API | `swagger-ui-express` | Có trang `/api-docs` để demo/báo cáo |
| Upload ảnh | `multer` (lưu thư mục `uploads/`) hoặc Cloudinary | Đơn giản |
| Xuất Excel | `exceljs` | Xuất báo cáo `.xlsx` |
| Tác vụ định kỳ | `node-cron` | Tự huỷ đơn chuyển khoản quá hạn |
| **Database** | **PostgreSQL 16 + pgvector** (chạy bằng Docker) | Lưu cả sản phẩm, đơn hàng, chiến dịch và vector embedding trong một DB; báo cáo theo ngày/tháng/quý viết SQL dễ |
| **LLM** | **Google Gemini API** (bản Flash) qua thư viện `@google/genai` | Có free tier, viết tiếng Việt tốt, hỗ trợ trả về JSON. Phương án thay thế: OpenAI `gpt-4o-mini` qua thư viện `openai` |
| **Embedding** | Gemini embedding API, hoặc model local `Xenova/multilingual-e5-small` chạy bằng `@huggingface/transformers` | Model local miễn phí, hỗ trợ tiếng Việt, chạy ngay trong Node.js |
| RAG | Tự viết (truy vấn pgvector bằng SQL) hoặc LangChain.js | Tự viết ngắn gọn và dễ giải thích khi bảo vệ hơn |
| Crawl dữ liệu | `axios` (script Node.js) | Gọi API Tiki, lưu JSON rồi import vào DB |
| Dữ liệu giả | `@faker-js/faker` (locale tiếng Việt) | Sinh khách hàng, đơn hàng |
| Quản lý code | Git + GitHub | Mỗi người một nhánh, merge qua Pull Request |

### Nếu nhóm ngại cài Docker

- Dùng PostgreSQL miễn phí trên cloud: **Supabase** hoặc **Neon** (đều bật được pgvector), chỉ cần copy chuỗi `DATABASE_URL` vào file `.env`.
- Không khuyến nghị MongoDB: báo cáo doanh thu theo kỳ, nhập – xuất – tồn và trừ kho theo transaction làm trên database quan hệ dễ và an toàn hơn.

### Khởi động database nhanh

```bash
docker run -d --name ai-mkt-db -e POSTGRES_PASSWORD=123456 -e POSTGRES_DB=ai_marketing -p 5432:5432 pgvector/pgvector:pg16
```

---

## 6. Thiết kế database (gợi ý)

| Bảng | Cột chính |
|---|---|
| `users` | id, email, password_hash, full_name, role, created_at |
| `categories` | id, name, parent_id |
| `products` | id, category_id, name, brand, price, original_price, description, specs (JSON: thành phần, công dụng, loại da...), image_url, rating_avg, review_count, sold_count, created_at |
| `reviews` | id, product_id, rating, content, created_at |
| `orders` / `order_items` | (tuỳ chọn, dữ liệu giả) để thống kê sản phẩm bán chạy |
| `product_chunks` | id, product_id, chunk_type (description / review / specs), content, embedding `vector(768)` |
| `marketing_campaigns` | id, product_id, user_id, name, goal, target_audience, budget, start_date, end_date, channels (JSON), status, created_at |
| `ai_results` | id, campaign_id, product_id, type (`analysis` / `plan` / `content`), input (JSON), output (JSON), model_name, created_at |
| `marketing_contents` | id, campaign_id, channel (`facebook` / `tiktok`), title, body, hashtags, scheduled_date, status (`draft` / `approved`), updated_at |

> Kích thước vector (`768`) phụ thuộc model embedding đã chọn, cần sửa cho khớp.

---

## 7. Danh sách API chính

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/auth/login` | Đăng nhập, trả JWT |
| GET | `/api/products` | Danh sách sản phẩm (lọc, tìm kiếm, phân trang) |
| GET | `/api/products/{id}` | Chi tiết sản phẩm + review |
| POST | `/api/ai/analyze-product` | AI phân tích sản phẩm |
| POST | `/api/ai/generate-content` | AI sinh nội dung Facebook/TikTok |
| POST | `/api/ai/marketing-plan` | AI lập kế hoạch marketing |
| POST | `/api/rag/reindex` | Tạo lại embedding cho sản phẩm |
| GET/POST | `/api/campaigns` | Danh sách / tạo chiến dịch |
| GET/PUT/DELETE | `/api/campaigns/{id}` | Xem / sửa / xoá chiến dịch |
| GET/POST/PUT | `/api/contents` | Lưu và chỉnh sửa nội dung |
| GET | `/api/ai/history` | Lịch sử kết quả AI |
| GET | `/api/dashboard/stats` | Số liệu cho dashboard |

---

## 8. Cấu trúc thư mục

Cây thư mục đầy đủ của cả website và AI (backend, frontend, file `.env` mẫu, phân công thư mục) xem trong file **`CAY_THU_MUC.md`**.

---

## 9. Kế hoạch 4 tuần

> Bảng dưới đây chỉ tính phần AI Marketing. Vì phải tự làm website, hãy dùng **kế hoạch gộp trong `WEBSITE_TMDT.md` (mục 9)**.

| Tuần | Người 1 – Backend | Người 2 – AI | Người 3 – Frontend | Kết quả cần đạt |
|---|---|---|---|---|
| **1** | Dựng Express + Prisma, DB, API auth + products; import dữ liệu | Crawl dữ liệu Tiki; gọi được LLM API; thử prompt | Dựng React + Ant Design, layout admin, trang Login, danh sách & chi tiết sản phẩm | Có dữ liệu thật trong DB, xem sản phẩm trên web, AI trả lời được |
| **2** | API campaigns, contents, lưu `ai_results` | AI phân tích sản phẩm + sinh nội dung; xây RAG (chunk, embedding, pgvector, retrieve) | Form tạo chiến dịch, màn hình kết quả phân tích & nội dung | AI sinh nội dung từ sản phẩm thật có dùng RAG |
| **3** | API dashboard stats, history; tích hợp AI vào luồng chính | AI lập kế hoạch marketing (JSON có cấu trúc); tối ưu prompt | Dashboard, biểu đồ ngân sách, lịch marketing, chỉnh sửa & lưu nội dung | Chạy được trọn luồng demo 8 bước |
| **4** | Sửa lỗi, viết tài liệu API, chuẩn bị dữ liệu demo | Đánh giá chất lượng AI (có RAG và không RAG), viết phần AI trong báo cáo | Hoàn thiện giao diện, responsive, xử lý loading/lỗi | Báo cáo, slide, kịch bản demo, bản hoàn chỉnh |

> **Mẹo tiết kiệm thời gian:** tuần 1 thống nhất ngay **định dạng JSON đầu ra** của 3 API AI để Frontend làm giao diện bằng dữ liệu giả (mock) song song, không phải chờ AI xong.

---

## 10. Phân công trách nhiệm

### Người 1 – Backend
- Dựng backend, database, migration.
- API sản phẩm, chiến dịch, nội dung, dashboard, xác thực.
- Kết nối website với module AI.
- Lưu lịch sử và kế hoạch marketing.

### Người 2 – AI
- Module AI trong backend Node.js (`src/ai/`), tích hợp LLM API.
- Prompt Engineering (phân tích, nội dung, kế hoạch).
- Embedding, RAG, Vector DB (pgvector).
- Crawl và làm sạch dữ liệu.
- Đánh giá chất lượng kết quả AI.

### Người 3 – Frontend
- Marketing Dashboard.
- Form tạo chiến dịch.
- Hiển thị kết quả AI.
- Chỉnh sửa và lưu nội dung.
- Biểu đồ và lịch marketing.

---

## 11. Đánh giá chất lượng AI (để đưa vào báo cáo)

- Chọn khoảng **20 sản phẩm** mẫu, sinh kết quả trong 2 trường hợp: **có RAG** và **không RAG**.
- Chấm thang điểm 1–5 theo các tiêu chí:
  - **Đúng thông tin:** không bịa thành phần, giá, công dụng.
  - **Phù hợp kênh:** đúng phong cách Facebook/TikTok.
  - **Tính thuyết phục / sáng tạo.**
  - **Đầy đủ:** kế hoạch có đủ mục tiêu, ngân sách, lịch, KPI.
- Ghi thêm: thời gian phản hồi trung bình, tỉ lệ JSON trả về hợp lệ.
- Trình bày bằng bảng + biểu đồ so sánh → chứng minh RAG có hiệu quả.

---

## 12. Yêu cầu phi chức năng

- API key LLM để trong file `.env`, không đưa lên GitHub.
- Xử lý lỗi khi gọi LLM (timeout, quota, JSON sai định dạng → thử lại).
- Hiển thị trạng thái loading khi chờ AI (thường mất 5–20 giây).
- Kết quả AI luôn được lưu lại để xem lại, tránh gọi lại tốn quota.
- Giao diện tiếng Việt, nội dung AI sinh bằng tiếng Việt.

---

## 13. Sản phẩm cần nộp

- [ ] Source code (Frontend, Backend + AI) trên GitHub.
- [ ] Dữ liệu demo (file SQL dump hoặc script import).
- [ ] Hướng dẫn cài đặt và chạy (README).
- [ ] Báo cáo đồ án: kiến trúc, thiết kế DB, API, RAG, prompt, đánh giá.
- [ ] Slide thuyết trình.
- [ ] Kịch bản demo (theo luồng 8 bước ở mục 3.7) + video demo dự phòng.
