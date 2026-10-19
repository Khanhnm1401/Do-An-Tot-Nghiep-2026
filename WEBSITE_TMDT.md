# ĐẶC TẢ WEBSITE THƯƠNG MẠI ĐIỆN TỬ – MỸ PHẨM / SKINCARE

> Đây là website nền tảng để tích hợp module **AI Marketing** (xem file `YEU_CAU_DU_AN.md`).
>
> **Công nghệ:** React + Vite + Ant Design (Frontend) · **Node.js + Express + Prisma** (Backend + AI) · PostgreSQL + pgvector (Database)
>
> **Cây thư mục dự án:** xem `CAY_THU_MUC.md`
>
> **Mức ưu tiên:**
> - **[BẮT BUỘC]**: phải có để demo và bảo vệ
> - **[NÊN CÓ]**: làm nếu kịp, tăng điểm
> - **[TUỲ CHỌN]**: chỉ làm khi dư thời gian

---

## 1. Tổng quan

### 1.1. Vai trò người dùng

| Vai trò | Mô tả |
|---|---|
| **Khách vãng lai** | Xem sản phẩm, tìm kiếm, thêm vào giỏ hàng (lưu tạm trên trình duyệt) |
| **Khách hàng** (`customer`) | Đã đăng ký: đặt hàng, thanh toán, xem lịch sử đơn, đánh giá sản phẩm |
| **Quản trị viên** (`admin`) | Toàn quyền: sản phẩm, kho, đơn hàng, báo cáo, cài đặt, AI Marketing |
| **Nhân viên** (`staff`) | [TUỲ CHỌN] Chỉ xử lý đơn hàng và kho, không xem báo cáo doanh thu |

### 1.2. Sơ đồ chức năng

```mermaid
flowchart TB
    W[Website TMĐT] --> C[Phía khách hàng]
    W --> A[Phía quản trị]
    C --> C1[Tài khoản]
    C --> C2[Duyệt & tìm kiếm sản phẩm]
    C --> C3[Giỏ hàng]
    C --> C4[Thanh toán: COD / Chuyển khoản]
    C --> C5[Đơn hàng của tôi & đánh giá]
    A --> A1[Dashboard]
    A --> A2[Sản phẩm & danh mục]
    A --> A3[Kho: nhập / xuất / tồn]
    A --> A4[Đơn hàng]
    A --> A5[Báo cáo: ngày / tháng / quý]
    A --> A6[Khách hàng]
    A --> A7[Cài đặt hiển thị]
    A --> A8[AI Marketing]
```

---

## 2. Chức năng phía khách hàng (Client)

### 2.1. Tài khoản

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Đăng ký | Họ tên, email, số điện thoại, mật khẩu, nhập lại mật khẩu. Kiểm tra email/SĐT trùng, mật khẩu ≥ 6 ký tự | BẮT BUỘC |
| Đăng nhập | Email + mật khẩu, trả về JWT. Sai 5 lần thì báo lỗi | BẮT BUỘC |
| Đăng xuất | Xoá token phía client | BẮT BUỘC |
| Thông tin cá nhân | Xem/sửa họ tên, SĐT, ngày sinh, giới tính | BẮT BUỘC |
| Đổi mật khẩu | Nhập mật khẩu cũ + mật khẩu mới | NÊN CÓ |
| Sổ địa chỉ | Thêm/sửa/xoá nhiều địa chỉ giao hàng, chọn địa chỉ mặc định | NÊN CÓ |
| Quên mật khẩu | Gửi link đặt lại mật khẩu qua email | TUỲ CHỌN |
| Đăng nhập Google | OAuth Google | TUỲ CHỌN |

### 2.2. Trang chủ

| Thành phần | Mô tả | Ưu tiên |
|---|---|---|
| Header | Logo, ô tìm kiếm, menu danh mục, icon giỏ hàng (hiện số lượng), tài khoản | BẮT BUỘC |
| Banner | Slider ảnh khuyến mãi (admin cấu hình) | NÊN CÓ |
| Sản phẩm nổi bật | Sản phẩm admin đánh dấu "nổi bật" | BẮT BUỘC |
| Sản phẩm bán chạy | Sắp xếp theo `sold_count` | BẮT BUỘC |
| Sản phẩm mới | Sắp xếp theo ngày tạo | BẮT BUỘC |
| Footer | Thông tin cửa hàng, chính sách, liên hệ | BẮT BUỘC |

> Số sản phẩm hiển thị ở từng khu vực do admin chỉnh trong **Cài đặt hiển thị** (mục 3.8).

