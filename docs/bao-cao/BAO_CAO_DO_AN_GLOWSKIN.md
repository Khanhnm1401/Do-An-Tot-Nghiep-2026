# HỌC VIỆN CÔNG NGHỆ BƯU CHÍNH VIỄN THÔNG
## KHOA CÔNG NGHỆ THÔNG TIN

---

# ĐỒ ÁN TỐT NGHIỆP ĐẠI HỌC

## ĐỀ TÀI:

# ỨNG DỤNG AI XÂY DỰNG KẾ HOẠCH MARKETING  
# CHO DOANH NGHIỆP TRÊN NỀN TẢNG THƯƠNG MẠI ĐIỆN TỬ  
# **GLOWSKIN**

| | |
|---|---|
| **Giảng viên hướng dẫn** | …………………………… |
| **Sinh viên thực hiện** | …………………………… – ……………… |
| | …………………………… – ……………… |
| | …………………………… – ……………… |
| **Khóa** | 2021 – 2026 |
| **Hệ** | Đại học chính quy |

**Hà Nội – 2026**

> **Ghi chú biên tập:** Điền họ tên, MSSV, GVHD trước khi in. Các chỗ `[Hình x.x]` cần chèn ảnh chụp màn hình từ hệ thống GlowSkin khi hoàn thiện bản Word/PDF.

---

# LỜI CẢM ƠN

Đầu tiên, chúng em xin gửi lời cảm ơn đến các thầy, cô trong Học viện Công nghệ Bưu chính Viễn thông nói chung và các thầy, cô trong Khoa Công nghệ thông tin nói riêng. Cảm ơn các thầy, cô đã trang bị cho chúng em nền tảng kiến thức và kỹ năng trong suốt quá trình học tập, tạo điều kiện để chúng em hoàn thành đồ án tốt nghiệp.

Chúng em xin gửi lời cảm ơn chân thành đến giảng viên hướng dẫn đã tận tình chỉ bảo, định hướng đề tài và góp ý trong quá trình xây dựng hệ thống GlowSkin. Chúng em xin chúc thầy/cô và gia đình nhiều sức khỏe, thành công.

Cuối cùng, chúng em xin cảm ơn gia đình và bạn bè đã luôn động viên, hỗ trợ chúng em trong suốt thời gian thực hiện đồ án.

---

# LỜI CAM ĐOAN

Chúng em xin cam đoan những khảo sát, nghiên cứu và sản phẩm phần mềm trong đồ án này do nhóm chúng em thực hiện dưới sự hướng dẫn của giảng viên hướng dẫn. Các bài báo, tài liệu, công cụ, mã nguồn của tác giả khác được sử dụng trong đồ án đều được trích dẫn tường minh trong phần Tài liệu tham khảo.

Hà Nội, ngày … tháng … năm 2026

| Sinh viên thực hiện | Sinh viên thực hiện | Sinh viên thực hiện |
|---|---|---|
| ………………… | ………………… | ………………… |

---

# NHẬN XÉT ĐỒ ÁN TỐT NGHIỆP CỦA GIẢNG VIÊN PHẢN BIỆN

…………………………………………………………………………………………  
…………………………………………………………………………………………  
…………………………………………………………………………………………  

**Điểm:** ……………… (bằng chữ: …………………………………………)  

Đồng ý / Không đồng ý cho sinh viên bảo vệ trước hội đồng chấm tốt nghiệp.

Hà Nội, ngày … tháng … năm 2026  

**CÁN BỘ, GIẢNG VIÊN PHẢN BIỆN**  
*(ký, họ tên)*

---

# NHẬN XÉT ĐỒ ÁN TỐT NGHIỆP CỦA GIẢNG VIÊN HƯỚNG DẪN

…………………………………………………………………………………………  
…………………………………………………………………………………………  
…………………………………………………………………………………………  

**Điểm:** ……………… (bằng chữ: …………………………………………)  

Đồng ý / Không đồng ý cho sinh viên bảo vệ trước hội đồng chấm tốt nghiệp.

Hà Nội, ngày … tháng … năm 2026  

**CÁN BỘ, GIẢNG VIÊN HƯỚNG DẪN**  
*(ký, họ tên)*

---

# MỤC LỤC

- LỜI CẢM ƠN  
- LỜI CAM ĐOAN  
- NHẬN XÉT CỦA GIẢNG VIÊN PHẢN BIỆN  
- NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN  
- DANH MỤC THUẬT NGỮ VÀ VIẾT TẮT  
- DANH MỤC HÌNH ẢNH  
- DANH MỤC BẢNG BIỂU  
- LỜI MỞ ĐẦU  
- **Chương 1:** TỔNG QUAN VỀ ĐỀ TÀI  
- **Chương 2:** CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ  
  - 2.1. Backend Node.js, Express và Prisma  
    - 2.1.1. Node.js, Express.js và mô hình tổ chức mã nguồn  
    - 2.1.2. Bảo mật JWT, bcrypt và phân quyền  
    - 2.1.3. Kiểm tra dữ liệu với Zod  
    - 2.1.4. Prisma ORM và ánh xạ quan hệ  
  - 2.2. Module AI Marketing và kỹ thuật RAG  
    - 2.2.3. Nguyên lý RAG (định nghĩa, khái niệm, quy trình GlowSkin)  
  - 2.3. Chiến lược quản lý và lưu trữ dữ liệu  
  - 2.4. Kiến trúc Frontend: React, Vite và Ant Design  
  - 2.5. Giao tiếp realtime với Socket.io  
  - 2.6. Thanh toán COD và chuyển khoản VietQR  
  - 2.7. Kết luận chương  
- **Chương 3:** PHÂN TÍCH YÊU CẦU VÀ THIẾT KẾ HỆ THỐNG  
  - 3.1. Phân tích bài toán  
  - 3.2. Actors và chức năng tổng quát  
  - 3.3. Đặc tả yêu cầu chức năng (TMĐT + AI Marketing)  
  - 3.4. Thiết kế hệ thống (Use Case, Sequence, CSDL)  
  - 3.5. Kết luận chương  
- **Chương 4:** CÀI ĐẶT VÀ TRIỂN KHAI  
- KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN  
- TÀI LIỆU THAM KHẢO  

---

# DANH MỤC THUẬT NGỮ VÀ VIẾT TẮT

| Từ viết tắt | Từ đầy đủ |
|---|---|
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| COD | Cash On Delivery |
| CTA | Call To Action |
| CTR | Click-Through Rate |
| JWT | JSON Web Token |
| KPI | Key Performance Indicator |
| LLM | Large Language Model |
| ORM | Object-Relational Mapping |
| RAG | Retrieval-Augmented Generation |
| REST | Representational State Transfer |
| SEO | Search Engine Optimization |
| SME | Small and Medium-sized Enterprises |
| SPA | Single Page Application |
| USP | Unique Selling Proposition |
| XSS | Cross-Site Scripting |
| HNSW | Hierarchical Navigable Small World |
| VietQR | Chuẩn QR chuyển khoản liên ngân hàng Việt Nam |

---

# DANH MỤC HÌNH ẢNH

| Ký hiệu | Nội dung |
|---|---|
| Hình 1.1 | Giao diện trang chủ GlowSkin *(screenshot – cần chụp)* |
| Hình 2.1 | Kiến trúc tổng thể hệ thống GlowSkin (Client – API – DB – AI) *(đã vẽ)* |
| Hình 2.2 | Mô hình tổ chức Backend: Route – Controller – Service – Validator *(đã vẽ)* |
| Hình 2.3 | Cơ chế xác thực JWT và phân quyền *(đã vẽ)* |
| Hình 2.4 | Mô hình RAG trong GlowSkin *(đã vẽ)* |
| Hình 2.5 | Phân tách dữ liệu catalog thành các loại chunk phục vụ RAG *(đã vẽ)* |
| Hình 2.6 | Dual-write embedding: JSON + cột `embedding_vec` (pgvector) *(đã vẽ)* |
| Hình 2.7 | Luồng Socket.io chat CSKH *(đã vẽ)* |
| Hình 2.8 | Luồng thanh toán COD và chuyển khoản VietQR *(đã vẽ)* |
| Hình 3.1 | Sơ đồ Use Case tổng thể *(đã vẽ)* |
| Hình 3.2 | Use Case khách hàng – mua hàng *(đã vẽ)* |
| Hình 3.3 | Use Case admin – AI Marketing *(đã vẽ)* |
| Hình 3.4 | Sequence Diagram đặt hàng *(đã vẽ)* |
| Hình 3.5 | Sequence Diagram sinh kế hoạch marketing AI *(đã vẽ)* |
| Hình 3.6 | Sơ đồ ERD / các nhóm thực thể chính *(đã vẽ)* |
| Hình 4.1 | Trang chủ Client *(screenshot – cần chụp)* |
| Hình 4.2 | Danh sách / tìm kiếm sản phẩm *(screenshot)* |
| Hình 4.3 | Chi tiết sản phẩm *(screenshot)* |
| Hình 4.4 | Giỏ hàng *(screenshot)* |
| Hình 4.5 | Checkout COD / VietQR *(screenshot)* |
| Hình 4.6 | Đơn hàng của tôi *(screenshot)* |
| Hình 4.7 | Chatbot / Chat CSKH phía khách *(screenshot)* |
| Hình 4.8 | Admin Dashboard *(screenshot)* |
| Hình 4.9 | Quản lý sản phẩm *(screenshot)* |
| Hình 4.10 | Quản lý đơn hàng + xác nhận thanh toán *(screenshot)* |
| Hình 4.11 | Quản lý kho *(screenshot)* |
| Hình 4.12 | Báo cáo / xuất Excel *(screenshot)* |
| Hình 4.13 | AI Marketing – lập kế hoạch *(screenshot)* |
| Hình 4.14 | AI Marketing – phân tích SP / sinh content *(screenshot)* |
| Hình 4.15 | AI Marketing – so sánh RAG / lịch sử *(screenshot)* |
| Hình 4.16 | Admin Chat khách realtime *(screenshot)* |

---

# DANH MỤC BẢNG BIỂU

| Ký hiệu | Nội dung |
|---|---|
| Bảng 2.1 | So sánh lựa chọn công nghệ của GlowSkin |
| Bảng 2.2 | Các loại chunk văn bản sản phẩm trong RAG |
| Bảng 2.3 | Chức năng chính của module AI Marketing |
| Bảng 2.4 | So sánh truy xuất bằng pgvector và fallback JSON cosine |
| Bảng 3.1 | Actors trong hệ thống GlowSkin |
| Bảng 3.2 | Kịch bản phân tích sản phẩm bằng AI |
| Bảng 3.3 | Kịch bản sinh nội dung quảng cáo bằng AI |
| Bảng 3.4 | Kịch bản lập kế hoạch marketing bằng AI |
| Bảng 3.5 | Kịch bản bổ trợ AI (RAG, tài sản, lịch sử, reindex) |
| Bảng 3.6 | Nhóm thực thể chính và ý nghĩa |
| Bảng 4.1 | Môi trường và công cụ phát triển |

---

# LỜI MỞ ĐẦU

Trong bối cảnh chuyển đổi số tại Việt Nam, thương mại điện tử đã trở thành kênh phân phối quan trọng đối với nhiều ngành hàng, trong đó có **mỹ phẩm và chăm sóc da (skincare)**. Người tiêu dùng ngày càng yêu cầu trải nghiệm mua sắm minh bạch về thành phần, nguồn gốc, đánh giá thực tế và quy trình đặt hàng – thanh toán thuận tiện.

Song song đó, trí tuệ nhân tạo (AI), đặc biệt là các mô hình ngôn ngữ lớn (LLM) kết hợp kỹ thuật **Retrieval-Augmented Generation (RAG)**, đang được ứng dụng mạnh trong marketing số: hỗ trợ phân tích sản phẩm, sinh nội dung đa kênh và lập kế hoạch truyền thông dựa trên dữ liệu thật của doanh nghiệp, thay vì chỉ dựa vào kinh nghiệm cảm tính.

Xuất phát từ thực tiễn trên, nhóm thực hiện đồ án nghiên cứu và xây dựng hệ thống thương mại điện tử thực nghiệm **GlowSkin Beauty**, tích hợp module **AI Marketing** nhằm hỗ trợ doanh nghiệp lập kế hoạch và sinh nội dung marketing. Đề tài:

> **“Ứng dụng AI xây dựng kế hoạch marketing cho doanh nghiệp trên nền tảng thương mại điện tử GlowSkin”.**

Nội dung đồ án được tổ chức thành bốn chương:

- **Chương 1:** Tổng quan về đề tài  
- **Chương 2:** Cơ sở lý thuyết và công nghệ  
- **Chương 3:** Phân tích yêu cầu và thiết kế hệ thống  
- **Chương 4:** Cài đặt và triển khai  

---

# CHƯƠNG 1: TỔNG QUAN VỀ ĐỀ TÀI

Chương 1 khảo sát bối cảnh marketing số trong ngành mỹ phẩm/skincare, giới thiệu sản phẩm minh họa **GlowSkin**, chỉ ra hạn chế của cách làm marketing thủ công, từ đó đặt vấn đề nghiên cứu và định hướng giải pháp bằng AI.

## 1.1. Thực trạng hoạt động marketing trong ngành mỹ phẩm / skincare

Ngành làm đẹp tại Việt Nam phát triển mạnh trên các kênh số: website thương mại điện tử, Facebook, TikTok, livestream và chat chăm sóc khách hàng. Nội dung marketing thường xoay quanh công dụng sản phẩm, thành phần (ingredient), loại da phù hợp, ưu đãi và bằng chứng xã hội (đánh giá, số lượng đã bán).

Đối với doanh nghiệp vừa và nhỏ (SME), thách thức phổ biến gồm:

- Thiếu nhân sự chuyên trách content/marketing;  
- Nội dung viết thủ công tốn thời gian, khó duy trì đều đặn trên nhiều kênh;  
- Chưa khai thác hiệu quả dữ liệu sẵn có trên website (mô tả sản phẩm, review, lịch sử bán);  
- Lập kế hoạch marketing mang tính ngắn hạn, thiếu KPI và lịch nội dung rõ ràng.

## 1.2. Giới thiệu sản phẩm minh họa GlowSkin

