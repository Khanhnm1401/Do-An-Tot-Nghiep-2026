# HƯỚNG DẪN DEMO TRƯỚC HỘI ĐỒNG — MODULE AI MARKETING GLOWSKIN

**Thời lượng khuyến nghị:** 6–8 phút (AI Marketing là trọng tâm đề tài)  
**Tài khoản:** `admin@shop.com` / `admin123`  
**Màn hình chính:** Admin → **AI Marketing** (đúng như ảnh dashboard)

> Khi nói: chỉ cần 1–2 câu/bước. Phần “Giải thích kỹ” dùng nếu hội đồng hỏi sâu.

---

## Chuẩn bị trước khi lên (1 ngày / 30 phút)

1. Chạy Docker Postgres + backend + frontend; kiểm tra tag trên đầu trang hiện **Gemini** (không phải mock) nếu có API key.
2. Chọn sẵn **1 sản phẩm demo** có mô tả + thành phần + vài review (ví dụ foundation/serum quen).
3. Mở sẵn tab Admin AI Marketing; đừng để form trống hoàn toàn.
4. (Tuỳ chọn) Cửa sổ ẩn danh đã login `customer@shop.com` để demo mua hàng nhanh nếu còn giờ.
5. **Không** demo checkout bằng tài khoản admin (bị chặn có chủ đích).

**Câu mở (15 giây):**  
“Thưa hội đồng, em xin demo vòng kín của đề tài: dữ liệu sản phẩm trên website → đồng bộ RAG → AI lập kế hoạch / phân tích / sinh nội dung → áp dụng tài sản marketing — tất cả neo vào catalog thật bằng Gemini + pgvector.”

---

## BƯỚC 0 — Chỉ vào màn AI Marketing & đọc “trạng thái hệ thống”

### Thao tác
- Đăng nhập Admin → sidebar **AI Marketing**.
- Chỉ tay vào 2 tag: `Gemini - …` và `RAG - pgvector`.
- Chỉ 4 ô thống kê: Chiến dịch / Nội dung đã lưu / Lần phân tích / Lần sinh content.

### Mục đích
Chứng minh module AI **đã gắn vào hệ thống vận hành**, không phải trang HTML tĩnh hay notebook Jupyter tách rời.

### Công nghệ
- React + Ant Design (UI admin)
- REST API `/admin/ai-marketing/status` + stats
- Backend Node/Express đọc cấu hình Gemini + trạng thái pgvector

### Kết quả thể hiện
- Hệ thống **sẵn sàng gọi LLM thật** (hoặc fallback có báo rõ).
- RAG dùng **PostgreSQL pgvector**, không phải “AI bịa”.
- Đã có lịch sử sử dụng (số lần phân tích/content) → module đã chạy thực tế.

**Lời thoại gợi ý:**  
“Đây là trung tâm AI Marketing. Tag cho thấy đang dùng Gemini và chỉ mục RAG trên pgvector; các chỉ số bên dưới là lịch sử chiến dịch và lần gọi AI đã lưu trong database.”

---

## BƯỚC 1 — Chọn sản phẩm (ngữ liệu marketing)

### Thao tác
- Gõ từ khóa ô tìm SP (vd: `burberry`, `serum`, `sua rua mat` không dấu).
- Click chọn 1 SP → thấy Alert xanh: **Đã chọn SP #… – tên sản phẩm**.

### Mục đích
Mọi tác vụ AI phải neo vào **một sản phẩm thật** trên catalog GlowSkin — đây là điểm khác ChatGPT mở chung.

### Công nghệ
- API tìm sản phẩm (PostgreSQL + Prisma)
- State React giữ `productId` cho các tab phía dưới

### Kết quả thể hiện
Admin đang làm marketing **trên dữ liệu TMĐT nội bộ**, không nhập tay mô tả bịa.

**Lời thoại:**  
“Em chọn sản phẩm đang bán trên website. Mọi phân tích và kế hoạch sau này sẽ lấy mô tả, thành phần, review của đúng SP này.”

---

## BƯỚC 2 — Đồng bộ RAG (reindex)  ★ nên làm, nói rõ

### Thao tác
- Bấm **Đồng bộ RAG (reindex)** (đợi xong, có thông báo thành công).