### 2.3. Danh mục & tìm kiếm

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Chọn danh mục | Menu danh mục 2 cấp (VD: Chăm sóc da → Sữa rửa mặt, Toner, Serum, Kem chống nắng...) | BẮT BUỘC |
| Tìm kiếm theo tên | Tìm không phân biệt hoa thường, **không dấu** (VD: gõ "sua rua mat" vẫn ra "Sữa rửa mặt") | BẮT BUỘC |
| Gợi ý khi gõ | Hiện 5 kết quả gợi ý khi gõ (debounce 300ms) | NÊN CÓ |
| Bộ lọc | Khoảng giá, thương hiệu, đánh giá từ X sao | NÊN CÓ |
| Sắp xếp | Mới nhất, bán chạy, giá tăng dần, giá giảm dần | BẮT BUỘC |
| Phân trang | Số sản phẩm/trang theo cài đặt của admin | BẮT BUỘC |

### 2.4. Chi tiết sản phẩm

| Thành phần | Mô tả | Ưu tiên |
|---|---|---|
| Thông tin | Tên, thương hiệu, giá bán, giá gốc (gạch ngang), % giảm giá, đã bán, đánh giá trung bình | BẮT BUỘC |
| Ảnh | Ảnh chính + nhiều ảnh phụ (gallery) | BẮT BUỘC |
| Mô tả | Mô tả chi tiết, thành phần, công dụng, loại da phù hợp, cách dùng | BẮT BUỘC |
| Tồn kho | "Còn hàng" / "Sắp hết hàng" / "Hết hàng" (hết hàng thì khoá nút mua) | BẮT BUỘC |
| Chọn số lượng | Không vượt quá tồn kho | BẮT BUỘC |
| Thêm vào giỏ / Mua ngay | "Mua ngay" thì chuyển thẳng đến trang thanh toán | BẮT BUỘC |
| Đánh giá | Danh sách review, lọc theo số sao | BẮT BUỘC |
| Sản phẩm liên quan | Cùng danh mục | NÊN CÓ |

### 2.5. Giỏ hàng

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Thêm sản phẩm | Nếu đã có trong giỏ thì cộng dồn số lượng | BẮT BUỘC |
| Sửa số lượng | Nút +/-, không vượt tồn kho | BẮT BUỘC |
| Xoá sản phẩm | Xoá từng sản phẩm hoặc xoá hết | BẮT BUỘC |
| Chọn sản phẩm để thanh toán | Checkbox chọn một phần giỏ hàng | NÊN CÓ |
| Tính tiền | Tạm tính, phí vận chuyển, giảm giá, tổng tiền | BẮT BUỘC |
| Lưu giỏ hàng | Chưa đăng nhập: lưu `localStorage`. Đã đăng nhập: lưu DB, khi đăng nhập thì gộp giỏ local vào DB | BẮT BUỘC |
| Cảnh báo | Sản phẩm bị ẩn, hết hàng hoặc đổi giá thì báo cho khách | NÊN CÓ |

### 2.6. Thanh toán (Checkout)

**Bắt buộc đăng nhập** trước khi thanh toán.

| Bước | Nội dung |
|---|---|
| 1. Thông tin nhận hàng | Họ tên, SĐT, địa chỉ (chọn từ sổ địa chỉ hoặc nhập mới), ghi chú |
| 2. Phương thức thanh toán | **COD** (thanh toán khi nhận hàng) hoặc **Chuyển khoản trước** |
| 3. Mã giảm giá | [NÊN CÓ] Nhập voucher |
| 4. Xác nhận | Xem lại sản phẩm, tổng tiền, bấm "Đặt hàng" |

**Phí vận chuyển (đơn giản):** đồng giá 30.000đ, miễn phí cho đơn từ 500.000đ (admin cấu hình được).

#### a) Thanh toán COD

1. Khách đặt hàng → đơn ở trạng thái `pending` (chờ xác nhận), thanh toán `unpaid`.
2. Admin xác nhận → giao hàng → khi giao thành công, admin chuyển sang `completed` và thanh toán `paid`.

#### b) Chuyển khoản trước

1. Khách đặt hàng → hệ thống hiển thị **mã QR VietQR** có sẵn số tiền và nội dung chuyển khoản là mã đơn (VD: `DH000123`).
   - Tạo QR miễn phí bằng URL ảnh, không cần đăng ký:
     `https://img.vietqr.io/image/<MA_NGAN_HANG>-<SO_TAI_KHOAN>-compact2.png?amount=<SO_TIEN>&addInfo=<MA_DON>&accountName=<TEN_CHU_TK>`
2. Đơn ở trạng thái `pending`, thanh toán `awaiting_payment` (chờ thanh toán).
3. Khách chuyển khoản, bấm "Tôi đã chuyển khoản".
4. Admin kiểm tra tài khoản ngân hàng → bấm **"Xác nhận đã nhận tiền"** → thanh toán `paid`.
5. Quá 24 giờ chưa thanh toán → tự huỷ đơn và hoàn lại tồn kho (job `node-cron` chạy mỗi 15 phút).

