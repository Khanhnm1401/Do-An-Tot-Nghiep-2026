import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { startJobs } from './jobs/index.js';
import { initSocket } from './socket/index.js';

const server = http.createServer(app);
initSocket(server);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\n[FATAL] Cổng ${env.port} đang bị chiếm (EADDRINUSE).\n` +
        `Chạy: npm run restart   hoặc   node scripts/free-port.mjs\n` +
        `Rồi chạy lại: npm run dev\n`,
    );
    process.exit(1);
  }
  console.error('[FATAL] Server error:', err);
  process.exit(1);
});

const shutdown = (signal) => {
  console.log(`\n[${signal}] Đang tắt API...`);
  try {
    server.close(() => process.exit(0));
  } catch {
    process.exit(0);
  }
  // Nodemon cần thoát nhanh để không giữ cổng trên Windows
  setTimeout(() => process.exit(0), 800).unref();
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

server.listen(env.port, () => {
  console.log(`API chạy tại http://localhost:${env.port}`);
  console.log('Socket.io sẵn sàng');
  startJobs();
});
