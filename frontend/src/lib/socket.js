import { io } from 'socket.io-client';

let socket = null;
let lastError = null;

const socketUrl = () => {
  const api = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return api.replace(/\/api\/?$/, '') || 'http://localhost:5000';
};

const attachDiagnostics = (s) => {
  if (s.__glowDiagnostics) return;
  s.__glowDiagnostics = true;
  s.on('connect', () => {
    lastError = null;
  });
  s.on('disconnect', (reason) => {
    lastError = `Socket ngắt: ${reason}`;
  });
  s.on('connect_error', (err) => {
    lastError = err?.message || 'Không kết nối được Socket';
  });
};

export const getSocketStatus = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    return {
      state: 'no_token',
      connected: false,
      detail: 'Chưa có token đăng nhập — hãy đăng nhập lại admin',
    };
  }
  if (!socket) {
    return {
      state: 'idle',
      connected: false,
      detail: lastError || 'Socket chưa khởi tạo',
    };
  }
  if (socket.connected) {
    return {
      state: 'connected',
      connected: true,
      detail: `Đã kết nối · id ${socket.id || '—'}`,
    };
  }
  return {
    state: 'disconnected',
    connected: false,
    detail: lastError || 'Socket chưa kết nối (đang thử lại…)',
  };
};

export const getSocket = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  if (socket?.connected) return socket;
  if (socket) {
    socket.auth = { token };
    if (!socket.connected) socket.connect();
    attachDiagnostics(socket);
    return socket;
  }
  socket = io(socketUrl(), {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 8,
  });
  attachDiagnostics(socket);
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  lastError = null;
};