> [TUỲ CHỌN] Xác nhận tự động bằng webhook của **SePay** hoặc **Casso** (tự đọc biến động số dư và khớp nội dung chuyển khoản với mã đơn).

### 2.7. Đơn hàng của tôi

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Danh sách đơn | Lọc theo trạng thái (tab: Chờ xác nhận, Đang giao, Hoàn thành, Đã huỷ) | BẮT BUỘC |
| Chi tiết đơn | Sản phẩm, địa chỉ, phương thức thanh toán, lịch sử trạng thái | BẮT BUỘC |
| Huỷ đơn | Chỉ khi đơn còn `pending`, nhập lý do huỷ | BẮT BUỘC |
| Đánh giá | Chỉ đánh giá sản phẩm trong đơn `completed`, 1–5 sao + nội dung, mỗi sản phẩm/đơn đánh giá 1 lần | BẮT BUỘC |
| Mua lại | Thêm lại toàn bộ sản phẩm của đơn cũ vào giỏ | TUỲ CHỌN |

### 2.8. Khác

| Chức năng | Ưu tiên |
|---|---|
| Danh sách yêu thích (wishlist) | TUỲ CHỌN |
| Chatbot tư vấn sản phẩm bằng AI (dùng lại RAG) | TUỲ CHỌN (điểm cộng lớn) |
| Responsive trên điện thoại | NÊN CÓ |

---

## 3. Chức năng phía quản trị (Admin)

### 3.1. Dashboard

| Thành phần | Mô tả |
|---|---|
| Thẻ số liệu (hôm nay) | Doanh thu, số đơn mới, số sản phẩm bán ra, số khách hàng mới, so sánh % với hôm qua |
| Biểu đồ doanh thu | Biểu đồ đường 7 ngày / 30 ngày / 12 tháng gần nhất |
| Đơn hàng theo trạng thái | Biểu đồ tròn |
| Top 5 sản phẩm bán chạy | Bảng: tên, số lượng bán, doanh thu |
| Doanh thu theo danh mục | Biểu đồ cột |
| Cảnh báo tồn kho thấp | Sản phẩm có tồn kho ≤ ngưỡng cảnh báo |
| Đơn hàng cần xử lý | Đơn `pending` và đơn chuyển khoản chờ xác nhận |

### 3.2. Quản lý sản phẩm

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Danh sách | Bảng: ảnh, tên, SKU, danh mục, giá, tồn kho, đã bán, trạng thái. Tìm kiếm, lọc theo danh mục/trạng thái, phân trang | BẮT BUỘC |
| Thêm sản phẩm | Tên, SKU, danh mục, thương hiệu, giá gốc, giá bán, giá vốn, mô tả (rich text), thành phần, công dụng, loại da, cách dùng, ảnh (nhiều ảnh), ngưỡng cảnh báo tồn kho | BẮT BUỘC |
| Sửa sản phẩm | Sửa toàn bộ thông tin | BẮT BUỘC |
| Xoá sản phẩm | **Xoá mềm** (`is_deleted = true`) vì sản phẩm đã có trong đơn hàng cũ không được xoá cứng | BẮT BUỘC |
| Ẩn/hiện | Bật/tắt hiển thị trên website mà không xoá | BẮT BUỘC |
| Đánh dấu nổi bật | Hiện ở khu vực "Sản phẩm nổi bật" trang chủ | BẮT BUỘC |
| Upload ảnh | Dùng `multer`, lưu trong thư mục `uploads/` của backend và phục vụ bằng `express.static` (hoặc Cloudinary) | BẮT BUỘC |
| Nhập hàng loạt từ Excel/CSV | Dùng cho dữ liệu crawl từ Tiki | NÊN CÓ |
| Nút "AI Marketing" | Mở module AI cho sản phẩm này | BẮT BUỘC |

> Tồn kho **không sửa trực tiếp** trong form sản phẩm, mà thay đổi qua phiếu nhập/xuất/điều chỉnh (mục 3.4) để giữ lịch sử.

### 3.3. Quản lý danh mục & thương hiệu

| Chức năng | Ưu tiên |
|---|---|
| Thêm/sửa/xoá danh mục (2 cấp, có ảnh, thứ tự hiển thị) | BẮT BUỘC |
| Không cho xoá danh mục còn sản phẩm | BẮT BUỘC |
| Thêm/sửa/xoá thương hiệu | NÊN CÓ |

### 3.4. Quản lý kho (nhập – xuất – tồn)

#### a) Phiếu nhập kho

- Thông tin: mã phiếu (tự sinh, VD: `PN000001`), nhà cung cấp, ngày nhập, người tạo, ghi chú.
- Chi tiết: nhiều dòng gồm sản phẩm, số lượng, **giá nhập**.
- Lưu phiếu → **cộng tồn kho**, cập nhật giá vốn (bình quân gia quyền).
- Tổng tiền phiếu = tổng (số lượng × giá nhập).

