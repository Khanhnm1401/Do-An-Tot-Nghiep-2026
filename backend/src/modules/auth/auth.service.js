import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import {
  isSmtpConfigured,
  resetPasswordEmailHtml,
  sendMail,
  verifyEmailHtml,
} from '../../services/mail.service.js';
import {
  PASSWORD_MIN_LENGTH,
  passwordTooShortMessage,
} from '../../constants/password.js';

const googleClient = env.googleClientId
  ? new OAuth2Client(env.googleClientId)
  : null;

const publicUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  gender: user.gender,
  birthday: user.birthday,
  avatarUrl: user.avatarUrl,
  emailVerified: Boolean(user.emailVerified),
  createdAt: user.createdAt,
});

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const hashToken = (raw) =>
  crypto.createHash('sha256').update(raw).digest('hex');

const createEmailVerification = async (user) => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.emailVerificationToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  await prisma.emailVerificationToken.create({
    data: { userId: user.id, tokenHash, expiresAt },
  });

  const verifyUrl = `${env.clientUrl}/verify-email?token=${rawToken}`;
  const mailResult = await sendMail({
    to: user.email,
    subject: `[GlowSkin] Xác minh email`,
    html: verifyEmailHtml({ fullName: user.fullName, verifyUrl }),
    text: `Xác minh email: ${verifyUrl}`,
  });

  console.log(`[auth] Verify link (dev): ${verifyUrl}`);
  return { verifyUrl, mailResult };
};

export const register = async ({ fullName, email, phone, password }) => {
  const normalized = String(email || '').trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: normalized } });
  if (exists) throw new ApiError(409, 'Email đã được sử dụng');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      fullName,
      email: normalized,
      phone,
      passwordHash,
      role: 'customer',
      emailVerified: false,
    },
  });

  const { verifyUrl, mailResult } = await createEmailVerification(user);
  const smtpReady = isSmtpConfigured();
  const mailOk = Boolean(mailResult?.messageId);
  // Dev/local: luôn trả link dự phòng (Brevo có thể nhận SMTP nhưng Gmail chưa thấy thư)
  const exposeLink = !smtpReady || !mailOk || process.env.NODE_ENV !== 'production';

  // Không cấp JWT trước khi xác minh email
  return {
    user: publicUser(user),
    requiresEmailVerification: true,
    message: mailOk
      ? 'Đăng ký thành công. Kiểm tra hộp thư (và Spam). Nếu không thấy, dùng link xác minh trên form.'
      : 'Đăng ký thành công nhưng gửi mail lỗi — dùng link xác minh trên form.',
    ...(exposeLink ? { devVerifyUrl: verifyUrl } : {}),
  };
};

export const login = async ({ email, password }) => {
  const normalized = String(email || '').trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');
  if (!user.isActive) throw new ApiError(403, 'Tài khoản đã bị khóa');
  if (!user.passwordHash) {
    throw new ApiError(401, 'Tài khoản này dùng đăng nhập Google');
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');

  if (!user.emailVerified) {
    throw new ApiError(
      403,
      'Email chưa xác minh. Kiểm tra hộp thư hoặc gửi lại link xác minh.',
    );
  }

  return { user: publicUser(user), token: signToken(user) };
};

export const loginWithGoogle = async ({ idToken }) => {
  if (!env.googleClientId || !googleClient) {
    throw new ApiError(
      503,
      'Chưa cấu hình GOOGLE_CLIENT_ID trên server',
    );
  }
  if (!idToken) throw new ApiError(400, 'Thiếu idToken từ Google');

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Token Google không hợp lệ');
  }

  if (payload.email_verified !== true) {
    throw new ApiError(401, 'Email Google chưa được xác minh');
  }

  const googleId = payload.sub;
  const email = payload.email?.toLowerCase();
  const fullName = payload.name || email?.split('@')[0] || 'Khách Google';
  const avatarUrl = payload.picture || null;

  if (!email) throw new ApiError(400, 'Google không trả về email');

  let isNewUser = false;
  let user = await prisma.user.findUnique({ where: { googleId } });

  if (user) {
    if (!user.isActive) throw new ApiError(403, 'Tài khoản đã bị khóa');
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        avatarUrl: avatarUrl || user.avatarUrl,
        fullName: user.fullName || fullName,
      },
    });
  } else {
    const byEmail = await prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      if (!byEmail.isActive) throw new ApiError(403, 'Tài khoản đã bị khóa');
      // Chặn chiếm tài khoản: không gắn Google vào account đã có mật khẩu
      if (byEmail.passwordHash && !byEmail.googleId) {
        throw new ApiError(
          409,
          'Email này đã đăng ký bằng mật khẩu. Hãy đăng nhập bằng mật khẩu (sau khi xác minh email nếu cần).',
        );
      }
      if (byEmail.googleId && byEmail.googleId !== googleId) {
        throw new ApiError(409, 'Email đã liên kết Google khác');
      }
      user = await prisma.user.update({
        where: { id: byEmail.id },
        data: {
          googleId,
          emailVerified: true,
          avatarUrl: avatarUrl || byEmail.avatarUrl,
          fullName: byEmail.fullName || fullName,
        },
      });
    } else {
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          email,
          fullName,
          googleId,
          avatarUrl,
          role: 'customer',
          passwordHash: null,
          emailVerified: true,
        },
      });
    }
  }

  return { user: publicUser(user), token: signToken(user), isNewUser };
};

