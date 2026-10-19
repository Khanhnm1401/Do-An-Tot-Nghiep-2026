import * as service from './reports.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const sales = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.salesByPeriod(req.query) });
});

export const products = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.salesByProduct(req.query) });
});

export const categories = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.salesByCategory(req.query) });
});

export const payments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.paymentMethodStats(req.query) });
});
