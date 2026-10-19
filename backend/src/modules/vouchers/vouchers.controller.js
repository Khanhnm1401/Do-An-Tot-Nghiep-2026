import * as service from './vouchers.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const list = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.list() });
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.create(req.body) });
});

export const update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.update(req.params.id, req.body) });
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id);
  res.json({ success: true, message: 'Đã xóa voucher' });
});

export const apply = asyncHandler(async (req, res) => {
  const data = await service.applyVoucher(req.body.code, req.body.subtotal);
  res.json({ success: true, data });
});
