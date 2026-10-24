import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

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
  createdAt: user.createdAt,
});

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const register = async ({ fullName, email, phone, password }) => {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new ApiError(409, 'Email đã được sử dụng');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { fullName, email, phone, passwordHash, role: 'customer' },
  });

  return { user: publicUser(user), token: signToken(user) };
};

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');
  if (!user.isActive) throw new ApiError(403, 'Tài khoản đã bị khóa');
  if (!user.passwordHash) {
    throw new ApiError(401, 'Tài khoản này dùng đăng nhập Google');
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');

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

  const googleId = payload.sub;
  const email = payload.email?.toLowerCase();
  const fullName = payload.name || email?.split('@')[0] || 'Khách Google';
  const avatarUrl = payload.picture || null;

  if (!email) throw new ApiError(400, 'Google không trả về email');

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  });

  if (user) {
    if (!user.isActive) throw new ApiError(403, 'Tài khoản đã bị khóa');
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleId: user.googleId || googleId,
        avatarUrl: avatarUrl || user.avatarUrl,
        fullName: user.fullName || fullName,
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        email,
        fullName,
        googleId,
        avatarUrl,
        role: 'customer',
        passwordHash: null,
      },
    });
  }

  return { user: publicUser(user), token: signToken(user) };
};

export const me = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'Không tìm thấy người dùng');
  return publicUser(user);
};
