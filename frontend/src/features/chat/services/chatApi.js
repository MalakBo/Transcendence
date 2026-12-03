import { apiRequest } from "../../../services/api";

export const getConversations = () => apiRequest("/api/chat/conversations");

export const getMessages = (conversationId) =>
  apiRequest(`/api/chat/conversations/${conversationId}/messages`);

export const openConversation = (otherUserId) =>
  apiRequest("/api/chat/conversations", { method: "POST", body: { otherUserId } });