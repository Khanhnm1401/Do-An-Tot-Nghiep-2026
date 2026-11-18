/** Độ dài tối thiểu mật khẩu (đăng ký / đổi / reset) — đồng bộ backend. */
export const PASSWORD_MIN_LENGTH = 8;

export const passwordRules = [
  { required: true, message: 'Nhập mật khẩu' },
  {
    min: PASSWORD_MIN_LENGTH,
    message: `Tối thiểu ${PASSWORD_MIN_LENGTH} ký tự`,
  },
];
