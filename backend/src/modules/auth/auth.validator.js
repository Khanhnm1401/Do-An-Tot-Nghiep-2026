import { z } from 'zod';
import { PASSWORD_MIN_LENGTH, passwordTooShortMessage } from '../../constants/password.js';

export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự'),
    email: z.string().email('Email không hợp lệ'),
    phone: z.string().min(9, 'Số điện thoại không hợp lệ').optional(),
    password: z.string().min(PASSWORD_MIN_LENGTH, passwordTooShortMessage),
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

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(20, 'Token không hợp lệ'),
    password: z.string().min(PASSWORD_MIN_LENGTH, passwordTooShortMessage),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(20, 'Token không hợp lệ'),
  }),
});

export const resendVerificationSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().optional(),
    newPassword: z.string().min(PASSWORD_MIN_LENGTH, passwordTooShortMessage),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự'),
    phone: z
      .union([
        z.literal(''),
        z.string().trim().min(9, 'Số điện thoại không hợp lệ').max(15),
      ])
      .optional(),
  }),
});
