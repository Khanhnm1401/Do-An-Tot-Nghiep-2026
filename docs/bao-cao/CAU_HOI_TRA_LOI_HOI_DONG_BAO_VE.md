# BỘ CÂU HỎI – ĐÁP ÁN HỘI ĐỒNG BẢO VỆ ĐỒ ÁN

**Đề tài:** Ứng dụng AI xây dựng kế hoạch marketing cho doanh nghiệp trên nền tảng thương mại điện tử **GlowSkin**

> Tài liệu ôn tập theo đúng báo cáo + hệ thống đã triển khai. Trả lời nên nói ngắn–rõ khi bảo vệ; phần “Mở rộng” dùng khi hội đồng hỏi sâu.

---

## A. TỔNG QUAN ĐỀ TÀI / BÀI TOÁN

### Câu A1. Em trình bày ngắn gọn đề tài và sản phẩm đã làm được?

**Trả lời:**  
Đề tài của nhóm là xây dựng nền tảng TMĐT mỹ phẩm/skincare **GlowSkin Beauty**, đồng thời tích hợp module **AI Marketing** giúp doanh nghiệp (admin) phân tích sản phẩm, sinh nội dung Facebook/TikTok và lập kế hoạch marketing có cấu trúc (mục tiêu SMART, ngân sách, lịch, KPI), dựa trên dữ liệu thật của website thông qua kỹ thuật **RAG**.

Sản phẩm gồm hai phần gắn liền:
1. **Storefront + Admin vận hành:** catalog, giỏ hàng, checkout COD/VietQR, đơn hàng, kho, báo cáo, voucher, đánh giá, chatbot, chat CSKH realtime.
2. **AI Marketing:** analyze-product, generate-content, marketing-plan, so sánh có/không RAG, gợi ý voucher/banner, lịch sử, reindex.

---

### Câu A2. Vì sao chọn ngành mỹ phẩm/skincare? Vì sao cần AI Marketing?

**Trả lời:**  
Ngành làm đẹp tại Việt Nam bán mạnh trên kênh số (website, Facebook, TikTok). Nội dung marketing phụ thuộc nhiều vào **thành phần, loại da, công dụng, review** — nếu AI bịa sai sẽ ảnh hưởng uy tín. SME thường thiếu nhân sự content, viết thủ công tốn thời gian, kế hoạch mang tính cảm tính.

AI Marketing trong GlowSkin không thay marketer, mà đóng vai **trợ lý**: rút dữ liệu catalog/review → sinh phân tích/content/kế hoạch → admin chỉnh sửa rồi triển khai thủ công. Điểm then chốt là **RAG** để neo LLM vào dữ liệu thật.

---

### Câu A3. Mục tiêu và phạm vi của đồ án là gì? Cái gì nằm ngoài phạm vi?

**Trong phạm vi:**
- Website client/admin vận hành end-to-end.
- COD + VietQR (webhook đối soát tùy chọn).
- Kho, báo cáo, voucher, banner.
- AI Marketing + RAG (Gemini + pgvector).
- Chatbot tư vấn + chat CSKH Socket.io.

**Ngoài phạm vi (nên nói rõ để tránh bị “đòi”):**
- Tự động đăng/chạy Ads thật trên Facebook/TikTok Ads Manager.
- Fine-tuning mô hình LLM.
- Cổng thanh toán quốc tế phức tạp (Stripe/PayPal…).
- SSR/SEO tối ưu production-scale.

---

### Câu A4. Đóng góp chính / tính mới của đồ án?

**Trả lời (4–5 ý):**
1. Hệ thống TMĐT skincare hoàn chỉnh, đủ luồng bán hàng–kho–báo cáo.
2. Module AI Marketing gắn **trực tiếp** dữ liệu website (không phải chat GPT tách rời).
3. Triển khai **RAG trên PostgreSQL + pgvector**, chunk theo nghiệp vụ skincare (`ingredients`, `skin_type`, `review`…).
4. Có **so sánh có/không RAG** để minh chứng lợi ích grounding (học thuật + demo).
5. Kiến trúc **một codebase JavaScript** (React + Node + AI), phù hợp thời gian đồ án, vẫn đủ RAG/LLM.

