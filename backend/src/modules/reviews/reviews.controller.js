import * as service from './reviews.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const data = await service.createReview(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

export const eligibility = asyncHandler(async (req, res) => {
  const data = await service.getEligibility(req.user.id, req.params.productId);
  res.json({ success: true, data });
});

export const listByProduct = asyncHandler(async (req, res) => {
  const data = await service.listByProduct(req.params.productId, req.query);
  res.json({ success: true, data });
});

export const adminList = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.adminList(req.query) });
});

export const toggleHidden = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.toggleHidden(req.params.id) });
});
