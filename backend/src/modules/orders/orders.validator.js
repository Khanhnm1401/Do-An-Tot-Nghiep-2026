import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    receiverName: z.string().min(2),
    phone: z.string().min(9),
    address: z.string().min(5),
    note: z.string().optional(),
    paymentMethod: z.enum(['cod', 'bank_transfer']),
    addressId: z.number().optional(),
    voucherCode: z.string().optional(),
  }),
});

export const cancelOrderSchema = z.object({
  body: z.object({
    reason: z.string().min(1, 'Vui lòng nhập lý do huỷ').optional(),
  }),
  params: z.object({ code: z.string() }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'confirmed', 'shipping', 'completed', 'cancelled', 'returned']),
    note: z.string().optional(),
    cancelReason: z.string().optional(),
  }),
  params: z.object({ id: z.string() }),
});