**GlowSkin Beauty** là nền tảng thương mại điện tử thực nghiệm thuộc lĩnh vực mỹ phẩm – chăm sóc da, được nhóm xây dựng làm môi trường chạy thử module AI Marketing. Hệ thống hướng tới trải nghiệm mua sắm hiện đại: tìm kiếm sản phẩm (kể cả không dấu tiếng Việt), lọc theo thương hiệu/giá, giỏ hàng, đặt hàng COD hoặc chuyển khoản VietQR, đánh giá sau mua, chatbot gợi ý sản phẩm và chat hỗ trợ khách hàng thời gian thực.

> **Cần chụp màn hình:** Hình 1.1 — Trang chủ GlowSkin (hero + brand rõ). Có thể dùng chung với Hình 4.1.

*[Hình 1.1: Giao diện trang chủ GlowSkin — chờ screenshot]*

### 1.2.1. Các kênh marketing được hỗ trợ trong hệ thống

- Website bán hàng GlowSkin (trang chủ, danh mục, thương hiệu, chi tiết sản phẩm);  
- Nội dung dành cho **Facebook** và **TikTok** do AI sinh (caption, hook, hashtag, CTA);  
- Chatbot tư vấn trên storefront;  
- Chat CSKH realtime giữa khách và admin;  
- Gợi ý tài sản marketing (voucher, banner) gắn với chiến dịch.

### 1.2.2. Chức năng tổng quan của website GlowSkin

**Phía khách hàng:** đăng ký/đăng nhập, duyệt và tìm kiếm sản phẩm, trang thương hiệu, giỏ hàng (guest + user), checkout COD/chuyển khoản, đơn hàng của tôi, sổ địa chỉ, đánh giá, chatbot, chat CSKH, trang chính sách.

**Phía quản trị:** dashboard, CRUD sản phẩm/danh mục/thương hiệu, quản lý đơn hàng và thanh toán, kho (nhập/xuất/điều chỉnh/lịch sử), báo cáo, khách hàng, đánh giá, voucher, banner, cài đặt cửa hàng, **AI Marketing**, chat khách.

## 1.3. Các hạn chế trong hoạt động marketing truyền thống (trước khi có module AI)

- Lập kế hoạch và viết content dựa nhiều vào cảm tính, ít dựa trên dữ liệu sản phẩm – review thật;  
- Khó tạo nhanh nhiều phiên bản nội dung để A/B test;  
- Chưa có công cụ nội bộ gắn liền website để phân tích USP, chân dung khách hàng và phân bổ ngân sách theo kênh;  
- Rủi ro “ảo giác” của LLM nếu không ràng buộc bằng RAG trên catalog thật.

## 1.4. Đặt vấn đề nghiên cứu

**Bài toán:** Xây dựng hệ thống TMĐT mỹ phẩm hoàn chỉnh và tích hợp module AI giúp admin:

1. Phân tích sản phẩm dựa trên dữ liệu website + RAG;  
2. Sinh nội dung quảng cáo đa kênh;  
3. Lập kế hoạch marketing có cấu trúc (mục tiêu, ngân sách, lịch, KPI);  
4. Quản lý lịch sử kết quả AI và đồng bộ lại chỉ mục vector khi dữ liệu sản phẩm thay đổi.

## 1.5. Vai trò của AI trong giải quyết bài toán

LLM (ví dụ Google Gemini) kết hợp RAG giúp:

- Truy xuất đoạn mô tả/review liên quan trước khi sinh câu trả lời;  
- Giảm nội dung bịa đặt so với gọi LLM thuần;  
- Chuẩn hóa đầu ra JSON phục vụ biểu đồ ngân sách, lịch nội dung và form chỉnh sửa trên dashboard.

## 1.6. Định hướng giải quyết trong đề tài

Nhóm chọn kiến trúc **một codebase JavaScript**: React (Frontend) + Node.js/Express (Backend + AI) + PostgreSQL/pgvector, thay vì tách microservice Python riêng, nhằm rút ngắn thời gian phát triển, dễ bảo trì và phù hợp đồ án trong thời gian hạn chế, vẫn đáp ứng đầy đủ yêu cầu RAG và gọi LLM.

## 1.7. Mục tiêu và phạm vi

### 1.7.1. Mục tiêu

- Xây dựng website TMĐT GlowSkin vận hành được luồng mua hàng end-to-end;  
- Xây dựng module AI Marketing: phân tích sản phẩm, sinh content, lập kế hoạch, RAG, lịch sử;  
- Tích hợp chatbot và chat CSKH hỗ trợ trải nghiệm khách hàng;  
- Kiểm thử và demo được luồng admin sử dụng AI trên dữ liệu thật của hệ thống.

### 1.7.2. Phạm vi

**Trong phạm vi:** website client/admin, COD & VietQR (webhook tùy chọn), kho, báo cáo, AI Marketing + RAG, chatbot, chat realtime.

**Ngoài phạm vi:** tự động chạy quảng cáo thật trên Facebook/TikTok Ads Manager; fine-tuning mô hình; thanh toán cổng quốc tế phức tạp.

## 1.8. Kết luận chương

Chương 1 đã làm rõ bối cảnh, sản phẩm minh họa GlowSkin, hạn chế marketing thủ công và định hướng giải pháp AI. Các chương tiếp theo trình bày cơ sở công nghệ, thiết kế và triển khai cụ thể.

---

# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

Chương 2 trình bày cơ sở lý thuyết và các công nghệ được sử dụng trong hệ thống GlowSkin. Khác với cách tiếp cận tách microservice AI bằng Python, GlowSkin chọn kiến trúc **một codebase JavaScript thống nhất**: React (frontend), Node.js/Express (backend + module AI), PostgreSQL kèm extension **pgvector** (dữ liệu quan hệ và vector). Cách chọn này giúp rút ngắn thời gian phát triển, giảm chi phí vận hành trong phạm vi đồ án, đồng thời vẫn đáp ứng yêu cầu cốt lõi về RAG và sinh nội dung marketing bằng LLM.

![Hình 2.1: Kiến trúc tổng thể hệ thống GlowSkin](images/hinh-2.1-architecture.jpg)

*Hình 2.1: Kiến trúc tổng thể hệ thống GlowSkin (Client – API – DB – AI)*

**Bảng 2.1 – So sánh lựa chọn công nghệ của GlowSkin**

| Thành phần | Lựa chọn GlowSkin | Lý do chính |
|---|---|---|
| Backend | Node.js + Express | Một ngôn ngữ xuyên suốt, chu kỳ phát triển nhanh |
| ORM | Prisma | Schema tường minh, migration/seed thuận tiện |
| Database | PostgreSQL + pgvector | Vừa lưu nghiệp vụ quan hệ, vừa lưu vector RAG |
| Frontend | React + Vite + Ant Design | SPA hiện đại, bộ component admin sẵn có |
| AI / LLM | Google Gemini API (trong Node) | Không cần microservice Python riêng |
| Embedding | Gemini Embedding (768 chiều) + fallback local | Phục vụ semantic search cho RAG |
| Chat realtime | Socket.io | Tích hợp tự nhiên với Node, có fallback |
| Thanh toán | COD + VietQR (+ webhook tùy chọn) | Phù hợp SME Việt Nam, chi phí thấp |

---

## 2.1. Backend Node.js, Express và Prisma

Phần này trình bày nền tảng phía máy chủ của GlowSkin: môi trường **Node.js**, framework **Express**, cùng các thành phần hỗ trợ bảo mật, validate và truy cập dữ liệu. Đây là lớp kỹ thuật nền để triển khai API thương mại điện tử và module AI Marketing trong cùng một hệ thống.

### 2.1.1. Node.js, Express.js và mô hình tổ chức mã nguồn

#### A. Node.js là gì?

**Node.js** là môi trường thực thi JavaScript phía máy chủ (server-side runtime), được xây dựng trên động cơ **V8** của Google Chrome. Khác với JavaScript vốn chỉ chạy trên trình duyệt để thao tác giao diện, Node.js cho phép dùng cùng ngôn ngữ JavaScript để viết ứng dụng backend: nhận HTTP request, truy vấn cơ sở dữ liệu, gọi API bên ngoài, xử lý file và chạy các tiến trình lâu dài trên máy chủ.

Đặc điểm kỹ thuật quan trọng của Node.js gồm:

- **Hướng sự kiện (event-driven) và I/O không chặn (non-blocking):** khi phải chờ database, gọi LLM hay gửi email, Node.js không “đứng yên” toàn bộ tiến trình mà tiếp tục xử lý request khác. Cách này phù hợp hệ thống TMĐT có nhiều kết nối đồng thời và nhiều lời gọi I/O;  
- **Mô hình đơn luồng kết hợp event loop:** giảm phức tạp đồng bộ hóa so với mô hình đa luồng truyền thống ở một số bài toán I/O-bound;  
- **Hệ sinh thái npm phong phú:** dễ tích hợp thư viện sẵn có (Express, Prisma, jsonwebtoken, bcrypt, Socket.io, Zod…);  
- **Cùng ngôn ngữ với frontend React:** nhóm phát triển full-stack không phải chuyển qua lại giữa nhiều ngôn ngữ trong phạm vi đồ án.

Trong GlowSkin, Node.js đóng vai trò runtime chạy toàn bộ backend: API REST, middleware bảo mật, module AI gọi Gemini, RAG trên PostgreSQL/pgvector, Socket.io chat CSKH và các job hỗ trợ vận hành.

#### B. Express.js là gì?

**Express.js** (thường gọi tắt là Express) là framework web tối giản (minimalist) và phổ biến nhất trên Node.js, dùng để xây dựng ứng dụng web và **RESTful API**. Express không ép buộc một “kiến trúc nặng” sẵn như một số framework full-stack; thay vào đó, nó cung cấp các khối xây dựng cốt lõi để lập trình viên tự tổ chức mã nguồn theo nhu cầu dự án.

Các khả năng chính của Express:

- **Routing:** khai báo endpoint theo phương thức HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) và đường dẫn (`/api/orders`, `/api/admin/...`);  
- **Middleware:** chuỗi hàm xử lý trung gian chạy trước handler cuối — rất thuận tiện để gắn xác thực JWT, phân quyền, validate, ghi log, bắt lỗi;  
- **Xử lý request/response:** đọc `req.body`, `req.params`, `req.query` và trả JSON cùng mã HTTP chuẩn;  
- **Tổ chức module:** có thể tách router theo miền nghiệp vụ (`auth`, `products`, `orders`, `ai-marketing`…), giúp mã nguồn gọn và dễ bảo trì;  
- **Tích hợp hạ tầng khác trên cùng HTTP server:** trong GlowSkin, server Express còn gắn Socket.io để chat realtime mà không cần tách cổng dịch vụ riêng.

Có thể hình dung: **Node.js là “động cơ” chạy JavaScript trên server**, còn **Express là “khung xương” giúp tổ chức API web một cách có cấu trúc**. Nhờ Express, nhóm tập trung vào logic nghiệp vụ GlowSkin thay vì tự viết từ đầu toàn bộ lớp HTTP thô.

#### C. Lý do lựa chọn Node.js và Express cho GlowSkin

Trong đồ án này, Node.js/Express được chọn làm nền tảng backend nhờ các ưu điểm sau:

1. **Thống nhất ngôn ngữ** với frontend React và module AI Marketing, giảm chi phí chuyển ngữ cảnh khi phát triển full-stack trong thời gian hạn chế;  
2. **Khởi tạo và mở rộng nhanh:** Express cho phép dựng API sớm, sau đó bổ sung dần kho, báo cáo, AI mà không phải thay framework;  
3. **Hệ sinh thái middleware phong phú**, thuận tiện tích hợp JWT, Zod, upload, email và Socket.io trên cùng một HTTP server;  
4. **Tích hợp linh hoạt** với PostgreSQL/Prisma, Google Gemini, VietQR và dịch vụ email, phù hợp bài toán TMĐT kết hợp AI.

Khác với một số đồ án tách riêng AI Service bằng Python, GlowSkin đặt toàn bộ API nghiệp vụ và AI trong cùng backend Node.js/Express. Cách làm này đơn giản hóa triển khai, đồng thời vẫn giữ cấu trúc phân tầng rõ ràng để dễ bảo trì.

#### D. Mô hình tổ chức mã nguồn trong GlowSkin

Để tránh viết toàn bộ logic vào một file route duy nhất, backend GlowSkin được tổ chức theo tinh thần mô hình **Controller – Service – (Data Access)**, kết hợp thêm lớp **Validator** và **Middleware** độc lập với logic nghiệp vụ.

![Hình 2.2: Mô hình tổ chức Backend Route – Controller – Service – Validator](images/hinh-2.2-backend-architecture.jpg)

*Hình 2.2: Mô hình tổ chức Backend Route – Controller – Service – Validator*

Các lớp chính được hiểu như sau:

- **Routes:** khai báo đường dẫn HTTP (ví dụ `/api/orders`, `/api/admin/ai-marketing/...`), gắn middleware theo từng nhóm API công khai / cần đăng nhập / chỉ admin;  
- **Controller:** nhận `req`/`res`, không xử lý nghiệp vụ nặng; nhiệm vụ là điều phối sang service và trả mã HTTP cùng JSON;  
- **Service:** xử lý nghiệp vụ cốt lõi (đăng ký/đăng nhập, tạo đơn, cập nhật kho, sinh kế hoạch AI, chatbot…);  
- **Validator (Zod):** kiểm tra tính hợp lệ của body/params/query trước khi vào controller/service;  
- **Middleware bảo mật:** `authenticate`, `requireRole`, xử lý lỗi tập trung (`ApiError` / `asyncHandler`);  
- **Tầng dữ liệu:** truy cập PostgreSQL chủ yếu qua **Prisma Client**; một số truy vấn vector dùng `$queryRaw` với pgvector.

Điểm then chốt của Express là **middleware pipeline**: mỗi request đi tuần tự qua chuỗi hàm middleware trước khi tới handler cuối. Nhờ đó, logic bảo mật và validate được tách khỏi business logic — tương tự tinh thần Filter Chain trong các framework Java, dù cơ chế triển khai khác nhau. Ví dụ với API quản trị đơn hàng:

1. `authenticate` kiểm tra JWT và gắn `req.user`;  
2. `requireRole('admin')` xác nhận đúng vai trò quản trị;  
3. `validate(updateStatusSchema)` kiểm tra payload đổi trạng thái;  
4. Controller gọi service cập nhật đơn và ghi lịch sử trạng thái.

