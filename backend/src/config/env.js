import dotenv from 'dotenv';

dotenv.config();

const required = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Thiếu biến môi trường: ${key}`);
  }
}

const isProd = process.env.NODE_ENV === 'production';

const WEAK_JWT = new Set([
  'doi-chuoi-bi-mat-nay-khi-deploy',
  'dev-secret-do-an-2026-local',
  'secret',
  'jwtsecret',
  'changeme',
]);

if (isProd) {
  const jwt = process.env.JWT_SECRET || '';
  if (WEAK_JWT.has(jwt) || jwt.length < 32) {
    throw new Error(
      'Production: JWT_SECRET phải dài ≥ 32 ký tự và không dùng giá trị mẫu/dev',
    );
  }
  if (!process.env.WEBHOOK_SECRET || process.env.WEBHOOK_SECRET.length < 16) {
    throw new Error(
      'Production: WEBHOOK_SECRET bắt buộc (≥ 16 ký tự) — không nhận webhook khi thiếu',
    );
  }
  if (!process.env.CLIENT_URL || process.env.CLIENT_URL.includes('localhost')) {
    throw new Error(
      'Production: CLIENT_URL phải là domain HTTPS thật (không localhost)',
    );
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 5000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  bank: {
    bankId: process.env.BANK_ID || 'MB',
    accountNo: process.env.BANK_ACCOUNT_NO || '',
    accountName: process.env.BANK_ACCOUNT_NAME || '',
  },
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  aiMock: process.env.AI_MOCK === 'true' || !process.env.GEMINI_API_KEY,
  webhookSecret: process.env.WEBHOOK_SECRET || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || '',
  },
};