---

### Câu A5. GlowSkin khác gì so với Shopee/Lazada hay ChatGPT thuần?

| So với | Khác biệt |
|---|---|
| Shopee/Lazada | GlowSkin là nền tảng SME tự vận hành + có AI Marketing nội bộ; không phải marketplace đa người bán. |
| ChatGPT thuần | ChatGPT không biết giá/tồn/thành phần/review trên site; GlowSkin dùng RAG + lưu lịch sử `AiResult`/`MarketingCampaign`. |
| Đồ án chỉ CRUD TMĐT | GlowSkin có vòng kín: **website → chunk/embedding → retrieve → LLM → chỉnh sửa/lưu → triển khai**. |

---

## B. LỰA CHỌN CÔNG NGHỆ / KIẾN TRÚC

### Câu B1. Stack công nghệ của hệ thống?

| Lớp | Công nghệ |
|---|---|
| Frontend | React + Vite + Ant Design; TanStack Query; Zustand |
| Backend | Node.js + Express |
| ORM | Prisma |
| DB | PostgreSQL 16 + **pgvector** (Docker) |
| AI | Google Gemini (generate + embedding 768 chiều) |
| Realtime | Socket.io |
| Auth | JWT + bcrypt; Zod validate |
| Thanh toán | COD + VietQR |

---

### Câu B2. Vì sao chọn Node.js/Express thay vì Java Spring / NestJS / Python FastAPI riêng cho AI?

**Trả lời:**  
Nhóm chọn **một runtime JavaScript thống nhất** vì:
1. Cùng ngôn ngữ với React → giảm chi phí chuyển ngữ cảnh full-stack.
2. Thời gian đồ án hạn chế → giảm chi phí deploy/debug đa dịch vụ.
3. Catalog, review, campaign đã nằm PostgreSQL → module AI truy cập trực tiếp Prisma/pgvector.
4. Express middleware pipeline thuận tiện gắn JWT, Zod, Socket.io trên cùng HTTP server.

**Đánh đổi chấp nhận:** không tận dụng sâu hệ sinh thái ML Python (FAISS độc lập, fine-tune cục bộ). Với bài toán “sinh kế hoạch/content bám catalog”, **LLM API + RAG trên Postgres** là đủ.

---

### Câu B3. Vì sao PostgreSQL + pgvector, không dùng MongoDB hay vector DB riêng (Pinecone/FAISS)?

**Trả lời:**  
- Nghiệp vụ TMĐT (đơn, kho, thanh toán) cần **ACID** và quan hệ khóa ngoại → PostgreSQL phù hợp.
- **pgvector** cho phép lưu vector ngay trên DB nghiệp vụ → một hệ thống backup/migrate, quan hệ `Product ↔ ProductChunk` rõ ràng.
- Không tách FAISS/Pinecone → vận hành gọn cho đồ án.
- Có **dual-write** (JSON embedding + `embedding_vec`) và fallback cosine trên Node khi extension chưa sẵn sàng → demo ít bị gãy.

---

### Câu B4. Mô hình tổ chức backend? Vì sao tách Route – Controller – Service – Validator?

**Trả lời:**  
- **Route:** khai báo endpoint + gắn middleware (auth/role).  
- **Controller:** nhận req/res, điều phối, trả JSON/HTTP.  
- **Service:** nghiệp vụ (tạo đơn, RAG, AI…).  
- **Validator (Zod):** kiểm tra input sớm (fail fast).  
- **Middleware:** `authenticate`, `requireRole`, bắt lỗi tập trung.

Lợi ích: dễ phân công/kiểm thử, giảm trùng lặp bảo mật, mở rộng module (`orders`, `ai-marketing`, `chatbot`…) không phá luồng cũ.

---

### Câu B5. Frontend tổ chức thế nào? Zustand vs TanStack Query?

**Trả lời:**  
- **TanStack Query:** dữ liệu từ server (cache, refetch, loading/error) — sản phẩm, đơn, báo cáo…  
- **Zustand:** trạng thái client tức thì — auth session, guest cart.  