Việc tổ chức theo module (`auth`, `products`, `orders`, `stock`, `ai-marketing`, `chatbot`…) giúp mỗi miền nghiệp vụ có bộ routes/controller/service/validator riêng. Khi bổ sung chức năng mới (ví dụ báo cáo Excel, gợi ý voucher AI), nhóm có thể thêm module mà không phá vỡ các luồng đã ổn định.

**Ưu điểm của cách tổ chức này đối với đồ án:**

- Dễ phân công và kiểm thử từng lớp;  
- Giảm trùng lặp mã xác thực/phân quyền;  
- Phù hợp mở rộng dần từ TMĐT cơ bản sang module AI Marketing;  
- Thống nhất cách trả lỗi (ví dụ 400 validate, 401 chưa đăng nhập, 403 thiếu quyền, 404 không tìm thấy).

### 2.1.2. Cơ chế bảo mật với JWT, bcrypt và phân quyền

Bảo mật là yêu cầu sống còn với hệ thống vừa có tài khoản người dùng, vừa có đơn hàng/thanh toán và khu vực quản trị AI. Nếu không kiểm soát truy cập tốt, rủi ro không chỉ là lộ dữ liệu khách hàng mà còn là thao tác sai trên kho, đơn hàng hoặc lạm dụng API sinh nội dung AI.

GlowSkin áp dụng mô hình **Stateless Authentication** bằng **JSON Web Token (JWT)** theo RFC 7519. Khác với session truyền thống (server lưu trạng thái phiên trên máy chủ), JWT cho phép server xác thực request chỉ dựa trên token đã ký, phù hợp kiến trúc SPA (React) gọi REST API.

![Hình 2.3: Cơ chế xác thực JWT và phân quyền](images/hinh-2.3-jwt-auth.jpg)

*Hình 2.3: Cơ chế xác thực JWT và phân quyền*

#### A. Lưu trữ mật khẩu an toàn với bcrypt

Mật khẩu người dùng **không bao giờ** được lưu dạng plaintext. Khi đăng ký hoặc đặt lại mật khẩu, hệ thống băm bằng **bcrypt** (cost factor = 10 trong triển khai hiện tại) và chỉ lưu `passwordHash` trong bảng `users`. Khi đăng nhập, server lấy hash từ cơ sở dữ liệu và dùng `bcrypt.compare` để đối chiếu. Cách này giúp giảm thiệt hại nếu dữ liệu bị lộ: kẻ tấn công không đọc trực tiếp được mật khẩu gốc.

Ngoài ra, độ dài mật khẩu mới được ràng buộc tối thiểu (hiện tại ≥ 8 ký tự) ngay từ schema validate, nhằm loại sớm các mật khẩu quá yếu.

#### B. Luồng cấp phát và sử dụng JWT

Luồng xác thực chính trong GlowSkin như sau:

1. Người dùng gửi email/mật khẩu tới API đăng nhập (sau khi tài khoản đã xác minh email nếu luồng đăng ký yêu cầu);  
2. Service tìm user theo email, kiểm tra trạng thái `isActive`, đối chiếu mật khẩu bằng bcrypt;  
3. Nếu hợp lệ, server ký JWT bằng `JWT_SECRET` với payload tối thiểu: `sub` (userId), `role`, cùng thời hạn `JWT_EXPIRES_IN` (có thể cấu hình, ví dụ 7 ngày cho môi trường demo);  
4. Client lưu token và gửi kèm mọi request bảo vệ qua header:  
   `Authorization: Bearer <token>`;  
5. Middleware `authenticate` thực hiện:  
   - Kiểm tra header có dạng Bearer;  
   - `jwt.verify` để xác minh chữ ký và hạn dùng;  
   - Truy vấn lại user từ database theo `payload.sub`;  
   - Từ chối nếu user không tồn tại hoặc đã bị khóa;  
   - Gắn `req.user` để các lớp sau dùng;  
6. Với API quản trị, `requireRole('admin')` kiểm tra `req.user.role`; không đủ quyền thì trả **403 Forbidden**. Token sai/hết hạn hoặc chưa đăng nhập trả **401 Unauthorized**.

Việc **xác minh token rồi vẫn đọc lại user từ DB** có ý nghĩa thực tế: nếu admin khóa tài khoản (`isActive = false`), các request tiếp theo bị từ chối dù JWT chưa hết hạn. Đây là điểm siết bảo mật quan trọng hơn việc chỉ tin hoàn toàn vào payload trong token.

Ngoài `authenticate`, hệ thống còn có `optionalAuth` cho một số API công khai cần biết “có user thì lấy thông tin, không có vẫn cho xem” (ví dụ duyệt sản phẩm), tránh ép đăng nhập không cần thiết.

#### C. Tách biệt bảo mật khỏi nghiệp vụ

Tương tự tinh thần tách lớp bảo mật khỏi business logic, GlowSkin **không** nhúng kiểm tra JWT rải rác trong từng service. Thay vào đó:

- Routes khai báo rõ API nào bắt buộc đăng nhập;  
- Middleware đảm nhiệm xác thực/phân quyền;  
- Service tập trung nghiệp vụ (tạo đơn, trừ tồn, gọi AI…).

Nhờ vậy, khi cần đổi chính sách bảo mật (ví dụ siết thời hạn token, bổ sung vai trò `staff`), nhóm chỉnh ở middleware/cấu hình thay vì sửa hàng loạt hàm nghiệp vụ.

#### D. Phạm vi bảo vệ trong hệ thống

JWT và phân quyền được áp dụng cho các nhóm chức năng quan trọng:

- **Khách hàng:** giỏ hàng đồng bộ server, đặt hàng, hủy đơn, sổ địa chỉ, đánh giá, chat CSKH;  
- **Quản trị:** dashboard, CRUD sản phẩm/danh mục/thương hiệu, duyệt đơn, xác nhận thanh toán, kho, báo cáo, quản lý khách hàng, **AI Marketing**, inbox chat;  
- **Ràng buộc nghiệp vụ bổ sung:** tài khoản admin bị hạn chế tạo đơn trên storefront để tránh nhiễu dữ liệu demo và sai sót vận hành.

#### E. Các lớp bảo mật bổ trợ quanh xác thực

Bên cạnh JWT, GlowSkin còn triển khai một số cơ chế liên quan an toàn tài khoản:

- **Xác minh email khi đăng ký:** hệ thống tạo token xác minh, lưu dạng hash (SHA-256) trong bảng `email_verification_tokens`, gửi link qua email; chưa xác minh thì chưa cấp phiên đăng nhập đầy đủ theo chính sách hiện tại;  
- **Quên mật khẩu / đặt lại mật khẩu:** dùng token một lần có hạn, cũng lưu hash thay vì plaintext token trong DB;  
- **Đăng nhập Google (tùy cấu hình):** xác minh `idToken` với Google Auth Library, liên kết hoặc tạo tài khoản theo `googleId`;  
- **Cấu hình production:** `JWT_SECRET` phải đủ dài và không dùng giá trị mẫu; thiếu biến bắt buộc (`DATABASE_URL`, `JWT_SECRET`) sẽ khiến hệ thống từ chối khởi động an toàn.

Trong phạm vi đồ án, JWT giúp đảm bảo an toàn cho luồng mua hàng, quản trị và module AI, đồng thời giữ mô hình triển khai đủ đơn giản để demo và bảo vệ.

### 2.1.3. Kiểm tra dữ liệu đầu vào với Zod

Nếu JWT giải quyết bài toán “ai đang gọi API?”, thì **validation** giải quyết bài toán “họ đang gửi dữ liệu có hợp lệ không?”. Với hệ thống TMĐT + AI, payload sai định dạng rất dễ gây lỗi nửa chừng: thiếu địa chỉ khi đặt hàng, sai kiểu ngân sách khi lập kế hoạch marketing, hoặc mật khẩu quá ngắn khi đăng ký.

GlowSkin dùng thư viện **Zod** để mô tả schema đầu vào dưới dạng đối tượng có kiểu và ràng buộc rõ ràng. Middleware `validate(schema)` chạy sớm trong pipeline; nếu dữ liệu không khớp, API trả **HTTP 400** kèm thông báo tiếng Việt cụ thể (ví dụ “Email không hợp lệ”, “Họ tên tối thiểu 2 ký tự”).

Ví dụ các schema tiêu biểu ở module auth:

- `registerSchema`: bắt buộc `fullName`, `email` đúng định dạng, `password` đủ độ dài tối thiểu;  
- `loginSchema`: bắt buộc email/mật khẩu;  
- `resetPasswordSchema`: token đủ độ dài + mật khẩu mới hợp lệ;  
- Các module đơn hàng/sản phẩm có schema riêng cho tạo đơn, đổi trạng thái, cập nhật hồ sơ…

**Lợi ích khi áp dụng Zod:**

1. **Fail fast:** lỗi bị chặn ở biên API, không lọt sâu vào service/DB;  
2. **Giảm SQL/logic lỗi do dữ liệu bẩn:** service nhận dữ liệu đã được chuẩn hóa;  
3. **Hợp đồng rõ giữa frontend và backend:** hai phía dựa trên cùng kỳ vọng trường dữ liệu;  
4. **An toàn hơn khi nhận đầu ra AI:** các kết quả JSON từ LLM cũng cần được kiểm/chuẩn hóa trước khi lưu `AiResult` hoặc đưa lên biểu đồ ngân sách — tinh thần “structured validation” này nhất quán với cách dùng Zod ở API người dùng.

Có thể xem Zod như lớp bảo vệ bổ sung cạnh JWT: JWT khẳng định danh tính/quyền; Zod khẳng định tính hợp lệ của dữ liệu thao tác.

### 2.1.4. Prisma ORM trong xử lý dữ liệu và ánh xạ quan hệ

Tầng truy cập dữ liệu của GlowSkin sử dụng **Prisma** làm ORM (Object–Relational Mapping) trên PostgreSQL. Prisma cho phép mô tả mô hình dữ liệu trong file `schema.prisma`, từ đó sinh **Prisma Client** để thao tác dữ liệu theo hướng đối tượng thay vì viết toàn bộ SQL thủ công cho mọi CRUD.

Cách tiếp cận này tương đương vai trò Spring Data JPA trong các đồ án Java: lập trình viên làm việc với model `User`, `Product`, `Order`… còn ORM lo phần ánh xạ sang bảng `users`, `products`, `orders` và các quan hệ khóa ngoại.

#### A. Lợi ích của việc áp dụng Prisma

- **Giảm lỗi cú pháp SQL thủ công:** các thao tác CRUD phổ biến (`create`, `findMany`, `update`, `delete`) được thực hiện qua Client;  
- **Tăng khả năng bảo trì:** khi đổi tên trường hoặc thêm quan hệ, schema đóng vai trò nguồn sự thật duy nhất; migration giúp đồng bộ cấu trúc DB giữa các máy;  
- **Hạn chế rủi ro SQL Injection ở truy vấn thông thường:** Prisma sử dụng cơ chế parameterized query, tránh nối chuỗi SQL nguy hiểm từ input người dùng;  
- **Thể hiện rõ quan hệ nghiệp vụ:** một `User` có nhiều `Order`, một `Order` có nhiều `OrderItem`, một `Product` có nhiều `ProductChunk`/`Review` — quan hệ được khai báo tường minh trong schema;  
- **Hỗ trợ enum nghiệp vụ:** ví dụ `Role` (`customer`, `staff`, `admin`), `OrderStatus`, `PaymentMethod`, `PaymentStatus` giúp ràng buộc giá trị hợp lệ ngay từ tầng mô hình;  
- **Seed dữ liệu demo:** script seed tạo admin/customer, catalog, voucher… phục vụ kiểm thử và bảo vệ đồ án nhanh.

#### B. Ánh xạ thực thể trong đồ án

Một số nhóm thực thể chính được ánh xạ trong Prisma:

| Nhóm | Model tiêu biểu | Ý nghĩa nghiệp vụ |
|---|---|---|
| Người dùng & bảo mật | `User`, `Address`, `EmailVerificationToken`, `PasswordResetToken` | Tài khoản, địa chỉ giao hàng, xác minh/reset |
| Catalog | `Category`, `Brand`, `Product`, `ProductImage`, `Review` | Sản phẩm mỹ phẩm và đánh giá |
| Bán hàng | `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`, `Voucher` | Giỏ hàng, đơn, lịch sử trạng thái, khuyến mãi |
| Kho | `Supplier`, phiếu nhập/xuất, `StockMovement` | Kiểm soát tồn và biến động kho |
| Chat | `ChatConversation`, `ChatMessage` | CSKH realtime |
| AI / RAG | `ProductChunk`, `MarketingCampaign`, `AiResult`, `MarketingContent` | Ngữ liệu RAG và lịch sử AI Marketing |

Việc ánh xạ giúp:

- Phản ánh đúng logic thực tế (một khách có nhiều đơn; một đơn gồm nhiều sản phẩm);  
- Đảm bảo tính toàn vẹn tham chiếu qua khóa ngoại và tùy chọn `onDelete: Cascade` ở một số quan hệ phụ thuộc (ví dụ token xác minh thuộc về user);  
- Cho phép include/quan hệ lồng nhau khi cần lấy đủ ngữ cảnh (sản phẩm kèm brand/category/reviews phục vụ RAG).

#### C. Migration, seed và ngoại lệ raw SQL

Trong quá trình phát triển, mỗi thay đổi cấu trúc DB được đóng gói thành **migration** (khởi tạo schema, thêm AI marketing, kho, voucher, chat, pgvector…). Điều này giúp nhóm tái tạo cùng một database trên nhiều môi trường bằng lệnh migrate, thay vì sửa tay từng bảng.

Prisma vẫn cho phép **`$queryRaw` / `$executeRaw`** khi cần thao tác ngoài ORM thuần, đặc biệt với **pgvector**: tạo extension `vector`, thêm cột `embedding_vec`, tạo chỉ mục HNSW và truy vấn cosine. Đây là điểm linh hoạt quan trọng: ORM dùng cho nghiệp vụ quan hệ; raw SQL dùng có kiểm soát cho RAG.

#### D. Vai trò của Prisma với mục tiêu đồ án

