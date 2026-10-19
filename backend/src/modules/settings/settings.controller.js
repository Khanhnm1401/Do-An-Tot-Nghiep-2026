import * as service from './settings.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getPublic = asyncHandler(async (_req, res) => {
  const data = await service.getPublic();
  res.json({ success: true, data });
});

export const getAll = asyncHandler(async (_req, res) => {
  const data = await service.getAll();
  res.json({ success: true, data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await service.upsertMany(req.body);
  res.json({ success: true, data });
});