Tránh nhồi mọi thứ vào một global store. Hai khu vực UI: **Client (storefront)** và **Admin**.

---

## C. BẢO MẬT / PHÂN QUYỀN (hay bị hỏi)

### Câu C1. Hệ thống xác thực thế nào? JWT hoạt động ra sao?

**Trả lời (luồng):**
1. Đăng nhập → bcrypt.compare mật khẩu.  
2. Server ký JWT (`sub` = userId, `role`, hết hạn cấu hình được).  
3. Client gửi `Authorization: Bearer <token>`.  
4. Middleware `authenticate`: verify chữ ký → **đọc lại user từ DB** → từ chối nếu không tồn tại/`isActive = false` → gắn `req.user`.  
5. API admin thêm `requireRole('admin')` → sai quyền = **403**.

**Điểm cần nhấn:** không chỉ tin payload JWT; đọc lại DB để khóa tài khoản có hiệu lực ngay dù token chưa hết hạn.

---

### Câu C2. Mật khẩu lưu thế nào? Token xác minh email/reset lưu thế nào?

- Mật khẩu: **bcrypt** (cost 10), không lưu plaintext.  
- Token xác minh email / reset password: lưu **hash SHA-256** trong DB, không lưu plaintext token.  
- Độ dài mật khẩu tối thiểu ≥ 8 (Zod).

---

### Câu C3. Có những role nào? Vì sao admin không đặt hàng trên storefront / không chat CSKH như khách?

**Role:** `customer`, `staff` (hướng phát triển), `admin`.

**Quy tắc vận hành:**
- Admin vào storefront bị **chặn checkout** (403) để tránh nhiễu dữ liệu demo/đơn giả.
- Widget chat khách chỉ dành role **customer**; admin trả lời ở **Admin → Chat**.
- Mục đích: tách “người mua thật” và “người vận hành”, giữ dữ liệu hội thoại/đơn sạch khi demo bảo vệ.

---

### Câu C4. Zod dùng để làm gì? Khác JWT chỗ nào?

- **JWT:** “Ai đang gọi?”  
- **Zod:** “Họ gửi dữ liệu có hợp lệ không?”  

Validate sớm → HTTP 400 + message tiếng Việt. Áp dụng auth, tạo đơn, tham số kế hoạch AI… Tránh dữ liệu bẩn vào service/DB.

---

### Câu C5. Hệ thống chống XSS/SQL Injection thế nào? (câu “bẫy”)

**Trả lời trung thực:**
- Prisma dùng parameterized query → giảm SQL Injection ở CRUD thông thường.  
- Raw SQL pgvector được kiểm soát (vector từ embedding hệ thống, không nối chuỗi input thô tùy tiện).  
- Frontend React escape text mặc định; Ant Design form.  
- **Chưa** tuyên bố hardening production đầy đủ (CSP, rate-limit toàn cục, WAF…). Đó là hướng phát triển khi lên production.

---

## D. CƠ SỞ DỮ LIỆU / NGHIỆP VỤ ĐƠN HÀNG

### Câu D1. Các nhóm thực thể chính?

User/Address/Token · Category/Brand/Product/Image/Review · Cart/Order/OrderItem/StatusHistory/Voucher · Kho (Supplier, phiếu, StockMovement) · Banner/Setting · ChatConversation/Message · **ProductChunk / MarketingCampaign / AiResult / MarketingContent**.

---

### Câu D2. Vì sao OrderItem snapshot tên/giá/ảnh sản phẩm?

Vì giá, tên, ảnh có thể đổi sau khi đặt. Snapshot giữ **lịch sử đơn đúng tại thời điểm mua**, phục vụ đối soát và hiển thị “Đơn của tôi”.

---

### Câu D3. Máy trạng thái đơn hàng?

Khái quát: `pending → confirmed → shipping → completed`, kèm `cancelled` / `returned` theo ràng buộc service. Mỗi đổi trạng thái ghi `OrderStatusHistory`.

