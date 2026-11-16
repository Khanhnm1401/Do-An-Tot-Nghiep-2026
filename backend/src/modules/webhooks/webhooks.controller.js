import { asyncHandler } from '../../utils/asyncHandler.js';
import { confirmPaymentByTransfer } from '../orders/orders.service.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

const assertWebhookSecret = (req) => {
  const secret = env.webhookSecret;
  if (!secret) {
    throw new ApiError(
      503,
      'WEBHOOK_SECRET chưa được cấu hình — từ chối mọi webhook',
    );
  }
  const header =
    req.headers['x-webhook-secret'] ||
    req.headers['authorization']?.replace(/^Apikey\s+/i, '') ||
    req.query.secret;
  if (!header || header !== secret) {
    throw new ApiError(401, 'Webhook secret không hợp lệ');
  }
};

/** SePay: https://docs.sepay.vn – body có content, transferAmount */
export const sepay = asyncHandler(async (req, res) => {
  assertWebhookSecret(req);
  const content = req.body.content || req.body.description || '';
  const amount = req.body.transferAmount ?? req.body.amount;
  const result = await confirmPaymentByTransfer({
    content,
    amount,
    source: 'SePay',
  });
  res.json({ success: true, data: result });
});

/** Casso: webhook có description / amount */
export const casso = asyncHandler(async (req, res) => {
  assertWebhookSecret(req);
  const payload = req.body.data || req.body;
  const content = payload.description || payload.content || '';
  const amount = payload.amount ?? payload.transferAmount;
  const result = await confirmPaymentByTransfer({
    content,
    amount,
    source: 'Casso',
  });
  res.json({ success: true, data: result });
});

/** Test thủ công: POST { content: "CK DH000001", amount: 310000 } */
export const manualBank = asyncHandler(async (req, res) => {
  assertWebhookSecret(req);
  const result = await confirmPaymentByTransfer({
    content: req.body.content || '',
    amount: req.body.amount,
    source: 'manual',
  });
  res.json({ success: true, data: result });
});
