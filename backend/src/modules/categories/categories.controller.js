import * as service from './categories.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const listTree = asyncHandler(async (_req, res) => {
  const data = await service.listTree();
  res.json({ success: true, data });
});

export const adminList = asyncHandler(async (_req, res) => {
  const data = await service.adminList();
  res.json({ success: true, data });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.create(req.body);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.update(Number(req.params.id), req.body);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(Number(req.params.id));
  res.json({ success: true, message: 'Đã xóa danh mục' });
});