### Mục đích
Cập nhật **kho tri thức** cho AI: cắt dữ liệu SP thành chunk → tạo embedding → ghi vào DB vector. Nếu bỏ qua, retrieval có thể thiếu/stale.

### Công nghệ
| Thành phần | Vai trò |
|---|---|
| `buildChunks` | Tách `overview`, `ingredients`, `uses`, `skin_type`, `how_to_use`, `review`… |
| Gemini Embedding (768 chiều) | Đưa văn bản → vector ngữ nghĩa |
| PostgreSQL + **pgvector** + HNSW | Lưu & tìm gần nghĩa (cosine) |
| Dual-write | Ghi JSON embedding + cột `embedding_vec` (fallback nếu cần) |

### Kết quả thể hiện
- Catalog website đã trở thành **knowledge base** cho RAG.
- AI không còn “đoán mù”, mà có thể retrieve đoạn thành phần/review liên quan.

**Lời thoại:**  
“Bước này lập chỉ mục RAG: hệ thống chunk dữ liệu skincare, embed 768 chiều, lưu pgvector. Đây là pha offline của RAG — chuẩn bị trước khi sinh nội dung.”

---

## BƯỚC 3 — Tab «Lập kế hoạch» → AI lập kế hoạch  ★ demo chính đề tài

### Thao tác
Đúng form trên ảnh:
1. Tên chiến dịch (vd: `Ra mắt Burberry Fresh Glow – 2 tuần`)
2. Mục tiêu: Tăng doanh số / Ra mắt SP…
3. Khách hàng mục tiêu: `Nữ 20–35, da hỗn hợp, quan tâm lớp nền mỏng`
4. Ngân sách: `5000000`
5. Thời gian: khoảng 2 tuần
6. Kênh: **Facebook + TikTok**
7. Bấm **AI lập kế hoạch** → chờ Spin → xem cột phải

### Mục đích
Trả lời đúng tên đề tài: **AI xây dựng kế hoạch marketing** có cấu trúc cho doanh nghiệp trên nền TMĐT — không phải caption rời.

### Công nghệ
1. Frontend gửi `POST /admin/ai-marketing/marketing-plan` (JWT admin).
2. Backend **retrieve top-k chunk** (pgvector cosine / fallback).
3. Ghép context vào prompt + tham số ngân sách/kênh/mục tiêu.
4. **Gemini** sinh JSON (SMART, persona, budget split, calendar, KPI).
5. Lưu `MarketingCampaign` + `AiResult` trên PostgreSQL.
6. UI vẽ **biểu đồ tròn ngân sách** (Recharts) + bảng lịch + list KPI.

### Kết quả hiện ra thể hiện gì?
| Phần UI | Ý nghĩa trước hội đồng |
|---|---|
| Tag model / RAG used | Có dùng Gemini + có retrieve hay không |
| SMART goal | Mục tiêu đo được, không chung chung |
| Persona | Chân dung KH gắn SP |
| Pie chart ngân sách | Phân bổ kênh có số, admin nhìn được |
| Lịch nội dung | Kế hoạch theo ngày/kênh/chủ đề |
| KPI | Chỉ số theo dõi sau chiến dịch |

**Lời thoại:**  
“AI nhận mục tiêu–ngân sách–kênh của em, kết hợp ngữ cảnh RAG từ sản phẩm, rồi trả kế hoạch SMART, biểu đồ phân bổ ngân sách, lịch đăng và KPI. Admin vẫn có thể chỉnh trước khi triển khai — AI là trợ lý, không tự chạy Ads.”

---

## BƯỚC 4 — Tab «Phân tích sản phẩm» (hoặc nút «AI phân tích sản phẩm»)

### Thao tác
- Bấm **AI phân tích sản phẩm** (góc trên) **hoặc** sang tab Phân tích nếu đã có kết quả.
- Chỉ các mục: tóm tắt, điểm mạnh/yếu, USP, chân dung KH (và meta RAG nếu có).

### Mục đích
Cho thấy AI **hiểu sản phẩm dựa trên dữ liệu site**, làm đầu vào cho content/kế hoạch — giảm viết cảm tính.