#### b) Phiếu xuất kho

| Loại xuất | Mô tả |
|---|---|
| Xuất bán | **Tự động** tạo khi đơn hàng được xác nhận |
| Xuất huỷ | Hàng hỏng, hết hạn |
| Trả nhà cung cấp | Trả lại hàng lỗi |

Lưu phiếu → **trừ tồn kho**, không cho xuất quá tồn kho.

#### c) Điều chỉnh tồn kho (kiểm kê)

- Nhập số lượng thực tế → hệ thống tự tính chênh lệch và ghi lịch sử, bắt buộc nhập lý do.

#### d) Báo cáo tồn kho

| Chức năng | Ưu tiên |
|---|---|
| Danh sách tồn kho hiện tại, giá trị tồn kho (tồn × giá vốn) | BẮT BUỘC |
| Lịch sử biến động kho của từng sản phẩm (nhập, xuất, điều chỉnh, ai làm, lúc nào) | BẮT BUỘC |
| Báo cáo nhập – xuất – tồn theo khoảng thời gian (tồn đầu kỳ, nhập, xuất, tồn cuối kỳ) | NÊN CÓ |
| Quản lý nhà cung cấp (tên, SĐT, địa chỉ) | NÊN CÓ |
| Cảnh báo sắp hết hàng | BẮT BUỘC |

### 3.5. Quản lý đơn hàng

| Chức năng | Mô tả | Ưu tiên |
|---|---|---|
| Danh sách đơn | Lọc theo trạng thái, phương thức thanh toán, trạng thái thanh toán, khoảng ngày; tìm theo mã đơn/SĐT | BẮT BUỘC |
| Chi tiết đơn | Khách hàng, địa chỉ, sản phẩm, tiền, lịch sử trạng thái | BẮT BUỘC |
| Đổi trạng thái | Theo đúng luồng ở mục 4.1 | BẮT BUỘC |
| Xác nhận đã nhận tiền | Cho đơn chuyển khoản | BẮT BUỘC |
| Huỷ đơn | Nhập lý do, tự hoàn tồn kho | BẮT BUỘC |
| In hoá đơn | In/xuất PDF | TUỲ CHỌN |

### 3.6. Báo cáo – Thống kê

Chọn kỳ báo cáo: **Ngày / Tháng / Quý / Năm** hoặc khoảng ngày tuỳ chọn.

| Báo cáo | Nội dung | Ưu tiên |
|---|---|---|
| Số lượng bán ra | Tổng số sản phẩm bán ra theo ngày, tháng, quý; biểu đồ cột | BẮT BUỘC |
| Doanh thu | Doanh thu theo ngày, tháng, quý; so sánh với kỳ trước (%) | BẮT BUỘC |
| Lợi nhuận | Doanh thu − giá vốn hàng bán | NÊN CÓ |
| Theo sản phẩm | Bảng: sản phẩm, số lượng bán, doanh thu, lợi nhuận; sắp xếp được | BẮT BUỘC |
| Theo danh mục | Doanh thu từng danh mục | NÊN CÓ |
| Theo phương thức thanh toán | Tỉ lệ COD và chuyển khoản | NÊN CÓ |
| Đơn hàng | Số đơn hoàn thành / huỷ, tỉ lệ huỷ | NÊN CÓ |
| Xuất Excel | Tải báo cáo ra file `.xlsx` (dùng `exceljs`) | NÊN CÓ |

> **Quy tắc tính:** doanh thu và số lượng bán chỉ tính từ đơn có trạng thái `completed`, theo ngày hoàn thành (`completed_at`). Quý 1 = tháng 1–3, Quý 2 = tháng 4–6, v.v.

### 3.7. Quản lý khách hàng

| Chức năng | Ưu tiên |
|---|---|
| Danh sách khách hàng: tên, email, SĐT, số đơn, tổng chi tiêu | BẮT BUỘC |
| Xem lịch sử đơn của từng khách | BẮT BUỘC |
| Khoá/mở khoá tài khoản | BẮT BUỘC |
| Quản lý đánh giá: ẩn review vi phạm | NÊN CÓ |

### 3.8. Cài đặt hiển thị & cửa hàng

