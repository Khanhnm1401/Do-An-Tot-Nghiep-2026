import * as service from './dashboard.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getStats = asyncHandler(async (_req, res) => {
  const data = await service.getStats();
  res.json({ success: true, data });
});
