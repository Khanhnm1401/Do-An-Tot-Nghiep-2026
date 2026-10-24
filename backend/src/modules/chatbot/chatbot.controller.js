import * as service from './chatbot.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const ask = asyncHandler(async (req, res) => {
  const data = await service.ask(req.body);
  res.json({ success: true, data });
});