| Cài đặt | Mô tả | Ưu tiên |
|---|---|---|
| Số sản phẩm mỗi trang | Trang danh mục và trang tìm kiếm (VD: 12, 20, 24) | BẮT BUỘC |
| Số sản phẩm ở trang chủ | Riêng cho từng khu vực: nổi bật, bán chạy, mới | BẮT BUỘC |
| Bật/tắt khu vực trang chủ | Ẩn/hiện từng khu vực | NÊN CÓ |
| Thứ tự hiển thị | Kéo thả thứ tự danh mục, sản phẩm nổi bật | NÊN CÓ |
| Hiển thị số lượng tồn | Hiện "Còn X sản phẩm" hoặc chỉ "Còn hàng" | NÊN CÓ |
| Banner | Thêm/sửa/xoá ảnh banner, link, thứ tự | NÊN CÓ |
| Thông tin cửa hàng | Tên, logo, hotline, địa chỉ, email | BẮT BUỘC |
| Thông tin ngân hàng | Mã ngân hàng, số tài khoản, tên chủ tài khoản (để tạo QR) | BẮT BUỘC |
| Phí vận chuyển | Phí đồng giá, ngưỡng miễn phí | BẮT BUỘC |
| Ngưỡng cảnh báo tồn kho mặc định | VD: 10 | NÊN CÓ |

> Lưu dạng bảng `settings` (key – value), API trả về cho Frontend khi tải trang.

### 3.9. Khác

| Chức năng | Ưu tiên |
|---|---|
| Mã giảm giá (voucher): giảm % hoặc số tiền, đơn tối thiểu, số lượt dùng, hạn dùng | NÊN CÓ |
| Quản lý tài khoản nhân viên, phân quyền | TUỲ CHỌN |
| Nhật ký hoạt động admin | TUỲ CHỌN |
| **AI Marketing** (phân tích, nội dung, kế hoạch) | BẮT BUỘC (xem `YEU_CAU_DU_AN.md`) |

---

## 4. Quy tắc nghiệp vụ

### 4.1. Trạng thái đơn hàng

```mermaid
stateDiagram-v2
    [*] --> pending: Khách đặt hàng
    pending --> confirmed: Admin xác nhận (trừ tồn kho)
    pending --> cancelled: Khách/Admin huỷ
    confirmed --> shipping: Giao cho vận chuyển
    confirmed --> cancelled: Admin huỷ (hoàn tồn kho)
    shipping --> completed: Giao thành công
    shipping --> returned: Khách không nhận (hoàn tồn kho)
    completed --> [*]
    cancelled --> [*]
    returned --> [*]
```

| Trạng thái | Tiếng Việt |
|---|---|
| `pending` | Chờ xác nhận |
| `confirmed` | Đã xác nhận |
| `shipping` | Đang giao |
| `completed` | Hoàn thành |
| `cancelled` | Đã huỷ |
| `returned` | Hoàn hàng |

**Trạng thái thanh toán:** `unpaid` (chưa thanh toán) · `awaiting_payment` (chờ chuyển khoản) · `paid` (đã thanh toán) · `refunded` (đã hoàn tiền).

- Đơn **chuyển khoản** chỉ được xác nhận (`confirmed`) khi đã `paid`.
- Đơn **COD** chuyển sang `paid` khi `completed`.
- Đơn chuyển khoản đã `paid` mà bị huỷ thì chuyển sang `refunded` (admin hoàn tiền thủ công).

### 4.2. Tồn kho

- Khi đặt hàng: kiểm tra tồn kho đủ không. Khi admin **xác nhận** đơn: trừ tồn kho và tạo phiếu xuất bán.
- Khi huỷ đơn đã xác nhận hoặc hoàn hàng: cộng lại tồn kho.
- Mọi thay đổi tồn kho phải ghi vào bảng `stock_movements`.
- Trừ kho trong **`prisma.$transaction`** và chỉ trừ khi còn đủ hàng, để tránh hai đơn cùng mua sản phẩm cuối cùng:

```js
await prisma.$transaction(async (tx) => {
  for (const item of order.items) {
    const { count } = await tx.product.updateMany({
      where: { id: item.productId, stockQuantity: { gte: item.quantity } },
      data: { stockQuantity: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
    });
    if (count === 0) throw new Error(`Sản phẩm ${item.productName} không đủ tồn kho`);
    // ghi stock_movements, tạo phiếu xuất bán...
  }
  await tx.order.update({ where: { id: order.id }, data: { status: 'confirmed', confirmedAt: new Date() } });
});
```

### 4.3. Giá

- Đơn hàng lưu **giá tại thời điểm mua** vào `order_items` (sau này admin đổi giá thì đơn cũ không bị ảnh hưởng).
- Lưu thêm **giá vốn tại thời điểm bán** để tính lợi nhuận chính xác.

### 4.4. Mã tự sinh

| Loại | Định dạng |
|---|---|
| Đơn hàng | `DH` + 6 số (VD: `DH000123`) |
| Phiếu nhập | `PN` + 6 số |
| Phiếu xuất | `PX` + 6 số |

### 4.5. Tìm kiếm không dấu

Khi thêm/sửa sản phẩm, backend tự tính cột `name_unaccent`; khi tìm kiếm, chuyển từ khoá về không dấu rồi so sánh bằng `contains` (không phân biệt hoa thường):

