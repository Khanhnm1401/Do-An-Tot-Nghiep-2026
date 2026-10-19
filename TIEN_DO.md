# TIẾN ĐỘ DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> Cập nhật: **19/10/2026** – **Giai đoạn 3** (kho + báo cáo + cài đặt)
>
> Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026

---

## Tóm tắt

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| 1 | Khung website, sản phẩm, giỏ hàng, admin sản phẩm | ✅ |
| 2 | Địa chỉ, đặt hàng COD/CK, VietQR, trừ kho, quản lý đơn | ✅ |
| 3 | Kho nhập-xuất, báo cáo ngày/tháng/quý, settings | ✅ |
| 4 | AI Marketing + RAG | ⏳ Tiếp theo |

---

## Đã làm được

### Giai đoạn 1–2
- Auth, danh mục, tìm kiếm, giỏ hàng, checkout COD/CK, đơn hàng, admin đơn + trừ kho khi xác nhận

### Giai đoạn 3 – mới

#### Backend – Kho
- [x] Schema: `suppliers`, `stock_receipts`, `stock_issues`, `stock_movements`
- [x] Phiếu nhập: cộng tồn + cập nhật giá vốn bình quân gia quyền
- [x] Phiếu xuất (hỏng / trả NCC) + xuất bán tự động khi xác nhận đơn
- [x] Điều chỉnh kiểm kê (bắt buộc lý do)
- [x] Tồn kho + lịch sử biến động
- [x] Nhà cung cấp CRUD cơ bản

#### Backend – Báo cáo & Settings
- [x] Báo cáo doanh thu / SL bán / lợi nhuận theo **ngày | tháng | quý | năm**
- [x] Báo cáo theo sản phẩm, danh mục, phương thức thanh toán
- [x] Admin settings (đã có từ trước) – VietQR đọc `bank_info` từ DB

#### Frontend Admin
- [x] Menu **Kho**: Tồn kho, Phiếu nhập, Phiếu xuất, Lịch sử
- [x] **Báo cáo**: thống kê + biểu đồ (Recharts)
- [x] **Cài đặt**: hiển thị trang chủ, phí ship, cửa hàng, tài khoản ngân hàng

### Tài khoản demo
| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@shop.com` | `admin123` | admin |
| `customer@shop.com` | `123456` | customer |

### Commit giai đoạn 3
- `71911bf` – API quản lý kho
- `7dec929` – API báo cáo theo kỳ
- `69fc053` – UI admin kho
- `f9b975c` – UI báo cáo + cài đặt
- *(commit này)* – cập nhật `TIEN_DO.md`

---

## Chưa làm được

### Website
- [ ] Upload ảnh (multer) – hiện nhập URL
- [ ] Cron tự huỷ đơn CK quá 24 giờ
- [ ] Đánh giá sản phẩm sau đơn completed
- [ ] Voucher, banner CRUD UI
- [ ] Xuất Excel báo cáo
- [ ] Quản lý khách hàng / ẩn review
- [ ] UI sổ địa chỉ riêng trong tài khoản

### AI Marketing (giai đoạn 4)
- [ ] Đổi Docker sang `pgvector/pgvector:pg16`
- [ ] Embedding + RAG trên dữ liệu sản phẩm
- [ ] AI phân tích SP / sinh content FB-TikTok / kế hoạch marketing
- [ ] Dashboard AI Marketing trong admin

---

## Cách chạy

```bash
docker compose up -d
cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev
cd frontend && npm install --legacy-peer-deps && npm run dev
```

- Website: http://localhost:5173  
- Admin kho: http://localhost:5173/admin/stock/inventory  
- Báo cáo: http://localhost:5173/admin/reports  

### Demo nhanh giai đoạn 3
1. Admin → Kho → Phiếu nhập → nhập thêm hàng  
2. Kho → Tồn kho / Lịch sử xem biến động  
3. Báo cáo → chọn tháng/quý → xem biểu đồ (cần có đơn **completed**)

---

## Kế hoạch giai đoạn 4 (đề xuất)

1. Bật pgvector + bảng `product_chunks`  
2. Embedding + RAG retrieve  
3. API AI: phân tích / content / kế hoạch  
4. UI Admin AI Marketing  