Nhờ Prisma, nhóm tập trung vào logic thương mại điện tử và AI Marketing thay vì dành quá nhiều thời gian viết SQL CRUD lặp lại. Đồng thời, schema tường minh trở thành tài liệu sống cho Chương 3 (thiết kế CSDL) và cho việc bàn giao/bảo trì sau này.


## 2.2. Module AI Marketing và kỹ thuật Retrieval-Augmented Generation (RAG)

### 2.2.1. Lý do tích hợp AI trong cùng backend Node.js

Một số đồ án tương tự tách **AI Service** bằng Python (FastAPI) và gọi từ backend Java/Spring. GlowSkin chủ động chọn hướng khác: đặt module AI ngay trong backend Node.js và gọi **Google Gemini API** qua HTTP.

Lý do:

- Thời gian đồ án hạn chế; một runtime giúp giảm chi phí deploy và debug đa dịch vụ;  
- Dữ liệu catalog, review, chiến dịch marketing đã nằm trong cùng PostgreSQL — module AI truy cập trực tiếp qua Prisma/pgvector;  
- Frontend admin chỉ cần gọi REST `/admin/ai-marketing/...` như các module quản trị khác;  
- Khi thiếu API key hoặc vượt hạn mức, hệ thống vẫn chạy được nhờ **chế độ mock/fallback**, phục vụ demo ổn định.

Đánh đổi chấp nhận được: không tận dụng hệ sinh thái ML Python sâu (fine-tuning cục bộ, FAISS độc lập…), nhưng với bài toán “sinh kế hoạch/nội dung bám catalog”, gọi LLM + RAG trên PostgreSQL là đủ.

**Bảng 2.3 – Chức năng chính của module AI Marketing**

| Chức năng | Đầu vào chính | Đầu ra chính |
|---|---|---|
| Phân tích sản phẩm | Sản phẩm + context RAG | Tóm tắt, SWOT/điểm mạnh–yếu, USP, chân dung khách hàng |
| Sinh nội dung quảng cáo | Sản phẩm, kênh (Facebook/TikTok), giọng văn | Nhiều phiên bản title/body/CTA/hashtag hoặc hook |
| Lập kế hoạch marketing | Mục tiêu, ngân sách, thời gian, kênh | Kế hoạch SMART, phân bổ ngân sách, lịch nội dung, KPI |
| So sánh có/không RAG | Cùng sản phẩm, hai chế độ prompt | Hai kết quả để minh họa lợi ích RAG |
| Gợi ý voucher/banner | Ngữ cảnh chiến dịch | Gợi ý tài sản khuyến mãi, có thể áp dụng vào hệ thống |

### 2.2.2. Hạn chế của LLM khi dùng độc lập

Các mô hình ngôn ngữ lớn (LLM) như Gemini có khả năng sinh văn bản tự nhiên và sáng tạo. Tuy nhiên, nếu gọi LLM thuần (không gắn dữ liệu nội bộ), xuất hiện các hạn chế quan trọng với TMĐT mỹ phẩm:

1. **Thiếu kiến thức nội bộ doanh nghiệp:** LLM không biết chính xác giá, tồn, thành phần, chính sách khuyến mãi hay review thật trên website GlowSkin;  
2. **Ảo giác (hallucination):** mô hình có thể bịa thành phần, công dụng hoặc cam kết không có trong catalog — rủi ro uy tín cao với ngành skincare;  
3. **Nội dung generic:** caption/kế hoạch dễ chung chung, khó phản ánh USP thật của từng sản phẩm;  
4. **Khó kiểm soát cấu trúc:** nếu không ép JSON, frontend khó vẽ biểu đồ ngân sách, lịch nội dung hay form chỉnh sửa.

Do đó, GlowSkin không để LLM “tự kể” mà buộc mô hình trả lời dựa trên **ngữ cảnh được truy xuất từ dữ liệu hệ thống** thông qua RAG.

### 2.2.3. Nguyên lý Retrieval-Augmented Generation (RAG)

Mục này trình bày kiến thức nền và nguyên lý vận hành của RAG — kỹ thuật cốt lõi giúp GlowSkin neo nội dung AI vào dữ liệu catalog/review thật. Các tiểu mục sau (2.2.4–2.2.7) đi sâu từng thành phần triển khai; tại đây tập trung vào **định nghĩa, mô hình lý thuyết và quy trình end-to-end** đúng như hệ thống đang chạy.

![Hình 2.4: Mô hình RAG trong GlowSkin](images/hinh-2.4-rag-glowskin.jpg)

*Hình 2.4: Mô hình RAG trong GlowSkin*

#### A. Định nghĩa RAG

**Retrieval-Augmented Generation (RAG)** là kỹ thuật kết hợp **truy xuất thông tin (Retrieval)** với **sinh ngôn ngữ (Generation)** của mô hình ngôn ngữ lớn (LLM). Thay vì để LLM trả lời chỉ dựa trên kiến thức đã được huấn luyện sẵn (parametric knowledge), RAG bổ sung thêm **ngữ cảnh ngoại vi (non-parametric knowledge)** lấy từ kho dữ liệu riêng của hệ thống ngay tại thời điểm suy luận.

Công thức tư duy của RAG có thể diễn đạt ngắn gọn:

> **Câu trả lời / nội dung marketing = LLM( câu hỏi hoặc yêu cầu + ngữ cảnh được truy xuất từ dữ liệu nội bộ )**

Trong GlowSkin, “dữ liệu nội bộ” chính là mô tả sản phẩm, thành phần, công dụng, loại da, cách dùng và đánh giá khách hàng đã được cắt thành các đoạn (`product_chunks`) và lập chỉ mục vector.

RAG được đề xuất nổi bật trong nghiên cứu *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (Lewis et al., 2020), hướng tới các bài toán **knowledge-intensive**: câu trả lời cần bám dữ liệu/sự thật cụ thể hơn là chỉ sáng tạo văn phong.

#### B. Các khái niệm và định nghĩa liên quan

Để hiểu đúng RAG trong dự án, cần nắm các thuật ngữ sau:

| Thuật ngữ | Định nghĩa | Vai trò trong GlowSkin |
|---|---|---|
| **LLM (Large Language Model)** | Mô hình ngôn ngữ lớn, học từ khối dữ liệu văn bản khổng lồ, có khả năng hiểu và sinh ngôn ngữ tự nhiên | Google Gemini sinh phân tích SP, caption, kế hoạch marketing |
| **Parametric knowledge** | Kiến thức “nằm trong trọng số” mô hình sau huấn luyện | Kiến thức chung về skincare/marketing; **không** biết giá/thành phần cụ thể của GlowSkin |
| **Non-parametric knowledge** | Kiến thức nằm ngoài mô hình, lưu ở kho dữ liệu/chỉ mục, được nạp động lúc suy luận | Catalog + review trong PostgreSQL/`product_chunks` |
| **Hallucination (ảo giác)** | LLM sinh nội dung nghe hợp lý nhưng sai hoặc bịa so với thực tế | Rủi ro bịa hoạt chất, công dụng; RAG nhằm giảm hiện tượng này |
| **Grounding** | Neo câu trả lời vào bằng chứng/ngữ cảnh đã cung cấp | Prompt yêu cầu ưu tiên Context RAG |
| **Knowledge base / Corpus** | Kho tài liệu dùng để truy xuất | Tập chunk sản phẩm đã index |
| **Chunk (đoạn văn bản)** | Đơn vị nhỏ của tài liệu sau khi phân đoạn | `overview`, `ingredients`, `review`… |
| **Chunking** | Quá trình cắt/gắn nhãn dữ liệu thành chunk | Hàm `buildChunks(product)` |
| **Embedding (vector nhúng)** | Biểu diễn số học nhiều chiều của văn bản, phản ánh ngữ nghĩa | Vector 768 chiều (Gemini Embedding hoặc fallback local) |
| **Embedding model** | Mô hình chuyên biến văn bản → vector | `gemini-embedding-001` (cấu hình được) |
| **Vector space** | Không gian số trong đó các văn bản “gần nghĩa” nằm gần nhau | Không gian 768 chiều |
| **Semantic search** | Tìm kiếm theo nghĩa, không bắt buộc trùng từ khóa | Truy vấn “cấp ẩm da khô” khớp chunk “dưỡng ẩm / barrier” |
| **Lexical / keyword search** | Tìm theo khớp từ vựng | Không phải cơ chế chính của GlowSkin RAG |
| **Similarity metric** | Độ đo mức độ giống nhau giữa hai vector | **Cosine similarity** |
| **Top-k retrieval** | Lấy *k* đoạn có điểm tương đồng cao nhất | Mặc định `topK = 5` |
| **ANN (Approximate Nearest Neighbor)** | Tìm gần đúng hàng xóm gần nhất trên không gian vector, đánh đổi chút độ chính xác để tăng tốc | Chỉ mục **HNSW** của pgvector |
| **HNSW** | Hierarchical Navigable Small World — cấu trúc đồ thị phân tầng cho ANN | `product_chunks_embedding_vec_hnsw_idx` |
| **Vector database / vector index** | Hệ lưu trữ và truy vấn vector hiệu quả | GlowSkin dùng **pgvector trong PostgreSQL** (không tách FAISS riêng) |
| **Dual-write** | Ghi cùng một embedding ra hai dạng lưu trữ | JSON `embedding` + cột `embedding_vec` |
| **Context / prompt context** | Đoạn văn được ghép vào prompt để LLM “đọc trước khi trả lời” | `formatContext(chunks)` |
| **Context window** | Giới hạn độ dài ngữ cảnh mà LLM nhận được trong một lần gọi | Vì vậy chỉ lấy top-k, không nhồi cả catalog |
| **Indexing (offline)** | Giai đoạn lập chỉ mục trước khi hỏi đáp | `reindexProduct` / `reindexAll` |
| **Query-time (online)** | Giai đoạn khi có yêu cầu thực tế từ admin/chatbot | `retrieveContext` → LLM |
| **Reindex** | Xây lại chunk + embedding khi dữ liệu nguồn đổi | API/admin đồng bộ lại chỉ mục |
| **Retriever** | Thành phần chịu trách nhiệm tìm chunk liên quan | `retrieveByPgvector` hoặc fallback JSON cosine |
| **Generator** | Thành phần sinh câu trả lời/nội dung | Gemini (`generateContent`) |
| **RAG pipeline** | Chuỗi bước từ dữ liệu thô → index → retrieve → generate | Luồng AI Marketing + chatbot GlowSkin |

#### C. Vì sao cần RAG thay vì chỉ gọi LLM hoặc fine-tuning?

Có nhiều cách đưa kiến thức doanh nghiệp vào AI:

1. **Prompt thuần (không retrieval):** nhét thủ công vài dòng mô tả vào prompt — nhanh nhưng không scale, dễ thiếu review/thành phần mới;  
2. **Fine-tuning / tiếp tục huấn luyện mô hình:** đắt, chậm, khó cập nhật khi giá–mô tả–review đổi hàng ngày;  
3. **RAG:** giữ nguyên LLM tổng quát, cập nhật tri thức bằng cách **cập nhật kho chunk/embedding** — phù hợp SME và đồ án có catalog thay đổi.

GlowSkin chọn RAG vì:

- Dữ liệu sản phẩm/review thay đổi thường xuyên → chỉ cần **reindex**, không fine-tune lại Gemini;  
- Cần **minh bạch nguồn** (chunk nào được lấy, điểm similarity bao nhiêu) để demo so sánh có/không RAG;  
- Giảm hallucination trong ngành skincare, nơi thông tin thành phần/công dụng nhạy cảm về uy tín.

#### D. Nguyên lý hoạt động: hai pha Offline và online

Về mặt kiến trúc, RAG tách thành hai pha rõ ràng:

**1) Pha lập chỉ mục (Indexing / Offline)**  
Xảy ra khi sản phẩm được tạo/cập nhật hoặc admin bấm đồng bộ RAG:

1. Đọc dữ liệu nguồn từ PostgreSQL (product + brand + category + reviews);  
2. **Chunking:** tách thành các đoạn có `chunkType` và `content`;  
3. **Embedding:** mỗi chunk → vector 768 chiều;  
4. **Lưu trữ:** ghi vào `product_chunks` (nội dung + embedding JSON + `embedding_vec` nếu pgvector sẵn sàng);  
5. Đảm bảo chỉ mục HNSW phục vụ truy vấn nhanh.

**2) Pha truy vấn – sinh nội dung (Query-time / Online)**  
Xảy ra khi admin phân tích sản phẩm / sinh content / lập kế hoạch, hoặc chatbot trả lời:

1. Nhận **query** (câu hỏi hoặc mô tả nhiệm vụ + ngữ cảnh sản phẩm);  
2. Embed query thành vector cùng không gian 768 chiều;  
3. **Retrieval top-k** chunk gần nghĩa nhất (ưu tiên pgvector; fallback cosine trên JSON);  
4. **Context construction:** format các chunk thành khối văn bản có đánh số, loại chunk và score;  
5. **Generation:** đưa instruction + context + yêu cầu đầu ra (JSON) vào Gemini;  
6. Parse/validate kết quả, lưu lịch sử (`AiResult` / nội dung marketing) để admin chỉnh sửa.

Hai pha này giải thích vì sao hệ thống vừa “học” được catalog (qua index) vừa trả lời kịp thời (qua retrieve + generate), mà không cần train lại mô hình.

#### E. Độ đo cosine similarity (nền tảng xếp hạng retrieval)

GlowSkin dùng **cosine similarity** để đo mức độ giống nhau về hướng giữa vector truy vấn \(\mathbf{q}\) và vector chunk \(\mathbf{d}\):

\[
\mathrm{cos}(\mathbf{q},\mathbf{d}) = \frac{\mathbf{q}\cdot\mathbf{d}}{\|\mathbf{q}\|\,\|\mathbf{d}\|}
\]

- Giá trị gần **1**: hai văn bản gần nghĩa;  
- Giá trị gần **0**: ít liên quan;  
- Giá trị âm: hướng trái ngược (ít gặp với embedding đã chuẩn hóa tốt).

Trong triển khai:

- Fallback JSON: hàm `cosineSimilarity(a, b)` tính trực tiếp trên Node.js;  
- pgvector: dùng toán tử khoảng cách cosine `<=>`, rồi đổi sang điểm tương đồng:  
  `score = 1 - (embedding_vec <=> query_vector)`.

