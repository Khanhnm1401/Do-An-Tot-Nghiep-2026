import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

const mapMessage = (m) => ({
  id: m.id,
  conversationId: m.conversationId,
  senderId: m.senderId,
  senderRole: m.senderRole,
  content: m.content,
  createdAt: m.createdAt,
  sender: m.sender
    ? { id: m.sender.id, fullName: m.sender.fullName, role: m.sender.role }
    : undefined,
});

export const getOrCreateMyConversation = async (customerId) => {
  let conv = await prisma.chatConversation.findFirst({
    where: { customerId, status: 'open' },
    orderBy: { createdAt: 'desc' },
  });
  if (!conv) {
    conv = await prisma.chatConversation.create({
      data: { customerId, status: 'open' },
    });
  }
  return conv;
};

export const listConversations = async () => {
  const rows = await prisma.chatConversation.findMany({
    include: {
      customer: { select: { id: true, fullName: true, email: true } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { sender: { select: { id: true, fullName: true, role: true } } },
      },
    },
    orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  });
  return rows.map((c) => ({
    id: c.id,
    status: c.status,
    customerId: c.customerId,
    customer: c.customer,
    lastMessageAt: c.lastMessageAt,
    createdAt: c.createdAt,
    lastMessage: c.messages[0] ? mapMessage(c.messages[0]) : null,
  }));
};

export const getMessages = async (conversationId, user) => {
  const conv = await prisma.chatConversation.findUnique({
    where: { id: Number(conversationId) },
  });
  if (!conv) throw new ApiError(404, 'Không tìm thấy hội thoại');
  if (user.role !== 'admin' && conv.customerId !== user.id) {
    throw new ApiError(403, 'Không có quyền xem hội thoại này');
  }
  const messages = await prisma.chatMessage.findMany({
    where: { conversationId: conv.id },
    include: { sender: { select: { id: true, fullName: true, role: true } } },
    orderBy: { createdAt: 'asc' },
    take: 200,
  });
  return { conversation: conv, messages: messages.map(mapMessage) };
};

export const sendMessage = async (user, { conversationId, content }) => {
  const text = String(content || '').trim();
  if (!text) throw new ApiError(400, 'Nội dung trống');

  let conv;
  if (user.role === 'admin') {
    if (!conversationId) throw new ApiError(400, 'Thiếu conversationId');
    conv = await prisma.chatConversation.findUnique({
      where: { id: Number(conversationId) },
    });
    if (!conv) throw new ApiError(404, 'Không tìm thấy hội thoại');
  } else {
    conv = await getOrCreateMyConversation(user.id);
  }

  const message = await prisma.chatMessage.create({
    data: {
      conversationId: conv.id,
      senderId: user.id,
      senderRole: user.role === 'admin' ? 'admin' : 'customer',
      content: text,
    },
    include: { sender: { select: { id: true, fullName: true, role: true } } },
  });

  await prisma.chatConversation.update({
    where: { id: conv.id },
    data: { lastMessageAt: new Date(), status: 'open' },
  });

  return mapMessage(message);
};
