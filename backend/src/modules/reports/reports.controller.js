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

export const inventory = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.inventoryPeriod(req.query) });
});

export const exportExcel = asyncHandler(async (req, res) => {
  const buffer = await service.exportExcel(req.query);
  const type = req.query.type || 'sales';
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="report-${type}.xlsx"`,
  );
  res.send(Buffer.from(buffer));
});