Chunk được sắp xếp giảm dần theo `score`, sau đó lấy **top-k** (mặc định 5) để đưa vào prompt. Việc giới hạn *k* giúp:

- Không vượt quá khả năng chú ý/context window một cách lãng phí;  
- Giảm nhiễu từ các đoạn ít liên quan;  
- Giữ chi phí token và độ trễ gọi LLM ở mức chấp nhận được cho demo.

#### F. Tìm kiếm ngữ nghĩa so với tìm kiếm từ khóa

| Tiêu chí | Keyword search | Semantic search (RAG GlowSkin) |
|---|---|---|
| Cơ chế | Khớp chuỗi/từ | So vector ngữ nghĩa |
| “da khô” vs “thiếu ẩm” | Có thể miss | Có thể vẫn khớp |
| Phụ thuộc từ vựng người dùng | Cao | Thấp hơn |
| Cần mô hình embedding | Không | Có |
| Ứng dụng trong đồ án | Lọc catalog truyền thống vẫn tồn tại song song | Trục chính của AI Marketing & chatbot tư vấn |

Ví dụ thực tế: admin yêu cầu phân tích góc “cấp ẩm cho da nhạy cảm”. Retriever có thể lấy chunk `ingredients` (hyaluronic / ceramide…), chunk `skin_type`, và review khách nói về “da dịu hơn” — dù query không chứa nguyên văn các cụm đó.

#### G. Quy trình RAG end-to-end trong GlowSkin (chi tiết triển khai)

**Bước 1 — Chuẩn bị corpus sản phẩm**  
Nguồn dữ liệu: bảng sản phẩm và quan hệ (`brand`, `category`, `reviews` chưa ẩn). Chỉ sản phẩm `isDeleted = false` (và khi reindex all thì ưu tiên `isActive = true`) mới được đưa vào kho tri thức.

**Bước 2 — Phân đoạn có cấu trúc (`buildChunks`)**  
Không cắt ngẫu nhiên theo số ký tự thuần túy, mà cắt theo **trường nghiệp vụ skincare**:

- `overview`: tên, thương hiệu, danh mục, giá;  
- `description`, `ingredients`, `uses`, `skin_type`, `how_to_use`;  
- `review`: tối đa khoảng 30 review hiển thị, mỗi review một chunk kèm điểm sao.

Cách gắn `chunkType` giúp sau này vừa retrieval tốt hơn, vừa dễ giải thích kết quả cho hội đồng (vì sao AI nêu đúng thành phần/review).

**Bước 3 — Sinh embedding**  
Mỗi `content` đi qua `embedText`:

- Có `GEMINI_API_KEY`: gọi Gemini Embedding, `outputDimensionality = 768`, `taskType = RETRIEVAL_DOCUMENT`;  
- Không có key / lỗi API / `AI_MOCK`: dùng `localEmbed` (hash-token đã chuẩn hóa L2) để **luồng RAG vẫn chạy được khi demo**, dù chất lượng ngữ nghĩa thấp hơn mô hình thật.

**Bước 4 — Lưu trữ dual-write**  
Với mỗi chunk:

1. Xóa chunk cũ của sản phẩm (khi reindex) để tránh dữ liệu stale;  
2. `prisma.productChunk.create` lưu `chunkType`, `content`, `embedding` (JSON);  
3. Nếu pgvector ready → `writeEmbeddingVec` ghi `embedding_vec`;  
4. Chỉ mục HNSW hỗ trợ ANN theo cosine.

**Bước 5 — Truy xuất lúc suy luận (`retrieveContext`)**  

1. Embed `query`;  
2. Thử `retrieveByPgvector` (lọc theo `productId` nếu đang làm việc trên một sản phẩm cụ thể);  
3. Nếu chưa có kết quả → fallback `retrieveJsonCosine` trên tối đa ~500 chunk;  
4. Nếu vẫn trống và có `productId` → tự `reindexProduct` rồi retrieve lại (cơ chế “tự chữa” khi chưa index).

**Bước 6 — Xây dựng ngữ cảnh (`formatContext`)**  
Các chunk top-k được ghép thành dạng:

```text
[1] (ingredients, score=0.83)
Thành phần: ...

[2] (review, score=0.79)
Đánh giá 5/5: ...
```

Cấu trúc này giúp LLM (và người chấm đồ án) thấy rõ **bằng chứng** được dùng.

**Bước 7 — Sinh nội dung có ràng buộc**  
Prompt của phân tích sản phẩm / sinh content / kế hoạch marketing:

- Nhận instruction nhiệm vụ (SWOT, USP, caption Facebook/TikTok, SMART plan…);  
- Nhận Context RAG (hoặc chủ động để trống trong chế độ so sánh No-RAG);  
- Yêu cầu đầu ra JSON để frontend hiển thị và lưu lịch sử;  
- Nhấn mạnh ưu tiên thông tin trong context, hạn chế suy diễn ngoài dữ liệu.

**Bước 8 — Hậu xử lý và minh bạch**  
Hệ thống parse JSON, đánh dấu `usedRag`, nguồn model (`gemini` / `mock`), cho phép admin so sánh hai nhánh có/không RAG — đây vừa là tính năng sản phẩm, vừa là minh chứng học thuật của đồ án.

#### H. Ràng buộc, giới hạn và điểm mạnh của thiết kế RAG GlowSkin

**Điểm mạnh phù hợp đồ án:**

- Một PostgreSQL vừa quan hệ vừa vector → vận hành gọn;  
- Dual-write + fallback → demo ít bị gãy hạ tầng;  
- Chunk theo nghiệp vụ skincare → dễ giải thích và giảm hallucination thành phần;  
- Có reindex và tự index khi thiếu dữ liệu;  
- Có chế độ so sánh RAG để chứng minh hiệu quả.

**Giới hạn cần thừa nhận:**

- Chất lượng phụ thuộc dữ liệu seed/review (rác vào thì rác ra);  
- Embedding local chỉ là phương án dự phòng, không thay mô hình ngữ nghĩa thật;  
- Top-k cố định chưa tối ưu động theo độ dài câu hỏi;  
- Chưa có pipeline đánh giá định lượng tự động (precision@k, faithfulness) ở mức nghiên cứu sâu — đây là hướng phát triển.

**Tóm lại:** RAG trong GlowSkin không chỉ là “gọi thêm API tìm kiếm”, mà là một **đường ống tri thức hoàn chỉnh**: định nghĩa rõ corpus → chunk hóa có cấu trúc → nhúng vector → chỉ mục → truy xuất top-k theo cosine → dựng context → sinh nội dung có kiểm soát. Nhờ đó, AI Marketing vừa sáng tạo về mặt diễn đạt, vừa bám sát sự thật sản phẩm trên website.


### 2.2.4. Phân đoạn dữ liệu (chunking) phục vụ marketing skincare

Chất lượng RAG phụ thuộc mạnh vào cách cắt và gắn nhãn dữ liệu. GlowSkin không nhồi cả trang sản phẩm thành một khối duy nhất, mà tách theo loại thông tin:

**Bảng 2.2 – Các loại chunk văn bản sản phẩm trong RAG**

| `chunkType` | Nội dung điển hình | Giá trị với AI Marketing |
|---|---|---|
| `overview` | Tên, thương hiệu, danh mục, giá | Định vị sản phẩm nhanh |
| `description` | Mô tả chi tiết | Sinh caption / góc kể chuyện |
| `ingredients` | Thành phần | Phân tích USP, giảm bịa hoạt chất |
| `uses` | Công dụng | Khớp pain-point khách hàng |
| `skin_type` | Loại da phù hợp | Nhắm đúng persona |
| `how_to_use` | Cách dùng | Nội dung hướng dẫn / TikTok tip |
| `review` | Đánh giá sao + nội dung | Bằng chứng xã hội trong content |

![Hình 2.5: Phân tách dữ liệu catalog thành các loại chunk phục vụ RAG](images/hinh-2.5-chunking.jpg)

*Hình 2.5: Phân tách dữ liệu catalog thành các loại chunk phục vụ RAG*

Khi sản phẩm thay đổi (mô tả, thành phần, review mới), hệ thống hỗ trợ **reindex** từng sản phẩm hoặc toàn bộ catalog để làm mới chunk và embedding.

### 2.2.5. Vector embedding và tìm kiếm ngữ nghĩa

Để truy xuất theo nghĩa (không chỉ khớp từ khóa), văn bản được biến thành vector số nhiều chiều. GlowSkin chuẩn hóa embedding về **768 chiều**:

- **Ưu tiên:** gọi Gemini Embedding API (`taskType: RETRIEVAL_DOCUMENT`, `outputDimensionality: 768`);  
- **Dự phòng:** khi thiếu API key hoặc bật `AI_MOCK`, dùng embedding cục bộ dạng hash-token đã chuẩn hóa (đủ để demo luồng RAG, độ ngữ nghĩa thấp hơn mô hình thật).

Sau khi có vector truy vấn và vector chunk, hệ thống xếp hạng theo **cosine similarity**. Nhờ đó, câu hỏi như “serum cấp ẩm cho da khô” vẫn có thể khớp chunk nói về “dưỡng ẩm”, “skin barrier”, “da thiếu nước” dù không trùng từ khóa tuyệt đối.

### 2.2.6. Lưu trữ và truy xuất với PostgreSQL + pgvector

Thay vì triển khai vector database tách biệt (ví dụ FAISS độc lập), GlowSkin dùng extension **pgvector** ngay trên PostgreSQL đang chứa dữ liệu nghiệp vụ.

Cơ chế triển khai:

- Bảng `product_chunks` lưu nội dung chunk, metadata (`chunkType`, `productId`) và embedding;  
- **Dual-write:** embedding được ghi vào trường JSON (fallback) và cột `embedding_vec vector(768)` khi pgvector sẵn sàng;  
- Tạo chỉ mục **HNSW** với `vector_cosine_ops` để tăng tốc tìm kiếm gần đúng theo cosine;  
- Khi truy vấn: ưu tiên `retrieveByPgvector`; nếu extension/cột chưa sẵn sàng hoặc chưa có vector, **fallback** sang quét JSON + tính cosine trên ứng dụng.

![Hình 2.6: Dual-write embedding JSON + pgvector](images/hinh-2.6-dual-write.jpg)

*Hình 2.6: Dual-write embedding JSON + cột embedding_vec (pgvector)*

**Bảng 2.4 – So sánh truy xuất bằng pgvector và fallback JSON cosine**

| Tiêu chí | pgvector + HNSW | JSON cosine (fallback) |
|---|---|---|
| Nơi tính khoảng cách | Trong PostgreSQL | Trong Node.js |
| Hiệu năng khi số chunk lớn | Tốt hơn nhờ chỉ mục | Giảm dần khi phải nạp nhiều dòng |
| Phụ thuộc hạ tầng | Cần image Postgres có extension `vector` | Chạy được ngay trên Postgres thường |
| Vai trò trong đồ án | Chế độ chính khi Docker pgvector sẵn sàng | Đảm bảo demo/không gãy luồng |

Cách “một DB cho cả quan hệ lẫn vector” giúp đơn giản hóa vận hành: backup, migration và quan hệ `Product ↔ ProductChunk` nằm cùng chỗ.

### 2.2.7. Xây dựng ngữ cảnh (context construction) và sinh nội dung

Các chunk top-k được định dạng thành context có đánh số, kèm loại chunk và điểm tương đồng, ví dụ:

```text
[1] (ingredients, score=0.83)
Thành phần: ...
[2] (review, score=0.79)
Đánh giá 5/5: ...
```

Prompt yêu cầu LLM **ưu tiên thông tin trong context**, hạn chế suy diễn ngoài dữ liệu. Với các tác vụ marketing, đầu ra được ép về JSON (Gemini `responseMimeType: application/json` hoặc trích xuất khối JSON từ văn bản) để frontend hiển thị biểu đồ ngân sách, lịch đăng và form chỉnh sửa.

Trong chế độ so sánh có/không RAG, cùng một sản phẩm được phân tích hai lần: một lần có context đầy đủ, một lần chỉ metadata ngắn. Điều này minh họa rõ lợi ích RAG: kết quả có RAG cụ thể hơn về thành phần/review; kết quả không RAG dễ generic và phải thừa nhận thiếu dữ liệu.

### 2.2.8. Độ tin cậy vận hành: timeout, đổi model và mock fallback

Gọi LLM qua API đám mây có rủi ro quota, quá tải (503) hoặc model ngừng hỗ trợ. GlowSkin xử lý thực dụng:

- Timeout request để tránh treo API;  
- Thử lần lượt danh sách model dự phòng khi model chính lỗi;  
- Nếu không gọi được Gemini, chuyển **mock** có cấu trúc tương thích UI, kèm cờ `source: 'mock'` / `fallback` để admin nhận biết;  
- Chatbot kết hợp RAG với bộ lọc intent và quy tắc an toàn (không tiết lộ thông tin nội bộ nhạy cảm).

Nhờ đó, luồng demo đồ án vẫn trình bày được ngay cả khi môi trường thiếu khóa API.

### 2.2.9. Lợi ích của RAG đối với SME ngành làm đẹp

Với doanh nghiệp vừa và nhỏ:

- Giảm phụ thuộc hoàn toàn vào nhân sự content chuyên sâu cho mọi sản phẩm;  
- Tăng tốc tạo nhiều biến thể nội dung để thử trên Facebook/TikTok;  
- Giữ nhất quán thông điệp với catalog và review thật;  
- Tạo kế hoạch marketing có cấu trúc (mục tiêu, ngân sách, lịch, KPI) thay vì làm cảm tính từng đợt.

RAG không thay thế hoàn toàn marketer, nhưng đóng vai trò **trợ lý** giúp SME khai thác dữ liệu đã có trên website.

---

## 2.3. Chiến lược quản lý và lưu trữ dữ liệu

### 2.3.1. PostgreSQL làm hệ quản trị dữ liệu trung tâm

**PostgreSQL** được chọn vì:

- Đảm bảo tính ACID cho nghiệp vụ đơn hàng, kho, thanh toán;  
- Hỗ trợ quan hệ phức tạp (user–địa chỉ–đơn–chi tiết đơn–lịch sử trạng thái);  
- Hệ sinh thái mở rộng tốt, đặc biệt **pgvector** cho AI;  
- Phù hợp triển khai bằng Docker trong môi trường đồ án.

