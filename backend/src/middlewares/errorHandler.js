import { ApiError } from '../utils/ApiError.js';

export const errorHandler = (err, _req, res, _next) => {
  const status = err instanceof ApiError ? err.statusCode : 500;
  const message = err.message || 'Lỗi máy chủ';

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message,
  });
};