**Thanh toán:**
- COD: thường `unpaid` đến khi giao/`completed`.  
- Chuyển khoản: `awaiting_payment` → admin `confirm-payment` → `paid`; nếu đơn đang `pending` thì tự `confirmed`.  
- Có job/cơ chế hủy đơn CK quá hạn để tránh treo tồn ảo.

---

### Câu D4. Giỏ hàng guest xử lý thế nào?

Guest lưu localStorage. Khi đăng nhập **merge** sang `CartItem` server (unique `(userId, productId)`). Checkout **bắt buộc đăng nhập**.

---

### Câu D5. Kho liên kết đơn hàng thế nào?

Admin nhập/xuất/điều chỉnh; biến động qua `StockMovement`. Khi tạo đơn, tồn được cập nhật theo quy tắc service. Báo cáo đọc tổng hợp đơn + kho, xuất Excel.

---

## E. THANH TOÁN COD / VIETQR

### Câu E1. Vì sao chọn COD + VietQR thay vì Stripe/MoMo đầy đủ?

Phù hợp thói quen Việt Nam và SME: chi phí thấp, triển khai nhanh, vẫn demo được luồng tiền end-to-end. Stripe/cổng quốc tế nằm ngoài phạm vi.

---

### Câu E2. VietQR hoạt động thế nào trong hệ thống?

1. Checkout chọn chuyển khoản → sinh ảnh **VietQR động** theo số tiền + nội dung tham chiếu mã đơn (`DH…`) từ cấu hình ngân hàng cửa hàng.  
2. `paymentStatus = awaiting_payment`.  
3. Khách chuyển khoản; admin xác nhận thủ công hoặc webhook (SePay/Casso) nếu cấu hình.  
4. `paid` → đơn `pending` chuyển `confirmed`.

---

## F. AI MARKETING & RAG (TRỌNG TÂM – HỎI NHIỀU NHẤT)

### Câu F1. RAG là gì? Vì sao cần RAG thay vì gọi Gemini thuần?

**Định nghĩa:** Retrieval-Augmented Generation = **truy xuất** ngữ cảnh từ kho dữ liệu nội bộ + **sinh** nội dung bằng LLM.

> Câu trả lời = LLM( yêu cầu + context lấy từ catalog/review GlowSkin )

**Vì sao cần:**
1. LLM không biết giá/thành phần/review thật trên site.  
2. Giảm **hallucination** (bịa hoạt chất/công dụng) — rủi ro cao ngành skincare.  
3. Nội dung cụ thể hơn, bám USP thật.  
4. So với fine-tune: rẻ hơn, cập nhật bằng **reindex** khi dữ liệu đổi.

---

### Câu F2. Mô tả quy trình RAG end-to-end trong GlowSkin?

**Pha Offline (Indexing):**
1. Đọc Product + brand/category/reviews.  
2. `buildChunks` theo loại nghiệp vụ.  
3. `embedText` → vector 768 chiều.  
4. Lưu `product_chunks` (content + embedding JSON + `embedding_vec`).  
5. Chỉ mục HNSW (cosine).

**Pha Online (Query-time):**
1. Embed câu query.  
2. Retrieve top-k (ưu tiên pgvector; fallback JSON cosine).  
3. `formatContext` (số thứ tự, chunkType, score).  
4. Gemini sinh JSON (phân tích/content/plan).  
5. Parse, lưu `AiResult` / campaign / content; UI hiển thị.

---

### Câu F3. Chunking thế nào? Vì sao không cắt theo số ký tự thuần?

GlowSkin cắt theo **trường nghiệp vụ skincare**:

| chunkType | Ý nghĩa |
|---|---|
| overview | tên, brand, category, giá |
| description | mô tả |
| ingredients | thành phần |
| uses | công dụng |
| skin_type | loại da |
| how_to_use | cách dùng |
| review | từng đánh giá (+ sao), tối đa ~30 |

Lợi ích: retrieval đúng loại thông tin; dễ giải thích trước hội đồng (“AI nêu đúng thành phần vì lấy chunk `ingredients`”).

---