Toàn bộ dữ liệu cốt lõi — người dùng, catalog, giỏ hàng, đơn hàng, kho, voucher, banner, hội thoại chat, chiến dịch AI — đều nằm trên PostgreSQL, tránh phân tán trạng thái giữa nhiều loại CSDL không cần thiết ở giai đoạn hiện tại.

### 2.3.2. Lưu trữ tệp và tài nguyên giao diện

Ảnh sản phẩm, banner và tài nguyên tĩnh được phục vụ qua cấu hình lưu trữ của hệ thống (thư mục/upload theo triển khai). Phần metadata (URL ảnh, thứ tự, trạng thái hiển thị) vẫn gắn với bản ghi quan hệ để admin CRUD trên dashboard. Cách này đủ dùng cho đồ án; hướng nâng cấp có thể chuyển object storage chuyên dụng khi lên production quy mô lớn hơn.

---

## 2.4. Kiến trúc Frontend: React, Vite và Ant Design

### 2.4.1. React và Vite

Phía giao diện dùng **React** theo mô hình **SPA (Single Page Application)**, tách hai khu vực chính:

- **Client (storefront):** trang chủ, danh mục, thương hiệu, chi tiết sản phẩm, giỏ hàng, checkout, đơn hàng, chatbot, chat CSKH;  
- **Admin:** dashboard, quản lý catalog/đơn/kho/báo cáo và module **AI Marketing**.

**Vite** đóng vai trò công cụ build/dev hiện đại: khởi động nhanh, Hot Module Replacement (HMR), hỗ trợ ES Modules. Điều này rút ngắn vòng lặp chỉnh UI — quan trọng khi demo nhiều màn hình thương mại và AI.

### 2.4.2. Ant Design, TanStack Query và Zustand

- **Ant Design:** cung cấp hệ component sẵn (form, bảng, layout, modal…) giúp xây admin nhanh, nhất quán;  
- **TanStack Query:** quản lý trạng thái dữ liệu server (cache, refetch, trạng thái loading/error) khi gọi REST API;  
- **Zustand:** lưu trạng thái client nhẹ như xác thực phiên và giỏ hàng (kể cả guest cart trước khi đăng nhập).

Sự phân tách này tránh nhồi mọi thứ vào một global store duy nhất: dữ liệu “từ server” đi theo Query; dữ liệu “tương tác tức thì” đi theo Zustand.

### 2.4.3. Trải nghiệm giao diện và nhận diện GlowSkin

Giao diện hướng tới trải nghiệm mua sắm mỹ phẩm hiện đại: tìm kiếm (kể cả không dấu), lọc thương hiệu/giá, hero mang nhận diện thương hiệu, luồng checkout rõ ràng. Phía admin ưu tiên thao tác nhanh trên bảng biểu và form AI (chọn sản phẩm → sinh kết quả → chỉnh sửa → lưu lịch sử). Thiết kế responsive để demo được trên desktop và màn hình hẹp hơn.

---

## 2.5. Giao tiếp realtime với Socket.io

### 2.5.1. Nhu cầu realtime trong chăm sóc khách hàng

Chat hỗ trợ khách hàng đòi hỏi độ trễ thấp: khách gửi câu hỏi, admin thấy và trả lời gần như tức thì. Thuần REST (polling) gây lãng phí request và trải nghiệm chậm. GlowSkin dùng **Socket.io** trên cùng HTTP server của backend.

### 2.5.2. Cơ chế hoạt động trong hệ thống

Luồng chính:

1. Client kết nối Socket.io tới server;  
2. Middleware socket xác thực người dùng (gắn với phiên đăng nhập);  
3. Sự kiện `chat:join` cho phép tham gia phòng theo hội thoại (`conv:<id>`) hoặc inbox admin;  
4. Sự kiện `chat:send` lưu tin nhắn và phát `chat:message` tới các thành viên trong phòng;  
5. Admin nhận thêm tín hiệu cập nhật danh sách hội thoại.

![Hình 2.7: Luồng Socket.io chat CSKH](images/hinh-2.7-socketio.jpg)

*Hình 2.7: Luồng Socket.io chat CSKH*

Socket.io hỗ trợ nâng cấp từ long-polling lên WebSocket khi trình duyệt/môi trường cho phép, giúp tương thích tốt hơn so với dùng WebSocket thuần. REST vẫn tồn tại song song để tải lịch sử hội thoại hoặc dự phòng khi kết nối realtime gián đoạn.

Một quy tắc vận hành: tài khoản admin bị hạn chế dùng widget chat khách trên storefront để tránh tự tạo hội thoại nhiễu trong dữ liệu demo.

---

## 2.6. Thanh toán COD và chuyển khoản VietQR

### 2.6.1. Thanh toán khi nhận hàng (COD)

**COD (Cash On Delivery)** phù hợp thói quen mua sắm của nhiều khách hàng Việt Nam và giảm ma sát lần mua đầu. Luồng trạng thái khái quát:

- Tạo đơn: trạng thái đơn `pending`, thanh toán `unpaid`;  
- Admin xác nhận → có thể chuyển `shipping`;  
- Giao thành công → `completed` (thu tiền khi nhận hàng).

COD đơn giản về kỹ thuật nhưng đòi hỏi quy trình kho/đơn rõ ràng phía admin.

### 2.6.2. Chuyển khoản qua VietQR

Với đơn chuyển khoản, hệ thống sinh ảnh **VietQR** động theo số tiền và nội dung chứa chiếu là mã đơn (`DH…`), dựa trên cấu hình ngân hàng của cửa hàng. Khách quét QR bằng ứng dụng ngân hàng, giảm sai số nhập tay số tài khoản.

Luồng thanh toán:

1. Checkout chọn chuyển khoản → `paymentStatus = awaiting_payment`, hiển thị QR;  
2. Khách chuyển khoản và (nếu có) báo đã thanh toán;  
3. Admin xác nhận thủ công, hoặc webhook đối soát (SePay/Casso) nếu cấu hình;  
4. Khi `paid`, đơn `pending` được tự chuyển `confirmed` để tiếp tục giao hàng;  
5. Có cơ chế tự hủy/hết hạn với đơn chuyển khoản quá hạn nhằm tránh treo tồn ảo.

![Hình 2.8: Luồng thanh toán COD và chuyển khoản VietQR](images/hinh-2.8-payment.jpg)

*Hình 2.8: Luồng thanh toán COD và chuyển khoản VietQR*

So với cổng thanh toán quốc tế phức tạp, **COD + VietQR** giúp SME triển khai nhanh, chi phí thấp, vẫn minh họa được luồng tiền và trạng thái đơn end-to-end trong đồ án.

### 2.6.3. Thông báo email hỗ trợ vận hành

Song song thanh toán, hệ thống có thể gửi email thông báo tạo đơn / đổi trạng thái (nếu cấu hình SMTP). Email không phải kênh realtime như chat, nhưng giúp khách theo dõi đơn và tăng tính chuyên nghiệp của quy trình bán hàng.

---

## 2.7. Kết luận chương

Chương 2 đã làm rõ nền tảng công nghệ của GlowSkin theo hướng **thực dụng và thống nhất**:

- Backend Node.js/Express/Prisma với JWT, Zod và phân quyền theo vai trò;  
- PostgreSQL vừa cho nghiệp vụ TMĐT vừa cho RAG nhờ pgvector và dual-write embedding;  
- Module AI Marketing gọi Gemini, có mock fallback, nhấn mạnh RAG để giảm ảo giác và neo nội dung vào catalog/review thật;  
- Frontend React/Vite/Ant Design phục vụ storefront và admin;  
- Socket.io cho chat CSKH; COD và VietQR cho thanh toán phù hợp thị trường Việt Nam.

Những cơ sở này là tiền đề để Chương 3 phân tích yêu cầu, đặc tả use case và thiết kế hệ thống chi tiết.

---


# CHƯƠNG 3: PHÂN TÍCH YÊU CẦU VÀ THIẾT KẾ HỆ THỐNG

Chương 3 trình bày quá trình phân tích yêu cầu và thiết kế hệ thống GlowSkin, bao gồm khảo sát nghiệp vụ thương mại điện tử mỹ phẩm, đặc tả yêu cầu chức năng (đặc biệt module AI Marketing) và thiết kế tổng thể qua use case, sequence và mô hình dữ liệu. Đây là cầu nối giữa cơ sở công nghệ ở Chương 2 và phần cài đặt – triển khai ở Chương 4.

---

## 3.1. Phân tích bài toán

Từ thực trạng marketing thủ công của SME ngành skincare và định hướng xây dựng nền tảng TMĐT thực nghiệm GlowSkin, bài toán cần đáp ứng đồng thời hai lớp liên kết:

**Lớp 1 – Vận hành thương mại điện tử**

- Quản lý catalog (danh mục, thương hiệu, sản phẩm, ảnh, tồn);  
- Hỗ trợ khách duyệt/tìm kiếm, giỏ hàng, đặt hàng, thanh toán COD hoặc chuyển khoản VietQR;  
- Quản lý đơn hàng theo máy trạng thái, kho nhập–xuất–điều chỉnh, báo cáo và khuyến mãi (voucher/banner);  
- Chăm sóc khách hàng qua chatbot tư vấn và chat realtime với admin.

**Lớp 2 – Hỗ trợ marketing bằng AI trên dữ liệu lớp 1**

- Kế hoạch marketing phải dễ xây dựng, phù hợp admin không chuyên sâu content;  
- Nội dung và phân tích phải **bám dữ liệu thật** của sản phẩm/review trên website (RAG), hạn chế ảo giác;  
- Kế hoạch cần có cấu trúc (mục tiêu SMART, ngân sách, lịch, KPI), không mang tính ngẫu hứng;  
- Admin có thể xem, chỉnh sửa, lưu lịch sử kết quả AI và chủ động quyết định triển khai (sao chép content thủ công lên MXH) — **không** bắt buộc tự động đăng bài Ads như một số hệ thống khác.

Hai lớp gắn kết: không có catalog/review/đơn hàng vận hành được thì AI thiếu ngữ cảnh; không có AI thì doanh nghiệp vẫn khó duy trì marketing có hệ thống trên nhiều kênh.

---

## 3.2. Các tác nhân (Actors) và chức năng tổng quát

### 3.2.1. Xác định các tác nhân

**Bảng 3.1 – Actors trong hệ thống GlowSkin**

| Actor | Loại | Mô tả / nhu cầu nghiệp vụ |
|---|---|---|
| Khách vãng lai (Guest) | Người dùng | Xem SP, tìm kiếm/lọc, thêm giỏ tạm (localStorage); chưa đặt hàng |
| Khách hàng (Customer) | Người dùng | Đăng ký/đăng nhập, đặt hàng, theo dõi đơn, đánh giá, chatbot, chat CSKH, sổ địa chỉ |
| Quản trị viên (Admin) | Người dùng | Vận hành toàn bộ storefront phía sau: catalog, đơn, kho, báo cáo, voucher/banner, AI Marketing, inbox chat |
| Hệ thống AI (LLM + Embedding + RAG) | Hệ thống | Truy xuất chunk, sinh phân tích/content/kế hoạch; có thể fallback mock khi thiếu API |
| Hệ thống / Cron | Hệ thống | Job nền (ví dụ tự hủy đơn chuyển khoản quá hạn) |
| Khách hàng mục tiêu | Gián tiếp | Không thao tác module AI, nhưng chân dung của họ định hướng thông điệp/kế hoạch do AI đề xuất |

**A. Khách hàng / Guest**  
Là đối tượng mua sắm trên storefront. Nhu cầu: tìm đúng sản phẩm skincare, đặt hàng thuận tiện, theo dõi đơn, được tư vấn nhanh (chatbot/CSKH).

**B. Quản trị viên (vai trò “chủ doanh nghiệp / phụ trách marketing” trong đồ án)**  
Trong SME, admin thường kiêm cả vận hành và marketing. Nhu cầu: quản lý hàng–đơn–kho; xây dựng kế hoạch/nội dung marketing nhanh dựa trên dữ liệu SP; giảm phụ thuộc cảm tính.

**C. Hệ thống AI Marketing**  
Không phải người dùng đăng nhập, mà là thành phần trí tuệ: nhận yêu cầu từ admin, retrieve ngữ cảnh từ `product_chunks`, gọi Gemini (hoặc mock), trả JSON có cấu trúc để dashboard hiển thị và lưu `AiResult` / `MarketingContent` / `MarketingCampaign`.

### 3.2.2. Chức năng tổng quát

Dựa trên vai trò actors, chức năng được nhóm theo nghiệp vụ (không chỉ theo thư mục code):

**A. Thu thập và chuẩn hóa dữ liệu phục vụ bán hàng & marketing**  
Catalog sản phẩm (mô tả, thành phần, công dụng, loại da, cách dùng), review, giá/tồn; chuẩn hóa thành chunk RAG khi reindex.

**B. Vận hành mua sắm end-to-end**  
Giỏ hàng, checkout, COD/VietQR, trạng thái đơn, kho, voucher.

**C. Phân tích sản phẩm bằng AI**  
SWOT/điểm mạnh–yếu, USP, chân dung khách hàng dựa trên metadata + RAG.

**D. Đề xuất kế hoạch marketing bằng AI**  
Mục tiêu, ngân sách, kênh, lịch nội dung, KPI; lưu chiến dịch.

**E. Sinh nội dung đa kênh**  
Facebook/TikTok (nhiều phiên bản caption/hook/CTA/hashtag); admin chỉnh sửa và lưu nháp/duyệt.

**F. Điều chỉnh, lịch sử và tài sản kèm chiến dịch**  
Xem history AI; so sánh có/không RAG; gợi ý & áp dụng voucher/banner; reindex khi dữ liệu đổi.

**G. Chăm sóc khách hàng**  
Chatbot (catalog + RAG + intent) và chat realtime Socket.io.

**H. Giám sát vận hành**  
Dashboard và báo cáo (doanh thu, SP, danh mục, thanh toán, tồn; xuất Excel).

---

## 3.3. Đặc tả yêu cầu chức năng

