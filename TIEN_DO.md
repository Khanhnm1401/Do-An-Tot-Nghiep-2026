# TIẾN ĐỘ DỰ ÁN – WEBSITE TMĐT + AI MARKETING

> Cập nhật: **19/10/2026** – **Giai đoạn 2** (đặt hàng + thanh toán COD/chuyển khoản)
>
> Repo: https://github.com/Khanhnm1401/Do-An-Tot-Nghiep-2026

---

## Tóm tắt

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| 1 | Khung website, sản phẩm, giỏ hàng, admin sản phẩm | ✅ Xong |
| 2 | Địa chỉ, đặt hàng COD/CK, VietQR, trừ kho, quản lý đơn | ✅ Xong |
| 3 | Kho nhập-xuất, báo cáo ngày/tháng/quý, settings | ⏳ Tiếp theo |
| 4 | AI Marketing + RAG | ⏳ Chưa |

---

## Đã làm được

### Giai đoạn 1 (giữ nguyên)
- Auth, danh mục, tìm kiếm không dấu, chi tiết SP, giỏ hàng, admin CRUD sản phẩm/danh mục, dashboard cơ bản

### Giai đoạn 2 – mới

#### Backend
- [x] API sổ địa chỉ `GET/POST/PUT/DELETE /api/addresses`
- [x] Đặt hàng `POST /api/orders` (COD / `bank_transfer`)
- [x] Đơn của tôi `GET /api/orders/my`, chi tiết `GET /api/orders/:code`
- [x] Huỷ đơn (pending) `POST /api/orders/:code/cancel`
- [x] Báo đã chuyển khoản `POST /api/orders/:code/paid-notify`
- [x] VietQR URL theo mã đơn + số tiền
- [x] Admin: danh sách / chi tiết đơn, xác nhận tiền, đổi trạng thái
- [x] Trừ tồn kho khi **xác nhận** đơn; hoàn kho khi huỷ/hoàn sau khi đã xác nhận
- [x] Bảng `order_status_history` + timeline
- [x] Phí ship / miễn phí ship lấy từ `settings`

#### Frontend
- [x] Checkout: địa chỉ (chọn sổ hoặc nhập), COD / chuyển khoản, tính phí ship
- [x] Trang đặt thành công + hiện QR (đơn CK)
- [x] Đơn hàng của tôi (tab trạng thái, huỷ, chi tiết + timeline)
- [x] Admin → Đơn hàng: lọc, xác nhận tiền, chuyển trạng thái

### Tài khoản demo
| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@shop.com` | `admin123` | admin |
| `customer@shop.com` | `123456` | customer |

### Commit giai đoạn 2
- `8f79214` – API sổ địa chỉ
- `8390e65` – API đặt hàng / QR / trừ kho
- `41e1a08` – Giao diện checkout + đơn hàng
- *(commit này)* – cập nhật `TIEN_DO.md`

---

## Chưa làm được

### Admin / nghiệp vụ
- [ ] Kho: phiếu nhập / xuất / điều chỉnh / lịch sử biến động
- [ ] Báo cáo bán hàng ngày / tháng / quý / năm, xuất Excel
- [ ] CRUD banner, voucher, settings UI đầy đủ
- [ ] Upload ảnh (multer) – hiện nhập URL
- [ ] Quản lý khách hàng, ẩn review
- [ ] Cron tự huỷ đơn CK quá 24 giờ
- [ ] UI sổ địa chỉ riêng trong tài khoản (API đã có, checkout đã dùng)

### AI Marketing
- [ ] Module AI, RAG, pgvector, Gemini…
- [ ] Phân tích SP / sinh content / kế hoạch marketing

### Khác
- [ ] Đánh giá sản phẩm sau khi đơn completed
- [ ] Biểu đồ dashboard chi tiết
- [ ] Đổi Docker sang `pgvector` khi làm AI

---

## Cách chạy

```bash
docker compose up -d
cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev
cd frontend && npm install --legacy-peer-deps && npm run dev
```

- Website: http://localhost:5173  
- API: http://localhost:5000/api/health  

### Demo nhanh giai đoạn 2
1. Đăng nhập `customer@shop.com` / `123456`
2. Thêm sản phẩm vào giỏ → Thanh toán → chọn COD hoặc chuyển khoản
3. Nếu CK: quét QR / bấm “Tôi đã chuyển khoản”
4. Đăng nhập admin → Đơn hàng → xác nhận tiền (nếu CK) → Xác nhận → Đang giao → Hoàn thành

---

## Kế hoạch giai đoạn 3 (đề xuất)

1. Phiếu nhập kho + tồn kho / cảnh báo  
2. Báo cáo số lượng bán & doanh thu theo ngày/tháng/quý  
3. Trang Settings admin (phí ship, số SP hiển thị, bank info)  
4. (Tuỳ chọn) Cron huỷ đơn CK quá hạn  
