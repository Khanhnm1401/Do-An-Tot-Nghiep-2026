import * as service from './orders.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const data = await service.createOrder(req.user.id, req.body, req.user);
  res.status(201).json({ success: true, data });
});

export const myOrders = asyncHandler(async (req, res) => {
  const data = await service.myOrders(req.user.id, req.query);
  res.json({ success: true, data });
});

export const getMine = asyncHandler(async (req, res) => {
  const data = await service.getByCodeForUser(req.user.id, req.params.code);
  res.json({ success: true, data });
});

export const cancel = asyncHandler(async (req, res) => {
  const data = await service.cancelByCustomer(
    req.user.id,
    req.params.code,
    req.body.reason,
  );
  res.json({ success: true, data });
});

export const notifyPaid = asyncHandler(async (req, res) => {
  const data = await service.notifyPaid(req.user.id, req.params.code);
  res.json({ success: true, data });
});

export const adminList = asyncHandler(async (req, res) => {
  const data = await service.adminList(req.query);
  res.json({ success: true, data });
});

export const adminGet = asyncHandler(async (req, res) => {
  const data = await service.adminGetById(Number(req.params.id));
  res.json({ success: true, data });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const data = await service.updateStatus(req.user.id, Number(req.params.id), req.body);
  res.json({ success: true, data });
});

export const confirmPayment = asyncHandler(async (req, res) => {
  const data = await service.confirmPayment(req.user.id, Number(req.params.id));
  res.json({ success: true, data });
});

export const invoicePdf = asyncHandler(async (req, res) => {
  const { buildInvoicePdf } = await import('./invoice.service.js');
  const isAdmin = req.user.role === 'admin';
  const buffer = await buildInvoicePdf({
    code: req.params.code,
    userId: req.user.id,
    isAdmin,
  });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="invoice-${req.params.code}.pdf"`,
  );
  res.send(buffer);
});
