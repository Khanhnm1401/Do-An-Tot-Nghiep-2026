import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import routes from './routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(
  helmet({
    // Ảnh product có thể load từ /uploads cùng origin hoặc FE khác domain
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'), {
    setHeaders(res, filePath) {
      const ext = path.extname(filePath).toLowerCase();
      const types = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
      };
      if (types[ext]) {
        res.setHeader('Content-Type', types[ext]);
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    },
  }),
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