### Câu F4. Embedding là gì? Dùng model nào? Cosine là gì?

- Embedding: biểu diễn số nhiều chiều phản ánh **ngữ nghĩa** văn bản.  
- GlowSkin: **768 chiều**, ưu tiên Gemini Embedding (`RETRIEVAL_DOCUMENT`); thiếu key/`AI_MOCK` → `localEmbed` (hash-token L2) để demo không gãy.  
- Cosine similarity đo góc giữa 2 vector; gần 1 = gần nghĩa.  
- pgvector: `score = 1 - (embedding_vec <=> query_vector)`.  
- Top-k mặc định **5** → đủ context, hạn chế nhiễu/token/cost.

---

### Câu F5. Dual-write và fallback là gì? HNSW là gì?

- **Dual-write:** cùng embedding ghi JSON `embedding` + cột `embedding_vec`.  
- **Fallback:** nếu pgvector chưa ready → tính cosine trên JSON trong Node (giới hạn ~500 chunk).  
- Nếu trống và có `productId` → tự `reindexProduct` rồi retrieve lại.  
- **HNSW:** cấu trúc ANN giúp tìm gần đúng nhanh trên không gian vector (đánh đổi chút độ chính xác để tăng tốc).

---

### Câu F6. Module AI Marketing có những chức năng nào?

1. **Phân tích SP:** tóm tắt, strengths/weaknesses, USP, chân dung KH.  
2. **Sinh content:** Facebook/TikTok — nhiều phiên bản title/body/CTA/hashtag/hook.  
3. **Lập kế hoạch:** SMART, phân bổ ngân sách, lịch, KPI → `MarketingCampaign`.  
4. **So sánh RAG / No-RAG.**  
5. **Gợi ý & áp dụng** voucher/banner.  
6. **History + reindex + status** (Gemini/mock, pgvector ready).

---

### Câu F7. Đầu ra AI ép JSON để làm gì?

Để frontend vẽ biểu đồ ngân sách, lịch nội dung, form chỉnh sửa và lưu DB có cấu trúc. Dùng `responseMimeType: application/json` hoặc trích JSON từ văn bản + validate/parse.

---

### Câu F8. Khi Gemini lỗi / hết quota thì sao?

Timeout; thử model dự phòng; chuyển **mock** cấu trúc tương thích UI, kèm cờ `source: 'mock'` / fallback. Demo bảo vệ không bị “đứng hình”. Chatbot còn lớp intent + lọc không lộ thông tin nội bộ nhạy cảm.

---

### Câu F9. Làm sao chứng minh RAG tốt hơn không RAG?

Chức năng **`compare-rag`**: cùng sản phẩm chạy hai nhánh.
- Có RAG: cụ thể thành phần/review, điểm groundedness tốt hơn.  
- Không RAG: generic, dễ thiếu/bịa hoặc phải thừa nhận thiếu dữ liệu.  

Đây vừa là tính năng sản phẩm vừa là minh chứng học thuật — nên demo khi bảo vệ.

---

### Câu F10. RAG có thay thế marketer không? AI có luôn đúng không?

**Không.** AI là trợ lý; admin luôn xem–sửa–duyệt (`draft`/`approved`) trước khi đưa lên MXH. Chất lượng phụ thuộc dữ liệu seed/review (“rác vào – rác ra”), API key, và top-k cố định. Nhóm **chưa** có pipeline đánh giá định lượng sâu (precision@k, faithfulness) — hướng phát triển.

---

### Câu F11. Vì sao không fine-tune Gemini trên dữ liệu GlowSkin?

Fine-tune đắt, chậm, khó cập nhật khi giá/mô tả/review đổi thường xuyên. RAG chỉ cần **reindex** khi catalog đổi — phù hợp SME và đồ án.

---

### Câu F12. Prompt engineering trong hệ thống có gì đặc biệt?

- Instruction nhiệm vụ rõ (SWOT, caption kênh, SMART plan).  
- Nhồi **Context RAG** có đánh số + score.  
- Nhấn mạnh **ưu tiên context**, hạn chế suy diễn ngoài dữ liệu.  
- Ép schema JSON đầu ra.  
- Chế độ No-RAG cố ý để trống/context ngắn phục vụ so sánh.