export const verifyEmail = async ({ token }) => {
  if (!token) throw new ApiError(400, 'Thiếu token xác minh');

  const tokenHash = hashToken(token);
  const row = await prisma.emailVerificationToken.findFirst({
    where: { tokenHash, usedAt: null },
    include: { user: true },
  });

  if (!row || row.expiresAt < new Date()) {
    throw new ApiError(400, 'Link xác minh không hợp lệ hoặc đã hết hạn');
  }

  const user = await prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    });
    return tx.user.update({
      where: { id: row.userId },
      data: { emailVerified: true },
    });
  });

  return {
    user: publicUser(user),
    token: signToken(user),
    message: 'Email đã xác minh. Bạn đã đăng nhập.',
  };
};

export const resendVerification = async ({ email }) => {
  const normalized = String(email || '').trim().toLowerCase();

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user || !user.isActive || user.emailVerified || !user.passwordHash) {
    return {
      message:
        'Nếu email tồn tại và chưa xác minh, chúng tôi đã gửi lại link xác minh.',
    };
  }

  const { verifyUrl, mailResult } = await createEmailVerification(user);
  const mailOk = Boolean(mailResult?.messageId);
  const exposeLink =
    !isSmtpConfigured() || !mailOk || process.env.NODE_ENV !== 'production';

  return {
    message: mailOk
      ? 'Đã gửi lại email xác minh. Kiểm tra hộp thư + Spam; nếu không thấy, dùng link trên form.'
      : 'Gửi mail lỗi — dùng link xác minh trên form.',
    ...(exposeLink ? { devVerifyUrl: verifyUrl } : {}),
  };
};

export const me = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'Không tìm thấy người dùng');
  return {
    ...publicUser(user),
    hasPassword: Boolean(user.passwordHash),
  };
};

/** Đổi MK khi đã đăng nhập. Account Google-only (chưa có MK) chỉ cần newPassword. */
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  if (!newPassword || newPassword.length < PASSWORD_MIN_LENGTH) {
    throw new ApiError(400, passwordTooShortMessage);
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) throw new ApiError(404, 'Không tìm thấy người dùng');

  if (user.passwordHash) {
    if (!currentPassword) {
      throw new ApiError(400, 'Vui lòng nhập mật khẩu hiện tại');
    }
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) throw new ApiError(401, 'Mật khẩu hiện tại không đúng');
    const same = await bcrypt.compare(newPassword, user.passwordHash);
    if (same) throw new ApiError(400, 'Mật khẩu mới phải khác mật khẩu hiện tại');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, emailVerified: true },
  });

  return {
    message: user.passwordHash
      ? 'Đã đổi mật khẩu thành công'
      : 'Đã đặt mật khẩu — bạn có thể đăng nhập bằng email lần sau',
    hasPassword: true,
  };
};

/** Luôn trả message giống nhau để tránh dò email */
export const forgotPassword = async ({ email }) => {
  const normalized = String(email || '').trim().toLowerCase();
  const generic = {
    message:
      'Nếu email tồn tại, chúng tôi đã gửi link đặt lại mật khẩu. Kiểm tra hộp thư (và spam).',
  };

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user || !user.isActive || !user.passwordHash) return generic;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt },
  });

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  await sendMail({
    to: user.email,
    subject: `[GlowSkin] Đặt lại mật khẩu`,
    html: resetPasswordEmailHtml({ fullName: user.fullName, resetUrl }),
    text: `Đặt lại mật khẩu: ${resetUrl}`,
  });

  if (process.env.NODE_ENV !== 'production') {
    console.log(`[auth] Reset link (dev): ${resetUrl}`);
  }

  return generic;
};

export const updateProfile = async (userId, { fullName, phone }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'Không tìm thấy người dùng');

  const nextPhone =
    phone === undefined || phone === null || phone === ''
      ? null
      : String(phone).trim();

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      fullName: String(fullName).trim(),
      phone: nextPhone,
    },
  });
  return publicUser(updated);
};

export const resetPassword = async ({ token, password }) => {
  if (!token || !password) throw new ApiError(400, 'Thiếu token hoặc mật khẩu mới');
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new ApiError(400, passwordTooShortMessage);
  }

  const tokenHash = hashToken(token);
  const row = await prisma.passwordResetToken.findFirst({
    where: { tokenHash, usedAt: null },
    include: { user: true },
  });

  if (!row || row.expiresAt < new Date()) {
    throw new ApiError(400, 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: row.userId },
      data: { passwordHash, emailVerified: true },
    }),
    prisma.passwordResetToken.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return { message: 'Đã đổi mật khẩu. Bạn có thể đăng nhập.' };
};
