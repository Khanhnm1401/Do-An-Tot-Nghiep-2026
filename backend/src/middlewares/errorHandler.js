import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const errorHandler = (err, _req, res, _next) => {
  const status = err instanceof ApiError ? err.statusCode : 500;
  let message = err.message || 'Lỗi máy chủ';

  if (status >= 500) {
    console.error(err);
    // Production: không lộ chi tiết Prisma/stack ra client
    if (env.isProd && !(err instanceof ApiError)) {
      message = 'Lỗi máy chủ';
    }
  }

  res.status(status).json({
    success: false,
    message,
  });
};
