import * as service from './customers.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.list(req.query) });
});

export const toggleActive = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.toggleActive(req.params.id) });
});

export const orders = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getOrders(req.params.id) });
});
