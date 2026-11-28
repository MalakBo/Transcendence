import { apiRequest } from "../../../services/api";

export const getConversations = () => apiRequest("/api/chat/conversations");

export const getMessages = (conversationId) =>
  apiRequest(`/api/chat/conversations/${conversationId}/messages`);