Phần này mô tả các kịch bản nghiệp vụ tiêu biểu. Với chức năng CRUD phổ biến, dùng mô tả tổng quát; với AI Marketing (trọng tâm đề tài), dùng bảng kịch bản đầy đủ theo mẫu: Actor, tiền điều kiện, đảm bảo tối thiểu/thành công, luồng chính, ngoại lệ.

### 3.3.1. Kịch bản tổng quát – Quản lý người dùng và phân quyền

Hệ thống cho phép khách đăng ký (có xác minh email), đăng nhập JWT, đăng nhập Google (nếu cấu hình), quên/đặt lại mật khẩu, cập nhật hồ sơ và sổ địa chỉ. Admin xem danh sách khách, khóa/mở tài khoản (`isActive`). Middleware `authenticate` / `requireRole` đảm bảo customer không gọi API admin (403) và admin bị hạn chế tạo đơn trên storefront (403) để tránh nhiễu dữ liệu vận hành.

### 3.3.2. Kịch bản tổng quát – Quản lý danh mục và thương hiệu

Admin CRUD danh mục (cây tối đa 2 cấp) và thương hiệu. Client dùng danh mục/thương hiệu để duyệt và lọc. Brand không còn sản phẩm hiển thị có thể được ẩn khỏi listing công khai theo quy tắc đã triển khai.

### 3.3.3. Kịch bản tổng quát – Quản lý sản phẩm

Admin thêm/sửa sản phẩm (ảnh, giá, tồn, thành phần, công dụng, loại da, cách dùng…), soft-delete/restore, bật/tắt hiển thị. Khách xem danh sách, tìm kiếm (hỗ trợ không dấu), lọc brand/giá, phân trang, xem chi tiết. Dữ liệu sản phẩm + review là đầu vào chính cho RAG.

### 3.3.4. Kịch bản tổng quát – Giỏ hàng, thanh toán và đơn hàng

- Guest thêm giỏ local; khi đăng nhập có thể merge sang `CartItem` server.  
- Checkout bắt buộc đăng nhập; chọn địa chỉ/người nhận, voucher (nếu hợp lệ), phương thức **COD** hoặc **bank_transfer** (VietQR).  
- Tạo đơn `status = pending`; COD thường `paymentStatus = unpaid`; chuyển khoản `awaiting_payment` kèm mã QR theo số tiền và nội dung mã đơn.  
- Khách theo dõi đơn, hủy khi còn `pending` (theo quy tắc), báo đã chuyển khoản.  
- Admin xác nhận thanh toán (`confirm-payment` → `paid`, nếu đang `pending` thì tự `confirmed`), đổi trạng thái theo máy trạng thái cho phép (`pending → confirmed → shipping → completed`, kèm `cancelled`/`returned` theo ràng buộc).  
- Mỗi đổi trạng thái ghi `OrderStatusHistory`; có thể gửi email nếu SMTP cấu hình.

### 3.3.5. Kịch bản tổng quát – Kho và báo cáo

Admin lập phiếu nhập (có duyệt), phiếu xuất, điều chỉnh tồn; mọi biến động phản ánh qua `StockMovement`. Báo cáo tổng hợp doanh thu, sản phẩm, danh mục, thanh toán, tồn kho; hỗ trợ xuất Excel phục vụ đối soát.

### 3.3.6. Kịch bản tổng quát – Chăm sóc khách hàng

- **Chatbot:** khách hỏi ngôn ngữ tự nhiên; hệ thống kết hợp intent (giá, thanh toán, gợi ý SP…) với retrieve RAG trên catalog, trả lời kèm gợi ý sản phẩm khi phù hợp; có lớp lọc tránh lộ thông tin nội bộ nhạy cảm.  
- **Chat CSKH:** Socket.io + REST dự phòng; khách mở hội thoại, admin inbox trả lời realtime.  
- **Đánh giá:** sau đơn `completed`, khách gửi rating/nội dung; admin có thể ẩn review không phù hợp. Review được index vào chunk `review` cho RAG.

### 3.3.7. Kịch bản tổng quát – Dashboard và cấu hình cửa hàng

Dashboard hiển thị chỉ số đơn/doanh thu/cảnh báo tồn. Admin quản lý banner, voucher, settings (thông tin cửa hàng, cấu hình ngân hàng cho VietQR…).

### 3.3.8. Phân tích sản phẩm bằng AI

**Bảng 3.2 – Kịch bản phân tích sản phẩm bằng AI**

| Hạng mục | Nội dung |
|---|---|
| Tên use case | Phân tích sản phẩm bằng AI (RAG) |
| Actor | Admin |
| API / module | `POST /api/admin/ai-marketing/analyze-product` |
| Tiền điều kiện | Đã đăng nhập admin; sản phẩm tồn tại (`isDeleted = false`); khuyến nghị đã reindex RAG |
| Đảm bảo tối thiểu | Nếu Gemini lỗi/thiếu key → trả kết quả **mock** có cấu trúc tương thích UI, kèm cờ `source/fallback` |
| Đảm bảo thành công | Admin nhận JSON: tóm tắt, strengths/weaknesses, USP, chân dung KH, so sánh nhóm…; lưu `AiResult` type `analysis` |
| Kịch bản chính | 1. Admin chọn sản phẩm trên dashboard AI.<br>2. (Tùy chọn) bật/tắt dùng RAG.<br>3. Hệ thống `retrieveContext` top-k chunk theo query phân tích.<br>4. `formatContext` đưa vào prompt.<br>5. Gọi Gemini `generateJson` (hoặc mock).<br>6. Tính điểm groundedness thô (khớp token với dữ liệu SP).<br>7. Lưu `AiResult`, trả về UI để xem/chỉnh. |
| Ngoại lệ | E1. Không tìm thấy SP → 404.<br>E2. RAG trống → có thể tự reindex theo `productId` rồi retrieve lại; hoặc phân tích thiên về metadata. |

### 3.3.9. Sinh nội dung quảng cáo bằng AI

**Bảng 3.3 – Kịch bản sinh nội dung quảng cáo bằng AI**

| Hạng mục | Nội dung |
|---|---|
| Tên use case | Sinh nội dung Facebook/TikTok bằng AI |
| Actor | Admin |
| API | `POST /api/admin/ai-marketing/generate-content` |
| Tiền điều kiện | Có sản phẩm; admin xác định kênh (`facebook` / `tiktok`), giọng văn, đối tượng (nếu có) |
| Đảm bảo tối thiểu | Không sinh được bằng Gemini → mock nhiều phiên bản mẫu; admin vẫn sửa tay |
| Đảm bảo thành công | Nhiều biến thể title/body/CTA/hashtag hoặc hook + kịch bản ngắn; có thể `POST/PUT /contents` lưu `MarketingContent` (`draft`/`approved`) |
| Kịch bản chính | 1. Chọn SP + kênh + tham số phong cách.<br>2. Retrieve RAG liên quan SP.<br>3. LLM sinh nhiều phiên bản nội dung.<br>4. Admin xem trước, chỉnh sửa.<br>5. Lưu nội dung / gắn campaign nếu có.<br>6. Triển khai thủ công lên MXH (ngoài phạm vi tự động Ads). |
| Ngoại lệ | E1. Thiếu productId.<br>E2. Nội dung chưa ưng → sinh lại hoặc sửa thủ công. |

### 3.3.10. Lập kế hoạch marketing bằng AI

**Bảng 3.4 – Kịch bản lập kế hoạch marketing bằng AI**

| Hạng mục | Nội dung |
|---|---|
| Tên use case | Xây dựng kế hoạch marketing bằng AI |
| Actor | Admin |
| API | `POST /api/admin/ai-marketing/marketing-plan` |
| Tiền điều kiện | Có sản phẩm; admin nhập/chọn mục tiêu, chân dung KH, ngân sách, khoảng thời gian, kênh |
| Đảm bảo tối thiểu | Mock plan có cấu trúc khi AI unavailable |
| Đảm bảo thành công | Kế hoạch SMART, phân bổ ngân sách, lịch nội dung, KPI; tạo/cập nhật `MarketingCampaign` và `AiResult` type plan |
| Kịch bản chính | 1. Admin mở form lập kế hoạch, chọn SP và tham số.<br>2. Hệ thống lấy dữ liệu SP + context RAG.<br>3. Gemini sinh JSON kế hoạch có cấu trúc.<br>4. Validate/parse JSON.<br>5. Lưu campaign + result.<br>6. Dashboard hiển thị biểu đồ ngân sách/lịch để admin chỉnh. |
| Ngoại lệ | E1. Thiếu tham số bắt buộc → 400 (Zod/validate).<br>E2. AI thất bại → mock + cảnh báo fallback. |

### 3.3.11. So sánh RAG, gợi ý tài sản, lịch sử và reindex

**Bảng 3.5 – Kịch bản bổ trợ AI Marketing**

| Use case | API chính | Mô tả ngắn |
|---|---|---|
| So sánh có/không RAG | `POST .../compare-rag` | Cùng SP, chạy phân tích hai nhánh; minh họa lợi ích grounding |
| Gợi ý voucher/banner | `POST .../suggest-assets` (+ apply) | AI gợi ý; admin áp dụng tạo voucher/banner thật trong hệ thống |
| Xem lịch sử / campaign | `GET .../history`, `GET .../campaigns` | Theo dõi kết quả AI đã sinh |
| Trạng thái AI/RAG | `GET .../status` | Gemini/mock, pgvector ready, embedding dim |
| Reindex RAG | `POST .../reindex` | Đồng bộ lại `product_chunks` + embedding khi catalog đổi |

Khác mẫu Bếp Sạch Việt: GlowSkin **không** đặc tả “đăng bài tự động qua Make/Google Sheet” trong phạm vi đồ án; thay bằng lưu nội dung `draft/approved` và triển khai thủ công, đồng thời nhấn mạnh **so sánh RAG** và **áp dụng voucher/banner** gắn website.

---

## 3.4. Thiết kế hệ thống

### 3.4.1. Sơ đồ Use Case tổng thể

![Hình 3.1: Sơ đồ Use Case tổng thể GlowSkin](images/hinh-3.1-usecase-tong.jpg)

*Hình 3.1: Sơ đồ Use Case tổng thể GlowSkin*

#### A. Các tác nhân chính trên biểu đồ

- **Guest / Customer:** mua sắm và tương tác CSKH/chatbot.  
- **Admin:** vận hành + AI Marketing.  
- **AI System:** retrieval + generation theo yêu cầu admin (và hỗ trợ chatbot).

#### B. Danh sách Use Case chính (ánh xạ hệ thống)

**Nhóm Customer / Guest**

| Mã | Use case | Ghi chú triển khai |
|---|---|---|
| UC-01 | Đăng ký / xác minh email | Auth module |
| UC-02 | Đăng nhập / đăng xuất (JWT) | Bearer token |
| UC-03 | Xem / tìm / lọc sản phẩm | Products + Home |
| UC-04 | Quản lý giỏ hàng | Guest local + `CartItem` |
| UC-05 | Đặt hàng | `POST /orders` |
| UC-06 | Thanh toán COD / VietQR | `paymentMethod`, QR động |
| UC-07 | Theo dõi / hủy đơn | My orders |
| UC-08 | Đánh giá sản phẩm | Sau `completed` |
| UC-09 | Chatbot tư vấn | Chatbot + RAG |
| UC-10 | Chat CSKH realtime | Socket.io |

**Nhóm Admin**

| Mã | Use case | Ghi chú |
|---|---|---|
| UC-11 | Quản lý người dùng | Khóa/mở khách |
| UC-12 | Quản lý danh mục / thương hiệu / SP | CRUD + soft-delete |
| UC-13 | Quản lý đơn & xác nhận thanh toán | Máy trạng thái + `confirm-payment` |
| UC-14 | Quản lý kho | Nhập/xuất/điều chỉnh |
| UC-15 | Báo cáo & dashboard | + Excel |
| UC-16 | Voucher / banner / settings | Tài sản site |
| UC-17 | Inbox chat khách | Admin chat |
| UC-18 | Phân tích SP bằng AI | analyze-product |
| UC-19 | Sinh nội dung AI | generate-content |
| UC-20 | Lập kế hoạch AI | marketing-plan |
| UC-21 | So sánh RAG / lịch sử / reindex | compare-rag, history, reindex |
| UC-22 | Gợi ý & áp dụng voucher/banner AI | suggest-assets |

#### C. Quan hệ include / extend (tiêu biểu)

- **Đặt hàng <<include>> chọn phương thức thanh toán:** mọi đơn đều gắn `paymentMethod`.  
- **Thanh toán COD <<extend>> thanh toán** khi chọn COD.  
- **Thanh toán VietQR <<extend>> thanh toán** khi chọn chuyển khoản.  
- **Phân tích / Content / Plan AI <<include>> (tuỳ chọn) Retrieve RAG:** mặc định có RAG; có thể tắt hoặc so sánh no-RAG.  
- **Sinh content <<extend>> lưu MarketingContent** khi admin chủ động lưu.  
- **Đảm bảo tối thiểu:** nếu AI System không phản hồi, vẫn trả mock / cho phép nhập-sửa thủ công trên UI.

### 3.4.2. Biểu đồ Use Case chi tiết

![Hình 3.2: Use Case khách hàng – mua hàng](images/hinh-3.2-usecase-mua-hang.jpg)

*Hình 3.2: Use Case khách hàng – mua hàng*

Nhóm này bao phủ luồng từ duyệt SP → giỏ → checkout → theo dõi đơn → đánh giá/chat hỗ trợ. Ràng buộc quan trọng: tài khoản `admin` không thực hiện UC đặt hàng storefront.

![Hình 3.3: Use Case admin – AI Marketing](images/hinh-3.3-usecase-ai-marketing.jpg)

*Hình 3.3: Use Case admin – AI Marketing*

Admin tương tác với AI System qua các use case phân tích, sinh content, lập kế hoạch, so sánh RAG, gợi ý tài sản và reindex. Kết quả luôn qua bước con người xác nhận trước khi coi là nội dung triển khai.

### 3.4.3. Sơ đồ tuần tự (Sequence Diagram)

#### A. Đặt hàng COD / tạo đơn

Luồng rút gọn đúng code:

