import axiosClient from './axiosClient';

export const chatbotApi = {
  ask: (payload) => axiosClient.post('/chatbot/ask', payload),
};
