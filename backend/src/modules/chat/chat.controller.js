import * as service from './chat.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getIo } from '../../socket/index.js';

export const myConversation = asyncHandler(async (req, res) => {
  const data = await service.getOrCreateMyConversation(req.user.id);
  res.json({ success: true, data });
});

export const listConversations = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await service.listConversations() });
});

export const getMessages = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await service.getMessages(req.params.id, req.user),
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const data = await service.sendMessage(req.user, req.body);
  const io = getIo();
  if (io && data) {
    io.to(`conv:${data.conversationId}`).emit('chat:message', data);
    io.to('admin:inbox').emit('chat:conversation-updated', {
      conversationId: data.conversationId,
      lastMessage: data,
    });
  }
  res.status(201).json({ success: true, data });
});
