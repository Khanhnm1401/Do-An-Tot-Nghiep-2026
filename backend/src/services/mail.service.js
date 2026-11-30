import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporterPromise = null;

/** true khi đã cấu hình SMTP thật — false = Ethereal/dev, mail không tới Gmail thật */
export const isSmtpConfigured = () =>
  Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

const hasSmtp = () => isSmtpConfigured();

async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  transporterPromise = (async () => {
    if (hasSmtp()) {
      return nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.port === 465,
        auth: { user: env.smtp.user, pass: env.smtp.pass },
      });
    }

    // Dev fallback: Ethereal test inbox (không cần cấu hình SMTP)
    const testAccount = await nodemailer.createTestAccount();
    console.warn(
      '[mail] Chưa cấu hình SMTP — dùng Ethereal test account. Xem preview URL trong log.',
    );
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  })();

  return transporterPromise;
}

export async function sendMail({ to, subject, html, text }) {
  if (!to) {
    console.warn('[mail] Bỏ qua: thiếu người nhận');
    return { skipped: true };
  }

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: env.smtp.from || `"GlowSkin" <noreply@glowskin.vn>`,
      to,
      subject,
      text: text || subject,
      html,
    });

    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) {
      console.log(`[mail] Preview: ${preview}`);
    }
    console.log(`[mail] Đã gửi → ${to} | ${subject}`);
    return { messageId: info.messageId, preview };
  } catch (err) {
    console.error('[mail] Gửi thất bại:', err.message);
    // Không làm vỡ flow nghiệp vụ nếu mail lỗi
    return { error: err.message };
  }
}

const money = (n) =>
  Number(n || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
  returned: 'Trả hàng',
};

export function orderCreatedEmailHtml(order) {
  const items = (order.items || [])
    .map(
      (i) =>
        `<li>${i.productName} × ${i.quantity} — <strong>${money(i.lineTotal)}</strong></li>`,
    )
    .join('');

  const payNote =
    order.paymentMethod === 'bank_transfer'
      ? `<p>Vui lòng chuyển khoản đúng nội dung <strong>${order.code}</strong>. Quét VietQR trên trang đơn hàng nếu cần.</p>`
      : `<p>Thanh toán khi nhận hàng (COD).</p>`;

  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#3d2c28">
    <h2 style="color:#8b6358">GlowSkin — Đặt hàng thành công</h2>
    <p>Xin chào <strong>${order.receiverName || order.user?.fullName || 'bạn'}</strong>,</p>
    <p>Đơn <strong>${order.code}</strong> đã được ghi nhận.</p>
    <ul>${items}</ul>
    <p>Phí ship: ${money(order.shippingFee)} · Giảm: ${money(order.discount)} · <strong>Tổng: ${money(order.total)}</strong></p>
    <p>Giao tới: ${order.address}<br/>SĐT: ${order.phone}</p>
    ${payNote}
    <p><a href="${env.clientUrl}/account/orders/${order.code}" style="color:#a67c6d">Xem đơn hàng</a></p>
    <hr style="border:none;border-top:1px solid #ede4dc"/>
    <p style="font-size:12px;color:#7a655c">Email tự động từ GlowSkin Beauty.</p>
  </div>`;
}

export function orderStatusEmailHtml(order, fromStatus) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#3d2c28">
    <h2 style="color:#8b6358">GlowSkin — Cập nhật đơn ${order.code}</h2>
    <p>Xin chào <strong>${order.receiverName || order.user?.fullName || 'bạn'}</strong>,</p>
    <p>Trạng thái đơn đổi từ
      <em>${STATUS_LABEL[fromStatus] || fromStatus}</em>
      → <strong>${STATUS_LABEL[order.status] || order.status}</strong>.
    </p>
    <p>Tổng tiền: <strong>${money(order.total)}</strong></p>
    <p><a href="${env.clientUrl}/account/orders/${order.code}" style="color:#a67c6d">Xem chi tiết đơn</a></p>
  </div>`;
}

export function resetPasswordEmailHtml({ fullName, resetUrl }) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#3d2c28">
    <h2 style="color:#8b6358">GlowSkin — Đặt lại mật khẩu</h2>
    <p>Xin chào <strong>${fullName || 'bạn'}</strong>,</p>
    <p>Bạn vừa yêu cầu đặt lại mật khẩu. Nhấn nút bên dưới (hiệu lực <strong>30 phút</strong>):</p>
    <p style="margin:24px 0">
      <a href="${resetUrl}"
         style="background:#a67c6d;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
        Đặt lại mật khẩu
      </a>
    </p>
    <p style="font-size:13px;color:#7a655c">Nếu không phải bạn, hãy bỏ qua email này.</p>
    <p style="font-size:12px;word-break:break-all;color:#7a655c">${resetUrl}</p>
  </div>`;
}

export function verifyEmailHtml({ fullName, verifyUrl }) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#3d2c28">
    <h2 style="color:#8b6358">GlowSkin — Xác minh email</h2>
    <p>Xin chào <strong>${fullName || 'bạn'}</strong>,</p>
    <p>Cảm ơn bạn đã đăng ký. Nhấn nút bên dưới để kích hoạt tài khoản (hiệu lực <strong>24 giờ</strong>):</p>
    <p style="margin:24px 0">
      <a href="${verifyUrl}"
         style="background:#a67c6d;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
        Xác minh email
      </a>
    </p>
    <p style="font-size:13px;color:#7a655c">Nếu không phải bạn, hãy bỏ qua email này.</p>
    <p style="font-size:12px;word-break:break-all;color:#7a655c">${verifyUrl}</p>
  </div>`;
}