---

## G. CHATBOT & CHAT CSKH

### Câu G1. Chatbot khác chat CSKH thế nào?

| | Chatbot | Chat CSKH |
|---|---|---|
| Đối tượng | Bot + RAG/intent | Người (admin) |
| Mục tiêu | Tư vấn SP, FAQ nhanh | Hỗ trợ đơn/khiếu nại… |
| Kênh | REST chatbot API | Socket.io + REST fallback |
| An toàn | Lọc không lộ thông tin nội bộ | Phân quyền customer ↔ admin inbox |

---

### Câu G2. Socket.io hoạt động thế nào?

1. Client kết nối kèm JWT trong `handshake.auth`.  
2. Middleware verify user.  
3. Admin join `admin:inbox`; customer join `user:<id>`.  
4. `chat:join` → phòng `conv:<id>`.  
5. `chat:send` → lưu DB → emit `chat:message` + cập nhật inbox.  
6. REST tải lịch sử / fallback khi socket gián đoạn.

---

## H. KIỂM THỬ / TRIỂN KHAI / VẬN HÀNH

### Câu H1. Em đã kiểm thử những gì?

- API: auth, catalog, cart, đơn COD/bank, voucher, stock, báo cáo, AI, chat.  
- Phân quyền: customer không vào admin (403); admin không checkout (403).  
- AI: Gemini thật hoặc mock; pgvector ready.  
- UI thủ công storefront + admin modules.  
- Kết luận: luồng demo chính chạy end-to-end.

---

### Câu H2. Chạy hệ thống thế nào? (câu thực tế)

Docker Postgres → backend migrate/seed → frontend Vite.  
Demo: `admin@shop.com` / `admin123`; `customer@shop.com` / `123456`.

---

### Câu H3. Môi trường production cần bổ sung gì?

HTTPS, CI/CD, backup DB, secret quản lý chặt, rate-limit, monitoring, object storage ảnh, SSR/SEO, analytics KPI thật, có thể tách role `staff`.

---

## I. HẠN CHẾ & HƯỚNG PHÁT TRIỂN

### Câu I1. Hạn chế chân thành (nên thuộc)?

1. Chưa tự động đăng/Ads MXH.  
2. Chất lượng AI phụ thuộc key, quota, dữ liệu review.  
3. Một số thông tin cửa hàng mang tính demo.  
4. Chưa SSR/SEO tối ưu.  
5. Embedding local chỉ dự phòng, không bằng model thật.  
6. Chưa đo precision@k / faithfulness tự động.

### Câu I2. Hướng phát triển?

GA4 + KPI thực; kết nối API đăng bài/Ads; bộ test RAG định lượng; production hardening; tách quyền `staff`; tối ưu top-k động; có thể hybrid search (keyword + vector).

---

## J. CÂU HỎI “BẪY” / PHẢN BIỆN SÂU

### Câu J1. Em có train AI không? Model của em nằm ở đâu?

**Không train/fine-tune.** Dùng Gemini API (cloud). Phần “tri thức doanh nghiệp” nằm ở **PostgreSQL chunks + embedding**, không nằm trong trọng số mô hình.

---

### Câu J2. Nếu sản phẩm cập nhật mô tả mà quên reindex thì sao?

Retrieval có thể stale. Hệ thống hỗ trợ reindex thủ công; khi retrieve trống theo `productId` có cơ chế tự reindex. Hướng tốt hơn: hook cập nhật sản phẩm → queue reindex tự động.

---

### Câu J3. Top-k = 5 có tối ưu không? Context quá dài thì sao?

Là giá trị thực dụng cân bằng nhiễu/token/độ trễ. Chưa tối ưu động theo độ dài câu hỏi — thừa nhận là hạn chế; có thể thêm rerank hoặc adaptive-k sau này.

---

### Câu J4. Làm sao biết chunk retrieve đúng?

