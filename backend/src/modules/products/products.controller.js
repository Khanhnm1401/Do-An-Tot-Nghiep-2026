import * as service from './products.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const data = await service.listPublic(req.query);
  res.json({ success: true, data });
});

export const suggest = asyncHandler(async (req, res) => {
  const data = await service.suggest(req.query.q || '');
  res.json({ success: true, data });
});

export const getBySlug = asyncHandler(async (req, res) => {
  const data = await service.getBySlug(req.params.slug);
  res.json({ success: true, data });
});

export const adminList = asyncHandler(async (req, res) => {
  const data = await service.adminList(req.query);
  res.json({ success: true, data });
});

export const getById = asyncHandler(async (req, res) => {
  const data = await service.getById(Number(req.params.id));
  res.json({ success: true, data });
});

export const create = asyncHandler(async (req, res) => {
  const data = await service.create(req.body, req.user?.id);
  res.status(201).json({ success: true, data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.update(Number(req.params.id), req.body, req.user?.id);
  res.json({ success: true, data });
});

export const remove = asyncHandler(async (req, res) => {
  await service.softDelete(Number(req.params.id));
  res.json({ success: true, message: 'Đã xóa sản phẩm' });
});

export const restore = asyncHandler(async (req, res) => {
  const data = await service.restore(Number(req.params.id));
  res.json({ success: true, data, message: 'Đã khôi phục sản phẩm' });
});

export const toggleActive = asyncHandler(async (req, res) => {
  const data = await service.toggleActive(Number(req.params.id));
  res.json({ success: true, data });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await service.toggleFeatured(Number(req.params.id));
  res.json({ success: true, data });
});