```js
const removeAccents = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const products = await prisma.product.findMany({
  where: { isActive: true, isDeleted: false, nameUnaccent: { contains: removeAccents(q) } },
});
```

---

## 5. Thiết kế database

### 5.1. Tài khoản

| Bảng | Cột chính |
|---|---|
| `users` | id, full_name, email (unique), phone, password_hash, role (`customer` / `staff` / `admin`), gender, birthday, is_active, created_at |
| `addresses` | id, user_id, receiver_name, phone, province, district, ward, street, is_default |

### 5.2. Sản phẩm

| Bảng | Cột chính |
|---|---|
| `categories` | id, name, slug, parent_id, image_url, sort_order, is_active |
| `brands` | id, name, logo_url |
| `products` | id, sku (unique), name, slug, name_unaccent (để tìm không dấu), category_id, brand_id, original_price, price, cost_price, stock_quantity, low_stock_threshold, description, ingredients, uses, skin_type, how_to_use, sold_count, rating_avg, review_count, is_active, is_featured, is_deleted, created_at, updated_at |
| `product_images` | id, product_id, image_url, sort_order, is_main |
| `reviews` | id, product_id, user_id, order_id, rating, content, is_hidden, created_at |

### 5.3. Giỏ hàng & đơn hàng

| Bảng | Cột chính |
|---|---|
| `cart_items` | id, user_id, product_id, quantity, created_at (unique theo user_id + product_id) |
| `orders` | id, code, user_id, receiver_name, phone, address, note, subtotal, shipping_fee, discount, total, payment_method (`cod` / `bank_transfer`), payment_status, status, voucher_id, cancel_reason, created_at, confirmed_at, completed_at, paid_at |
| `order_items` | id, order_id, product_id, product_name, product_image, price, cost_price, quantity, line_total |
| `order_status_history` | id, order_id, from_status, to_status, changed_by, note, created_at |
| `vouchers` | id, code, type (`percent` / `fixed`), value, max_discount, min_order, usage_limit, used_count, start_at, end_at, is_active |

### 5.4. Kho

| Bảng | Cột chính |
|---|---|
| `suppliers` | id, name, phone, email, address |
| `stock_receipts` (phiếu nhập) | id, code, supplier_id, created_by, total_amount, note, created_at |
| `stock_receipt_items` | id, receipt_id, product_id, quantity, unit_cost |
| `stock_issues` (phiếu xuất) | id, code, type (`sale` / `damaged` / `return_supplier`), order_id, created_by, note, created_at |
| `stock_issue_items` | id, issue_id, product_id, quantity |
| `stock_movements` (lịch sử kho) | id, product_id, type (`import` / `export` / `adjust` / `return`), quantity_change (+/−), stock_after, ref_type, ref_id, created_by, note, created_at |

### 5.5. Cài đặt

| Bảng | Cột chính |
|---|---|
| `settings` | key, value (JSON) |
| `banners` | id, image_url, link, sort_order, is_active |

**Ví dụ dữ liệu `settings`:**

```json
{
  "products_per_page": 20,
  "home_featured_limit": 8,
  "home_best_seller_limit": 8,
  "home_new_limit": 8,
  "show_stock_quantity": true,
  "shipping_fee": 30000,
  "free_shipping_threshold": 500000,
  "bank_info": { "bank_id": "MB", "account_no": "0123456789", "account_name": "NGUYEN VAN A" }
}
```

> Các bảng AI Marketing (`product_chunks`, `marketing_campaigns`, `ai_results`, `marketing_contents`) xem trong `YEU_CAU_DU_AN.md`.

---

## 6. Danh sách API

### 6.1. Public / Khách hàng

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/auth/register` | Đăng ký |
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/auth/me` | Thông tin người dùng hiện tại |
| PUT | `/api/users/me` | Sửa thông tin cá nhân |
| PUT | `/api/users/me/password` | Đổi mật khẩu |
| GET/POST/PUT/DELETE | `/api/addresses` | Sổ địa chỉ |
| GET | `/api/settings/public` | Cài đặt hiển thị, thông tin cửa hàng |
| GET | `/api/banners` | Banner trang chủ |
| GET | `/api/categories` | Cây danh mục |
| GET | `/api/home` | Dữ liệu trang chủ (nổi bật, bán chạy, mới) |
| GET | `/api/products?q=&category=&brand=&min_price=&max_price=&sort=&page=` | Tìm kiếm, lọc, sắp xếp, phân trang |
| GET | `/api/products/suggest?q=` | Gợi ý khi gõ |
| GET | `/api/products/{slug}` | Chi tiết sản phẩm |
| GET | `/api/products/{id}/reviews` | Đánh giá |
| GET/POST/PUT/DELETE | `/api/cart` | Giỏ hàng |
| POST | `/api/cart/merge` | Gộp giỏ local vào DB sau khi đăng nhập |
| POST | `/api/vouchers/apply` | Kiểm tra mã giảm giá |
| POST | `/api/orders` | Đặt hàng |
| GET | `/api/orders/my` | Đơn hàng của tôi |
| GET | `/api/orders/{code}` | Chi tiết đơn (kèm link QR nếu chuyển khoản) |
| POST | `/api/orders/{code}/cancel` | Huỷ đơn |
| POST | `/api/orders/{code}/paid-notify` | Khách báo đã chuyển khoản |
| POST | `/api/reviews` | Gửi đánh giá |

