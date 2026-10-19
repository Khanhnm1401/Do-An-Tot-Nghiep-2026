import * as service from './home.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getHome = asyncHandler(async (_req, res) => {
  const data = await service.getHome();
  res.json({ success: true, data });
});