### Công nghệ
- `POST .../analyze-product`
- RAG retrieve + Gemini `generateJson`
- Lưu `AiResult` type analysis
- (Có thể) điểm groundedness thô

### Kết quả thể hiện
Phân tích cụ thể (thành phần, công dụng, review) thay vì đoạn văn generic. Chứng minh **grounding**.

**Lời thoại:**  
“Phân tích này dựa trên chunk đã index — ví dụ thành phần và đánh giá khách — nên USP không bịa từ kiến thức chung của model.”

---

## BƯỚC 5 — Tab «Sinh nội dung» (Facebook / TikTok)

### Thao tác
- Chọn kênh Facebook hoặc TikTok, giọng văn (nếu form có).
- Bấm sinh nội dung → xem nhiều phiên bản caption/hook/CTA/hashtag.
- Sửa 1–2 chữ trên UI → **Lưu** (draft/approved) nếu có nút lưu.

### Mục đích
Demo “AI hỗ trợ content đa kênh” phục vụ SME thiếu nhân sự viết bài; nhấn mạnh **người duyệt trước khi đăng**.

### Công nghệ
- `POST .../generate-content`
- Cùng pipeline RAG + Gemini
- Lưu `MarketingContent` (kênh, title/body, hashtag, status)

### Kết quả thể hiện
- Nhiều biến thể để A/B thử tay.
- Nội dung nhắc đúng tên SP / công dụng từ catalog.
- Có lịch sử lưu → không mất khi F5.

**Lời thoại:**  
“Hệ thống sinh nhiều phiên bản theo kênh. Trong phạm vi đồ án, em sao chép thủ công lên MXH — chưa kết nối Ads Manager, đúng phạm vi đã khai báo.”

---

## BƯỚC 6 — Tab «Voucher & Banner» (gắn lại website)

### Thao tác
- Chạy gợi ý tài sản (nếu cần bấm nút suggest).
- Chỉ voucher đề xuất → bấm **Tạo voucher** (1 cái).
- Chỉ banner đề xuất → **Tạo banner** (tuỳ thời gian).

### Mục đích
Chứng minh AI Marketing **không đứng riêng**: đầu ra có thể thành tài sản thật trên TMĐT GlowSkin (khuyến mãi, banner trang chủ).

### Công nghệ
- `suggest-assets` + API apply tạo bản ghi `Voucher` / `Banner`
- Vẫn qua quyền admin + validate

### Kết quả thể hiện
Vòng kín: **AI → dữ liệu vận hành website**. Đây là điểm mạnh khi bị hỏi “làm AI marketing mà làm cả web để làm gì?”

**Lời thoại:**  
“AI chỉ gợi ý; khi em bấm tạo, voucher/banner được ghi vào database và dùng được trên storefront — con người vẫn quyết định cuối.”

---

## BƯỚC 7 — Tab «So sánh RAG»  ★ điểm học thuật (nên demo nếu còn 1–2 phút)

### Thao tác
- Sang **So sánh RAG**.
- Để ~3–5 SP (để nhanh: chọn 3).
- Có thể tắt “Reindex trước” nếu vừa reindex SP demo.
- Bấm **Chạy so sánh RAG vs No-RAG** → **không F5**, đợi 1–2 phút.
- Chỉ summary: groundedness trung bình có RAG vs không RAG + vài dòng bảng.

### Mục đích
Minh chứng khoa học: RAG giúp neo nội dung vào dữ liệu thật tốt hơn gọi LLM thuần.

### Công nghệ
- `POST .../compare-rag`
- Mỗi SP gọi phân tích **2 lần** (có context / không context)
- Đo groundedness (% khớp tên/brand/thành phần…)
- Cùng Gemini + (nhánh có) pgvector retrieve

### Kết quả thể hiện
Số liệu so sánh → trả lời câu “RAG có ích gì?” bằng **bằng chứng trong hệ thống**, không chỉ lý thuyết.

**Lời thoại:**  
“Cùng model Gemini, nhánh có RAG grounded hơn nhánh không RAG. Đây là minh chứng cho thiết kế retrieval trong đồ án.”

> Nếu ethời gian gấp: nói đã chạy sẵn, mở **Lịch sử** hoặc kết quả compare đã lưu; hoặc chỉ giải thích tab + screenshot đã chụp trong slide.

