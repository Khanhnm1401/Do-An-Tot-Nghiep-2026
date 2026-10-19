import * as service from './stock.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const listSuppliers = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.listSuppliers() });
});

export const createSupplier = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.createSupplier(req.body) });
});

export const listInventory = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listInventory(req.query) });
});

export const listReceipts = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listReceipts(req.query) });
});

export const getReceipt = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getReceipt(Number(req.params.id)) });
});

export const createReceipt = asyncHandler(async (req, res) => {
  const data = await service.createReceipt(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

export const listIssues = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listIssues(req.query) });
});

export const createIssue = asyncHandler(async (req, res) => {
  const data = await service.createIssue(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

export const adjust = asyncHandler(async (req, res) => {
  const data = await service.adjustStock(req.user.id, req.body);
  res.json({ success: true, data });
});

export const listMovements = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listMovements(req.query) });
});
