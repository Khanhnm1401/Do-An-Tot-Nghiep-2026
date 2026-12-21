import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import * as chatService from '../modules/chat/chat.service.js';

let ioInstance = null;

export const getIo = () => ioInstance;

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });
  ioInstance = io;

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('Unauthorized'));
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive) return next(new Error('Unauthorized'));
      socket.user = {
        id: user.id,
        role: user.role,
        fullName: user.fullName,
        email: user.email,
      };
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    if (user.role === 'admin') {
      socket.join('admin:inbox');
    } else {
      socket.join(`user:${user.id}`);
    }

    socket.on('chat:join', async (payload, ack) => {
      try {
        let conversationId = payload?.conversationId;
        if (user.role !== 'admin') {
          const conv = await chatService.getOrCreateMyConversation(user.id);
          conversationId = conv.id;
        }
        if (!conversationId) throw new Error('Thiếu conversationId');
        socket.join(`conv:${conversationId}`);
        if (typeof ack === 'function') ack({ ok: true, conversationId });
      } catch (e) {
        if (typeof ack === 'function') ack({ ok: false, message: e.message });
      }
    });

    socket.on('chat:send', async (payload, ack) => {
      try {
        const message = await chatService.sendMessage(user, {
          conversationId: payload?.conversationId,
          content: payload?.content,
        });
        io.to(`conv:${message.conversationId}`).emit('chat:message', message);
        io.to('admin:inbox').emit('chat:conversation-updated', {
          conversationId: message.conversationId,
          lastMessage: message,
        });
        if (typeof ack === 'function') ack({ ok: true, data: message });
      } catch (e) {
        if (typeof ack === 'function') {
          ack({ ok: false, message: e.message || 'Gửi thất bại' });
        }
      }
    });
  });

  return io;
};
