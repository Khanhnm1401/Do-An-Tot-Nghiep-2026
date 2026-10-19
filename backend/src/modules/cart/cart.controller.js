import * as service from './cart.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.getCart(req.user.id) });
});

export const addItem = asyncHandler(async (req, res) => {
  const data = await service.addItem(
    req.user.id,
    Number(req.body.productId),
    Number(req.body.quantity) || 1,
  );
  res.status(201).json({ success: true, data });
});

export const updateItem = asyncHandler(async (req, res) => {
  const data = await service.updateItem(
    req.user.id,
    Number(req.params.productId),
    Number(req.body.quantity),
  );
  res.json({ success: true, data });
});

export const removeItem = asyncHandler(async (req, res) => {
  const data = await service.removeItem(req.user.id, Number(req.params.productId));
  res.json({ success: true, data });
});

export const clearCart = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.clearCart(req.user.id) });
});

export const mergeCart = asyncHandler(async (req, res) => {
  const data = await service.mergeCart(req.user.id, req.body.items || []);
  res.json({ success: true, data });
});
