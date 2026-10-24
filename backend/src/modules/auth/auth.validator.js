import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự'),
    email: z.string().email('Email không hợp lệ'),
    phone: z.string().min(9, 'Số điện thoại không hợp lệ').optional(),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
  }),
});

export const googleLoginSchema = z.object({
  body: z.object({
    idToken: z.string().min(10, 'Thiếu idToken Google'),
  }),
});
