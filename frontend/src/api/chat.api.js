import axiosClient from './axiosClient';

export const chatApi = {
  myConversation: () => axiosClient.get('/chat/my-conversation'),
  messages: (conversationId) =>
    axiosClient.get(`/chat/conversations/${conversationId}/messages`),
  send: (payload) => axiosClient.post('/chat/messages', payload),
};

export const adminChatApi = {
  conversations: () => axiosClient.get('/admin/chat/conversations'),
  messages: (conversationId) =>
    axiosClient.get(`/admin/chat/conversations/${conversationId}/messages`),
  send: (payload) => axiosClient.post('/admin/chat/messages', payload),
};
