/**
 * Giải phóng cổng backend trước khi chạy npm run dev / restart.
 * Windows + Unix. Không crash nếu cổng trống.
 */
import { execSync } from 'child_process';
import { env } from '../src/config/env.js';

const port = Number(env.port || process.env.PORT || 5000);

const killWindows = () => {
  let out = '';
  try {
    out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
  } catch {
    return 0;
  }
  const pids = new Set();
  for (const line of out.split(/\r?\n/)) {
    if (!line.includes('LISTENING')) continue;
    const parts = line.trim().split(/\s+/);
    const pid = parts[parts.length - 1];
    if (pid && /^\d+$/.test(pid) && pid !== '0') pids.add(pid);
  }
  let killed = 0;
  for (const pid of pids) {
    try {
      execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
      killed += 1;
      console.log(`[free-port] Đã tắt PID ${pid} đang giữ cổng ${port}`);
    } catch {
      /* ignore */
    }
  }
  return killed;
};

const killUnix = () => {
  try {
    const out = execSync(`lsof -ti tcp:${port}`, { encoding: 'utf8' }).trim();
    if (!out) return 0;
    let killed = 0;
    for (const pid of out.split(/\s+/)) {
      try {
        execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
        killed += 1;
        console.log(`[free-port] Đã tắt PID ${pid} đang giữ cổng ${port}`);
      } catch {
        /* ignore */
      }
    }
    return killed;
  } catch {
    return 0;
  }
};

const killed = process.platform === 'win32' ? killWindows() : killUnix();
if (!killed) {
  console.log(`[free-port] Cổng ${port} đang trống`);
}
