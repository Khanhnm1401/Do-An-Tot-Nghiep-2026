import * as service from './marketing.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const analyze = asyncHandler(async (req, res) => {
  const data = await service.analyzeProduct(req.user.id, req.body);
  res.json({ success: true, data });
});

export const generateContent = asyncHandler(async (req, res) => {
  const data = await service.generateContent(req.user.id, req.body);
  res.json({ success: true, data });
});

export const plan = asyncHandler(async (req, res) => {
  const data = await service.marketingPlan(req.user.id, req.body);
  res.json({ success: true, data });
});

export const listCampaigns = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listCampaigns(req.query) });
});

export const getCampaign = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getCampaign(req.params.id) });
});

export const saveContent = asyncHandler(async (req, res) => {
  const data = await service.saveContent(req.body);
  res.status(req.body.id ? 200 : 201).json({ success: true, data });
});

export const listContents = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.listContents(req.query) });
});

export const history = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.history(req.query) });
});

export const stats = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.stats() });
});

export const reindex = asyncHandler(async (req, res) => {
  const data = await service.reindex(req.body.productId);
  res.json({ success: true, data });
});

export const compareRag = asyncHandler(async (req, res) => {
  const data = await service.compareRag(req.user.id, req.body);
  res.json({ success: true, data });
});

export const aiStatus = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.getAiStatus() });
});

export const suggestAssets = asyncHandler(async (req, res) => {
  const data = await service.suggestAssets(req.user.id, req.body);
  res.json({ success: true, data });
});

export const applyVoucherSuggestion = asyncHandler(async (req, res) => {
  const data = await service.applySuggestedVoucher(req.body);
  res.status(201).json({ success: true, data });
});

export const applyBannerSuggestion = asyncHandler(async (req, res) => {
  const data = await service.applySuggestedBanner(req.body);
  res.status(201).json({ success: true, data });
});