---

## BƯỚC 8 — Tab «Lịch sử & chiến dịch»

### Thao tác
- Mở tab → chỉ campaign vừa tạo / các `AiResult` đã lưu.

### Mục đích
Chứng minh AI không “chạy xong quên”: có lưu để đối chiếu, chỉnh sửa, bảo vệ đồ án lần sau.

### Công nghệ
PostgreSQL: `MarketingCampaign`, `AiResult`, `MarketingContent` + API history.

### Kết quả thể hiện
Tính quản trị SME: theo dõi lại kế hoạch/content đã sinh.

---

## (Tuỳ chọn thêm 1–2 phút) Nối với TMĐT

Chỉ làm nếu hội đồng muốn xem “web bán hàng”:

| Bước phụ | Làm gì | Mục đích |
|---|---|---|
| P1 | Cửa sổ ẩn danh / customer → tìm SP → giỏ → checkout COD hoặc hiện VietQR | Website vận hành end-to-end |
| P2 | Admin Đơn hàng → xác nhận / đổi trạng thái | Máy trạng thái đơn |
| P3 | Widget chatbot khách hỏi “da khô dùng gì” | RAG phục vụ CSKH, không chỉ marketing |

Công nghệ phụ: JWT customer, Order + snapshot, VietQR, Socket.io chat / chatbot intent+RAG.

---

## Sơ đồ 1 dòng (thuộc lòng khi chỉ slide)

```text
Chọn SP → Reindex (chunk + embedding + pgvector)
       → Retrieve top-k khi gọi AI
       → Gemini sinh JSON (plan / analysis / content)
       → Lưu DB + hiển thị biểu đồ/lịch/KPI
       → (Tuỳ chọn) Tạo voucher/banner trên site
       → So sánh RAG vs No-RAG để chứng minh grounding
```

---

## Checklist nói–chỉ trong 6 phút (bản rút)

| Phút | Việc | Câu then chốt |
|---|---|---|
| 0:00 | Tag Gemini + pgvector + stats | “AI gắn trong admin, không tách rời” |
| 0:30 | Chọn SP | “Neo vào catalog thật” |
| 1:00 | Reindex | “Pha offline RAG” |
| 1:45 | Lập kế hoạch + chỉ pie/lịch/KPI | “Đúng đề tài: AI lập kế hoạch” |
| 3:30 | Phân tích hoặc Sinh content | “Content bám thành phần/review” |
| 4:30 | Voucher/Banner tạo 1 cái | “Áp lại lên website” |
| 5:15 | So sánh RAG (hoặc giải thích kết quả sẵn) | “Minh chứng RAG” |
| 5:50 | Kết | “Trợ lý AI + người duyệt; chưa auto Ads” |

---

## Câu kết demo (20 giây)

“Như vậy hệ thống đã demo đủ vòng kín của đề tài: dữ liệu TMĐT GlowSkin được index bằng RAG trên pgvector, Gemini sinh kế hoạch và nội dung có cấu trúc, admin lưu và có thể biến thành voucher/banner trên website. Phần chưa làm là tự động chạy quảng cáo thật và đo RAG định lượng sâu — đúng hạn chế và hướng phát triển trong báo cáo.”

---

## Lỗi thường gặp khi demo & cách xử lý

| Tình huống | Xử lý / cách nói |
|---|---|
| Tag hiện mock / Gemini lỗi | “Hệ thống fallback mock có cấu trúc để demo không gãy; luồng RAG/API vẫn giữ.” Bật lại key nếu kịp. |
| Reindex lâu | Nói đang embed từng chunk; đã chuẩn bị SP nhỏ. |
| Compare RAG quá lâu | Chỉ chạy 3 SP hoặc dùng kết quả đã có + giải thích. |
| Quên chọn SP | Form báo warning — chọn lại rồi bấm. |
| Lỡ login admin trên storefront | Giải thích chặn checkout là chủ đích; chuyển sang customer. |

---

*File này dùng để luyện thao tác + lời thoại. Kết hợp với `CAU_HOI_TRA_LOI_HOI_DONG_BAO_VE.md` khi hội đồng hỏi sau demo.*
