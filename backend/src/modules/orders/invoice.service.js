import PDFDocument from 'pdfkit';
import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

const money = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(n) || 0);

export const buildInvoicePdf = async ({ code, userId, isAdmin }) => {
  const order = await prisma.order.findFirst({
    where: isAdmin ? { code } : { code, userId },
    include: { items: true, user: true },
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');

  const store = await prisma.setting.findUnique({ where: { key: 'store_info' } });
  const info = store?.value || {};

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));

  const done = new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(18).text(info.name || 'GlowSkin Beauty', { align: 'left' });
  doc.fontSize(10).fillColor('#555');
  doc.text(info.address || '');
  doc.text(`Hotline: ${info.hotline || ''} · ${info.email || ''}`);
  doc.moveDown();
  doc.fillColor('#000').fontSize(16).text('HOÁ ĐƠN BÁN HÀNG', { align: 'center' });
  doc.moveDown();
  doc.fontSize(11);
  doc.text(`Mã đơn: ${order.code}`);
  doc.text(`Ngày: ${new Date(order.createdAt).toLocaleString('vi-VN')}`);
  doc.text(`Khách: ${order.receiverName} · ${order.phone}`);
  doc.text(`Địa chỉ: ${order.address}`);
  doc.text(`Thanh toán: ${order.paymentMethod} · ${order.paymentStatus}`);
  doc.text(`Trạng thái: ${order.status}`);
  doc.moveDown();

  doc.font('Helvetica-Bold');
  doc.text('Sản phẩm', 50, doc.y, { continued: false });
  doc.moveDown(0.5);
  doc.font('Helvetica');

  for (const item of order.items) {
    doc.text(
      `${item.productName}  x${item.quantity}  ·  ${money(item.price)}  =  ${money(item.lineTotal)}`,
    );
  }

  doc.moveDown();
  doc.text(`Tạm tính: ${money(order.subtotal)}`);
  doc.text(`Phí ship: ${money(order.shippingFee)}`);
  doc.text(`Giảm giá: ${money(order.discount)}`);
  doc.font('Helvetica-Bold').fontSize(13).text(`Tổng cộng: ${money(order.total)}`);
  doc.font('Helvetica').fontSize(10).fillColor('#666');
  doc.moveDown();
  doc.text('Cảm ơn quý khách đã mua hàng tại GlowSkin!', { align: 'center' });

  doc.end();
  return done;
};
