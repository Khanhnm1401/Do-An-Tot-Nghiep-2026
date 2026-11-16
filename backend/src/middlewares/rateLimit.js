import rateLimit from 'express-rate-limit';

const jsonHandler = (_req, res) => {
  res.status(429).json({
    success: false,
    message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau.',
  });
};

/** Đăng nhập / đăng ký / Google — chống brute-force */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

/** Quên MK / gửi lại verify — chống spam email */
export const authEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

/** Chatbot AI — chống đốt quota */
export const chatbotLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});

/** Webhook — giới hạn burst */
export const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
});