### 6.2. Admin (prefix `/api/admin`, yêu cầu role `admin`)

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/dashboard?range=7d` | Số liệu dashboard |
| GET/POST/PUT/DELETE | `/products` | CRUD sản phẩm |
| PATCH | `/products/{id}/toggle-active` | Ẩn/hiện |
| PATCH | `/products/{id}/toggle-featured` | Đánh dấu nổi bật |
| POST | `/products/import` | Nhập sản phẩm từ Excel/CSV |
| POST | `/uploads` | Upload ảnh |
| GET/POST/PUT/DELETE | `/categories`, `/brands`, `/suppliers` | CRUD |
| GET/POST | `/stock/receipts` | Phiếu nhập |
| GET/POST | `/stock/issues` | Phiếu xuất |
| POST | `/stock/adjust` | Điều chỉnh tồn kho |
| GET | `/stock/inventory` | Tồn kho hiện tại |
| GET | `/stock/movements?product_id=` | Lịch sử kho |
| GET | `/orders` | Danh sách đơn |
| GET | `/orders/{id}` | Chi tiết đơn |
| PATCH | `/orders/{id}/status` | Đổi trạng thái |
| PATCH | `/orders/{id}/confirm-payment` | Xác nhận đã nhận tiền |
| GET | `/reports/sales?period=day\|month\|quarter\|year&from=&to=` | Số lượng bán & doanh thu theo kỳ |
| GET | `/reports/products?from=&to=` | Báo cáo theo sản phẩm |
| GET | `/reports/categories?from=&to=` | Báo cáo theo danh mục |
| GET | `/reports/inventory?from=&to=` | Nhập – xuất – tồn |
| GET | `/reports/export?type=&from=&to=` | Xuất Excel |
| GET | `/customers` | Danh sách khách hàng |
| PATCH | `/customers/{id}/toggle-active` | Khoá/mở khoá |
| PATCH | `/reviews/{id}/toggle-hidden` | Ẩn review |
| GET/PUT | `/settings` | Cài đặt |
| GET/POST/PUT/DELETE | `/banners`, `/vouchers` | CRUD |

**Gợi ý SQL thống kê theo kỳ (PostgreSQL):**

```sql
SELECT date_trunc('quarter', o.completed_at) AS ky,
       SUM(oi.quantity)                      AS so_luong_ban,
       SUM(oi.line_total)                    AS doanh_thu,
       SUM(oi.line_total - oi.cost_price * oi.quantity) AS loi_nhuan
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
  AND o.completed_at BETWEEN :from AND :to