1. Client đã `authenticate` (customer).  
2. Lấy giỏ / địa chỉ / voucher (validate).  
3. `POST /orders` → service chặn nếu `role === admin`.  
4. Tạo `Order` + `OrderItem` (snapshot tên/giá/ảnh), ghi `OrderStatusHistory` (`pending`), cập nhật tồn theo quy tắc.  
5. Nếu bank transfer → sinh URL VietQR, `paymentStatus = awaiting_payment`.  
6. Trả mã đơn; gửi email tạo đơn nếu SMTP sẵn sàng.

![Hình 3.4: Sequence Diagram đặt hàng](images/hinh-3.4-sequence-order.jpg)

*Hình 3.4: Sequence Diagram đặt hàng*

**Xác nhận chuyển khoản (bổ sung):** Admin gọi `confirm-payment` → `paymentStatus = paid`; nếu đơn đang `pending` thì `status = confirmed` để sẵn sàng giao.

#### B. Sinh kế hoạch marketing AI

1. Admin UI gửi `POST /admin/ai-marketing/marketing-plan` kèm productId và tham số kế hoạch.  
2. `marketing.service` load product (brand/category).  
3. `retrieveContext` (pgvector ưu tiên, fallback JSON cosine).  
4. `generateJson` với prompt plan + context.  
5. Lưu `MarketingCampaign` / `AiResult`.  
6. Trả JSON cho dashboard (biểu đồ ngân sách, lịch, KPI).

![Hình 3.5: Sequence Diagram sinh kế hoạch marketing AI](images/hinh-3.5-sequence-ai-plan.jpg)

*Hình 3.5: Sequence Diagram sinh kế hoạch marketing AI*

Các sequence phân tích SP và sinh content tương tự, khác ở prompt/`AiResultType` và việc lưu `MarketingContent`.

### 3.4.4. Thiết kế cơ sở dữ liệu

Mô hình dữ liệu GlowSkin được mô tả trong `schema.prisma` (PostgreSQL). Dưới đây nhóm theo nghiệp vụ.

![Hình 3.6: Sơ đồ ERD các nhóm thực thể chính](images/hinh-3.6-erd.jpg)

*Hình 3.6: Sơ đồ ERD các nhóm thực thể chính*

**Bảng 3.6 – Nhóm thực thể chính và ý nghĩa**

| Nhóm | Model / bảng | Vai trò |
|---|---|---|
| Người dùng & bảo mật | `User`, `Address`, `EmailVerificationToken`, `PasswordResetToken` | Tài khoản (`Role`: customer/staff/admin), địa chỉ, xác minh/reset |
| Catalog | `Category`, `Brand`, `Product`, `ProductImage`, `Review` | Sản phẩm skincare và đánh giá |
| Bán hàng | `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`, `Voucher` | Giỏ, đơn, lịch sử trạng thái, KM |
| Kho | `Supplier`, phiếu nhập/xuất, `StockMovement` | Kiểm soát tồn |
| Nội dung site | `Banner`, `Setting` | Banner trang chủ, cấu hình cửa hàng/NH |
| Chat | `ChatConversation`, `ChatMessage` | CSKH realtime |
| AI / RAG | `ProductChunk`, `MarketingCampaign`, `AiResult`, `MarketingContent` | Ngữ liệu vector, chiến dịch, lịch sử AI, bài content |

#### A. Người dùng và phân quyền

`User` lưu `passwordHash` (bcrypt), `role`, `isActive`, `emailVerified`, tùy chọn `googleId`. Quan hệ 1–N với địa chỉ, đơn, giỏ, review, hội thoại chat và token xác minh/reset (lưu **hash** token).

#### B. Catalog

`Product` thuộc `Category` và `Brand`; có trường giàu ngữ nghĩa cho RAG (`ingredients`, `uses`, `skinType`, `howToUse`, `description`). `Review` 1–N từ sản phẩm/user; soft-delete sản phẩm qua `isDeleted`.

#### C. Giỏ hàng và đơn hàng

`CartItem` unique theo `(userId, productId)`. `Order` chứa `paymentMethod` (`cod` \| `bank_transfer`), `paymentStatus` (`unpaid` \| `awaiting_payment` \| `paid` \| `refunded`), `status` (`pending`…`returned`). `OrderItem` **snapshot** `productName`, `productImage`, `price` tại thời điểm đặt để bảo toàn lịch sử khi giá/ảnh đổi sau này.

#### D. Thanh toán

Không tách bảng payment gateway phức tạp: trạng thái thanh toán nằm trên `Order`, phù hợp COD + VietQR (+ webhook đối soát tùy cấu hình).

#### E. Kho và báo cáo

Các chứng từ nhập/xuất/điều chỉnh và `StockMovement` phản ánh biến động tồn; báo cáo đọc tổng hợp từ đơn/kho (tầng service), có thể xuất file.

#### F. Chat

`ChatConversation` gắn `customerId`; `ChatMessage` lưu từng tin. Socket.io phát sự kiện theo phòng `conv:<id>` và inbox admin.

#### G. Marketing và AI

- `ProductChunk`: `chunkType`, `content`, `embedding` (JSON); cột `embedding_vec` (pgvector) bổ sung ngoài Prisma thuần.  
- `MarketingCampaign`: mục tiêu, audience, ngân sách, kênh JSON, thời gian, status.  
- `AiResult`: `type` (analysis/content/plan…), `input`/`output` JSON, `modelName`.  
- `MarketingContent`: kênh, title/body/hashtags, `scheduledDate`, `status` draft/approved.

Thiết kế này cho phép AI **đọc** dữ liệu bán hàng thật và **ghi** lại kết quả có kiểm soát, phục vụ demo và bảo vệ đồ án.

---

## 3.5. Kết luận chương

Chương 3 đã chuyển bài toán “TMĐT skincare + trợ lý AI Marketing” thành yêu cầu chức năng và thiết kế cụ thể của GlowSkin:

- Xác định actors (Guest/Customer, Admin, AI System, System) và nhóm chức năng theo nghiệp vụ;  
- Đặc tả kịch bản vận hành (user, catalog, đơn–COD/VietQR, kho, CSKH, dashboard) và kịch bản AI trọng tâm (phân tích, content, kế hoạch, so sánh RAG, tài sản, reindex) theo đúng API đã triển khai;  
- Làm rõ use case, quan hệ include/extend, sequence đặt hàng và sinh kế hoạch AI;  
- Thiết kế CSDL theo nhóm thực thể khớp `schema.prisma`, nhấn mạnh snapshot đơn hàng và kho tri thức `ProductChunk` cho RAG.

Khác với hướng tự động đăng bài MXH của một số đồ án mẫu, GlowSkin tập trung **vòng kín dữ liệu website → RAG → AI → chỉnh sửa/lưu → triển khai thủ công**, phù hợp phạm vi và stack JavaScript thống nhất. Kết quả chương 3 là cơ sở trực tiếp để Chương 4 trình bày cài đặt, giao diện demo và kiểm thử.

---

# CHƯƠNG 4: CÀI ĐẶT VÀ TRIỂN KHAI

## 4.1. Môi trường phát triển và công cụ

**Bảng 4.1**

| Thành phần | Công cụ / phiên bản khuyến nghị |
|---|---|
| Hệ điều hành | Windows 10/11 (hoặc tương đương) |
| Runtime | Node.js 20+ (khuyến nghị 22 LTS) |
| Database | Docker – PostgreSQL 16 + pgvector |
| Backend | Express, Prisma |
| Frontend | React, Vite, Ant Design |
| AI | Google Gemini API |
| Quản lý mã nguồn | Git / GitHub |
| Kiểm thử | API smoke test, kiểm thử giao diện thủ công |

## 4.2. Cài đặt hệ thống

### 4.2.1. Database

```bash
docker compose up -d
```

### 4.2.2. Backend

```bash
cd backend
cp .env.example .env   # cấu hình DATABASE_URL, JWT, GEMINI_API_KEY, ...
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

API mặc định: `http://localhost:5000/api`  
Health: `GET /api/health`

### 4.2.3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Website: `http://localhost:5173`

### 4.2.4. Tài khoản demo

| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@shop.com` | `admin123` | Quản trị |
| `customer@shop.com` | `123456` | Khách hàng |

Voucher demo: `SALE10`, `GIAM50K`, …

## 4.3. Giao diện người dùng demo

### 4.3.1. Phía khách hàng (Client)

- Trang chủ: banner, sản phẩm nổi bật / bán chạy / mới;  
- Tìm kiếm, danh mục, trang thương hiệu `/brands`, chi tiết sản phẩm;  
- Giỏ hàng, checkout (chặn tài khoản admin);  
- Tài khoản: hồ sơ, địa chỉ, đơn hàng, lịch sử mua;  
- Chatbot và chat CSKH;  
- Footer liên hệ demo, chính sách.

> **Cần chụp màn hình (Client):** Hình 4.1 Trang chủ · 4.2 Danh sách/tìm kiếm SP · 4.3 Chi tiết SP · 4.4 Giỏ hàng · 4.5 Checkout COD/VietQR · 4.6 Đơn của tôi · 4.7 Chatbot/Chat CSKH. Lưu vào `docs/bao-cao/images/` với tên `hinh-4.x-....jpg`.

### 4.3.2. Phía quản trị (Admin)

- Dashboard doanh thu / đơn / cảnh báo tồn;  
- Sản phẩm, danh mục, thương hiệu;  
- Đơn hàng, xác nhận thanh toán, đổi trạng thái;  
- Kho: tồn, phiếu nhập/xuất, lịch sử;  
- Báo cáo + xuất Excel;  
- Khách hàng, đánh giá, voucher, banner, cài đặt;  
- **AI Marketing:** lập kế hoạch, phân tích SP, sinh nội dung, voucher & banner, so sánh RAG, lịch sử;  
- Chat khách realtime.

> **Cần chụp màn hình (Admin):** Hình 4.8 Dashboard · 4.9 Sản phẩm · 4.10 Đơn hàng/xác nhận CK · 4.11 Kho · 4.12 Báo cáo · 4.13 AI lập kế hoạch · 4.14 AI phân tích/sinh content · 4.15 So sánh RAG/lịch sử · 4.16 Chat khách.

## 4.4. Triển khai và kiểm thử

Nhóm đã thực hiện kiểm thử chức năng theo hướng:

- **API:** auth, catalog, cart, tạo/hủy đơn COD & bank, voucher, stock, báo cáo, AI status/generate, chat;  
- **Phân quyền:** customer không vào admin (403); admin không tạo đơn storefront (403);  
- **AI:** chế độ Gemini thật hoặc mock-fallback có badge; RAG pgvector ready;  
- **Giao diện:** duyệt storefront, brand listing, admin modules.

Kết quả tổng quát: luồng demo chính **chạy được end-to-end**; một số điểm đã được chỉnh sau kiểm thử (chặn admin checkout, auto-confirm khi xác nhận CK, cải thiện a11y rating, ẩn brand không còn sản phẩm…).

## 4.5. Kết luận chương

Chương 4 mô tả cách cài đặt, tài khoản demo, các màn hình chính và kết quả kiểm thử, khẳng định hệ thống GlowSkin đủ điều kiện trình bày và bảo vệ đồ án.

---

# KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## Kết luận

Đồ án đã hoàn thành việc xây dựng nền tảng thương mại điện tử **GlowSkin Beauty** tích hợp module **AI Marketing** với các đóng góp chính:

1. Hệ thống TMĐT đầy đủ luồng bán hàng: catalog, giỏ, COD/VietQR, đơn hàng, kho, báo cáo, voucher, đánh giá;  
2. Module AI hỗ trợ phân tích sản phẩm, sinh nội dung Facebook/TikTok, lập kế hoạch marketing có cấu trúc;  
3. Kỹ thuật **RAG trên PostgreSQL + pgvector** giúp LLM bám dữ liệu catalog thật;  
4. Chatbot tư vấn và chat CSKH realtime nâng trải nghiệm khách hàng;  
5. Kiến trúc JavaScript thống nhất, phù hợp triển khai đồ án trong thời gian hạn chế.

## Hạn chế

- Chưa tự động đăng/chạy quảng cáo thật trên nền tảng MXH;  
- Chất lượng AI phụ thuộc API key, hạn mức và chất lượng dữ liệu seed/review;  
- Một số thông tin cửa hàng (hotline/email) mang tính demo;  
- Chưa tối ưu SEO server-side rendering.

## Hướng phát triển

- Tích hợp sâu hơn analytics (GA4) và bảng KPI thực tế;  
- Kết nối API đăng bài / Ads (nếu có ngân sách và phê duyệt);  
- Cải thiện đánh giá chất lượng RAG (bộ test cố định, đo độ liên quan);  
- Triển khai production (HTTPS, CI/CD, sao lưu DB);  
- Bổ sung vai trò nhân viên (`staff`) tách quyền kho/đơn khỏi báo cáo tài chính.

---

# TÀI LIỆU THAM KHẢO

1. Tài liệu chính thức React: https://react.dev  
2. Tài liệu Vite: https://vitejs.dev  
3. Ant Design: https://ant.design  
4. Express: https://expressjs.com  
5. Prisma: https://www.prisma.io/docs  
6. PostgreSQL: https://www.postgresql.org/docs  
7. pgvector: https://github.com/pgvector/pgvector  
8. Google Gemini API: https://ai.google.dev  
9. Socket.io: https://socket.io/docs  
10. VietQR: https://vietqr.io  
11. JWT (RFC 7519) và thực hành bảo mật web OWASP  
12. Lewis, P. et al. (2020). *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks.*  
13. Các tài liệu nội bộ dự án: `YEU_CAU_DU_AN.md`, `WEBSITE_TMDT.md`, `TIEN_DO.md`, `HUONG_DAN_CHAY.md`  
14. *(Bổ sung)* Các bài báo / giáo trình marketing số do GVHD gợi ý  

---

# PHỤ LỤC (gợi ý)

- **Phụ lục A:** Cây thư mục dự án (`CAY_THU_MUC.md`)  
- **Phụ lục B:** Danh sách API chính (`/api/...`)  
- **Phụ lục C:** Schema Prisma (rút gọn)  
- **Phụ lục D:** Bộ câu hỏi đánh giá chatbot / so sánh RAG  
- **Phụ lục E:** Ảnh chụp màn hình đầy đủ luồng demo  

---

*Hết bản thảo báo cáo GlowSkin – định dạng Markdown để chuyển Word/PDF theo template Học viện.*
