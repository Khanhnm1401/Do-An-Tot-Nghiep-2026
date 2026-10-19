import { z } from 'zod';

const addressBody = z.object({
  receiverName: z.string().min(2, 'Họ tên người nhận tối thiểu 2 ký tự'),
  phone: z.string().min(9, 'Số điện thoại không hợp lệ'),
  province: z.string().min(1, 'Vui lòng nhập tỉnh/thành'),
  district: z.string().min(1, 'Vui lòng nhập quận/huyện'),
  ward: z.string().min(1, 'Vui lòng nhập phường/xã'),
  street: z.string().min(1, 'Vui lòng nhập địa chỉ'),
  isDefault: z.boolean().optional(),
});

export const createAddressSchema = z.object({ body: addressBody });
export const updateAddressSchema = z.object({
  body: addressBody.partial(),
  params: z.object({ id: z.string() }),
});
