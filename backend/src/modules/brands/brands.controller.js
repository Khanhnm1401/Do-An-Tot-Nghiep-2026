import * as service from './brands.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/** Public storefront — ẩn brand không còn SP đang bán */
export const listPublic = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.list({ onlyWithProducts: true }) });
});

/** Admin — giữ đủ brand kể cả 0 SP */
export const list = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.list() });
});

export const getById = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getById(req.params.id) });
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.create(req.body) });
});

export const update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.update(Number(req.params.id), req.body) });
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(Number(req.params.id));
  res.json({ success: true, message: 'Đã xóa thương hiệu' });
});
