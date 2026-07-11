import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse } from "../utils/response.js";

import {
  getConversationsService,
  getOrCreateConversationService,
  getMessagesService,
  sendMessageService,
} from "../services/chatService.js";

// Danh sách hội thoại (admin/staff)
export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await getConversationsService();

  return successResponse(res, "Lấy danh sách hội thoại thành công", conversations);
});

// Khách lấy/tạo hội thoại của mình
export const getMyConversation = asyncHandler(async (req, res) => {
  const conversation = await getOrCreateConversationService(req.user._id);

  return successResponse(res, "Lấy hội thoại thành công", conversation);
});

// Tin nhắn của hội thoại
export const getMessages = asyncHandler(async (req, res) => {
  const messages = await getMessagesService(req.params.id, req.user);

  return successResponse(res, "Lấy tin nhắn thành công", messages);
});

// Gửi tin nhắn
export const sendMessage = asyncHandler(async (req, res) => {
  const message = await sendMessageService(
    req.params.id,
    req.body.content,
    req.user
  );

  return successResponse(res, "Gửi tin nhắn thành công", message, 201);
});