Demo `compare-rag` + hiển thị context có `chunkType` và `score`. Có điểm groundedness thô (khớp token với dữ liệu SP). Chưa có golden set đánh giá nghiên cứu sâu.

---

### Câu J5. Bảo mật API key Gemini?

Lưu biến môi trường backend (`.env`), không expose ra frontend. Client chỉ gọi REST admin đã JWT. Production: secret manager, không commit `.env`.

---

### Câu J6. Hệ thống scale 100.000 sản phẩm được không?

Kiến trúc hiện tại phù hợp SME/demo. Ở quy mô lớn: HNSW vẫn giúp ANN, nhưng cần tối ưu index, có thể tách read replica / vector service, queue embedding, cache, CDN ảnh. Raw JSON cosine fallback **không** phù hợp quy mô lớn — đó là lý do ưu tiên pgvector.

---

### Câu J7. Tại sao không dùng microservice?

Microservice tăng độ phức tạp deploy, network, quan sát lỗi. Với phạm vi đồ án và team nhỏ, **modular monolith** (module rõ trong một Node app) là lựa chọn đúng bài toán. Có thể tách AI service khi traffic/AI workload tăng.

---

### Câu J8. Tính đúng đắn nghiệp vụ khuyến mãi/voucher?

Voucher được validate khi checkout (điều kiện, hạn, giá trị). AI chỉ **gợi ý**; admin **áp dụng** tạo voucher thật — người vẫn kiểm soát cuối.

---

### Câu J9. Đồng thời nhiều admin chat / nhiều khách thì sao?

Socket.io room theo conversation + `admin:inbox`. Mỗi tin lưu DB nên không mất khi refresh. Chưa có phân công inbox agent nâng cao (claim conversation) — hướng mở rộng.

---

### Câu J10. Đề tài là “AI marketing” nhưng em làm cả TMĐT — có lệch đề?

**Không lệch:** AI marketing cần **ngữ liệu thật**. Website là môi trường dữ liệu + nơi áp dụng tài sản (voucher/banner) và đo bối cảnh bán hàng. Đề tài nhấn mạnh ứng dụng AI **trên nền tảng TMĐT**, không phải chatbot marketing tách rời.

---

## K. GỢI Ý DEMO TRƯỚC HỘI ĐỒNG (3–5 PHÚT)

1. Storefront: tìm SP (không dấu), thêm giỏ, checkout COD hoặc hiện VietQR (bằng **customer**).  
2. Admin: xác nhận đơn / xem dashboard.  
3. **AI Marketing:** chọn 1 SP → Phân tích (bật RAG) → show context/score nếu có.  
4. **So sánh RAG** cùng SP.  
5. Sinh caption TikTok/Facebook → sửa nhẹ → lưu.  
6. Lập kế hoạch: ngân sách + lịch + KPI trên UI.  
7. (Nếu còn giờ) Chatbot hỏi “serum da khô” + Admin chat trả lời khách.

**Lưu ý vận hành demo:** không dùng admin để mua hàng/chat widget khách; dùng `customer@shop.com` hoặc cửa sổ ẩn danh.

---

## L. CÂU MỞ ĐẦU / KẾT BẢO VỆ (thuộc lòng)

**Mở:**  
“Thưa hội đồng, đồ án của nhóm xây dựng hệ thống TMĐT GlowSkin và tích hợp AI Marketing dựa trên RAG, giúp SME ngành skincare lập kế hoạch và sinh nội dung bám dữ liệu sản phẩm–review thật trên website, thay vì gọi LLM cảm tính.”

**Kết:**  
“Hệ thống đã demo được vòng kín: dữ liệu bán hàng → lập chỉ mục RAG → sinh phân tích/content/kế hoạch → admin chỉnh sửa và lưu. Hạn chế chính là chưa tự động chạy Ads và chưa đánh giá RAG định lượng sâu; hướng tới production hardening, analytics KPI và đo chất lượng retrieval.”

---

*Hết bộ câu hỏi–đáp án. Nên in/PDF và đánh dấu câu F (RAG) + C (bảo mật) + J (bẫy) để ôn ưu tiên.*