GROUP BY ky
ORDER BY ky;
```

> Đổi `'quarter'` thành `'day'`, `'month'`, `'year'` cho các kỳ khác.

---

## 7. Danh sách trang (Frontend)

### 7.1. Khách hàng

| Route | Trang |
|---|---|
| `/` | Trang chủ |
| `/login`, `/register` | Đăng nhập, đăng ký |
| `/category/:slug` | Sản phẩm theo danh mục |
| `/search?q=` | Kết quả tìm kiếm |
| `/product/:slug` | Chi tiết sản phẩm |
| `/cart` | Giỏ hàng |
| `/checkout` | Thanh toán |
| `/order-success/:code` | Đặt hàng thành công (hiện QR nếu chuyển khoản) |
| `/account/profile` | Thông tin cá nhân |
| `/account/addresses` | Sổ địa chỉ |
| `/account/orders` | Đơn hàng của tôi |
| `/account/orders/:code` | Chi tiết đơn |

### 7.2. Admin (layout riêng, menu bên trái)

| Route | Trang |
|---|---|
| `/admin` | Dashboard |
| `/admin/products`, `/admin/products/new`, `/admin/products/:id` | Sản phẩm |
| `/admin/categories`, `/admin/brands` | Danh mục, thương hiệu |
| `/admin/stock/receipts`, `/admin/stock/issues`, `/admin/stock/inventory` | Kho |
| `/admin/suppliers` | Nhà cung cấp |
| `/admin/orders`, `/admin/orders/:id` | Đơn hàng |
| `/admin/reports` | Báo cáo (tab: Bán hàng, Sản phẩm, Danh mục, Kho) |
| `/admin/customers` | Khách hàng |
| `/admin/reviews` | Đánh giá |
| `/admin/vouchers`, `/admin/banners` | Khuyến mãi, banner |
| `/admin/settings` | Cài đặt |
| `/admin/ai-marketing` | AI Marketing |

**Thư viện Frontend gợi ý:** Ant Design (bảng, form, menu admin, `DatePicker` chọn ngày/tháng/quý), Recharts (biểu đồ), React Router, Axios + React Query, Zustand (lưu giỏ hàng, user), React Quill (soạn mô tả sản phẩm).

**Thư viện Backend gợi ý (Node.js):** `express`, `prisma` + `@prisma/client`, `zod` (validate), `jsonwebtoken` + `bcrypt` (đăng nhập), `multer` (upload ảnh), `exceljs` (xuất Excel), `node-cron` (huỷ đơn quá hạn), `cors`, `dotenv`, `swagger-ui-express` (tài liệu API), `@google/genai` hoặc `openai` (AI), `nodemon` (tự khởi động lại khi sửa code).

---

## 8. Dữ liệu mẫu cần chuẩn bị

| Dữ liệu | Số lượng | Cách tạo |
|---|---|---|
| Danh mục | 10–15 | Nhập tay |
| Sản phẩm + ảnh + review | 200–500 | Crawl Tiki ("Làm Đẹp – Sức Khỏe") |
| Khách hàng | 50–100 | Script Node.js dùng `@faker-js/faker` (locale tiếng Việt) |
| Đơn hàng | 1.000–2.000, rải đều 6–12 tháng | Script sinh ngẫu nhiên, đủ các trạng thái → báo cáo ngày/tháng/quý có số liệu đẹp |
| Phiếu nhập | 30–50 | Script sinh ngẫu nhiên |
| Tài khoản admin | 1 | `admin@shop.com` / `admin123` (đổi khi nộp) |

---

## 9. Kế hoạch 4 tuần (website + AI Marketing)

> Phải làm cả website lẫn AI trong 1 tháng nên **chỉ làm mục [BẮT BUỘC] trước**, xong mới làm [NÊN CÓ].

| Tuần | Người 1 – Backend | Người 2 – AI (+ hỗ trợ BE) | Người 3 – Frontend |
|---|---|---|---|
| **1** | Dựng Express + Prisma, DB, auth, API danh mục, sản phẩm (CRUD + tìm kiếm), upload ảnh | Crawl Tiki, script import + sinh dữ liệu giả; gọi thử LLM | Layout client + admin; Đăng ký/Đăng nhập, Trang chủ, Danh mục, Tìm kiếm, Chi tiết sản phẩm |
| **2** | API giỏ hàng, đặt hàng, đơn hàng, trạng thái, COD + chuyển khoản (QR), kho nhập/xuất | AI phân tích sản phẩm, sinh nội dung, RAG | Giỏ hàng, Checkout, Đơn hàng của tôi; Admin: CRUD sản phẩm, danh mục |
| **3** | API báo cáo ngày/tháng/quý, dashboard, khách hàng, cài đặt, review | AI lập kế hoạch marketing; API lưu chiến dịch/nội dung | Admin: Đơn hàng, Kho, Dashboard, Báo cáo, Cài đặt; giao diện AI Marketing |
| **4** | Sửa lỗi, mục [NÊN CÓ] (voucher, xuất Excel) | Đánh giá AI, viết báo cáo phần AI | Hoàn thiện UI, responsive; cả nhóm làm báo cáo, slide, quay video demo |

---

## 10. Checklist nghiệm thu website

- [ ] Đăng ký, đăng nhập, đăng xuất hoạt động; phân quyền admin/customer đúng.
- [ ] Chọn danh mục, tìm kiếm theo tên (có dấu và không dấu), lọc, sắp xếp, phân trang.
- [ ] Thêm/sửa/xoá sản phẩm trong giỏ; giỏ hàng giữ nguyên sau khi tải lại trang.
- [ ] Đặt hàng COD thành công.
- [ ] Đặt hàng chuyển khoản hiện đúng QR (số tiền, nội dung = mã đơn); admin xác nhận được thanh toán.
- [ ] Xác nhận đơn thì trừ kho; huỷ đơn thì hoàn kho; không đặt quá tồn kho.
- [ ] Phiếu nhập cộng kho, phiếu xuất trừ kho, có lịch sử biến động.
- [ ] Báo cáo số lượng bán và doanh thu theo ngày, tháng, quý ra số liệu đúng.
- [ ] Dashboard hiển thị đúng số liệu, biểu đồ.
- [ ] Thêm/sửa/xoá (mềm)/ẩn sản phẩm; đổi cài đặt số sản phẩm hiển thị thì website thay đổi theo.
- [ ] Từ trang sản phẩm admin mở được AI Marketing và chạy hết luồng demo.
