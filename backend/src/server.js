import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { startJobs } from './jobs/index.js';
import { initSocket } from './socket/index.js';

const server = http.createServer(app);
initSocket(server);

server.listen(env.port, () => {
  console.log(`API chạy tại http://localhost:${env.port}`);
  console.log('Socket.io sẵn sàng');
  startJobs();
});
