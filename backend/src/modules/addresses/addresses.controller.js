import * as service from './addresses.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.list(req.user.id) });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.create(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.update(req.user.id, Number(req.params.id), req.body);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(req.user.id, Number(req.params.id));
  res.json({ success: true, message: 'Đã xóa địa chỉ' });
});
