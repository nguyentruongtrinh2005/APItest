import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import ApiError from "../utils/ApiError.js";

// Danh sách hội thoại (admin/staff)
export const getConversationsService = async () => {
  const conversations = await Conversation.find()
    .populate("user", "fullName email avatar")
    .sort({ lastMessageAt: -1 });

  return conversations;
};

// Lấy (hoặc tạo) hội thoại của chính user — khách dùng
export const getOrCreateConversationService = async (userId) => {
  let conversation = await Conversation.findOne({ user: userId });

  if (!conversation) {
    conversation = await Conversation.create({ user: userId });
  }

  return conversation;
};

// Tin nhắn trong hội thoại
export const getMessagesService = async (conversationId, currentUser) => {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new ApiError(404, "Không tìm thấy hội thoại");
  }

  // Khách chỉ được xem hội thoại của mình
  if (
    currentUser.role === "user" &&
    String(conversation.user) !== String(currentUser._id)
  ) {
    throw new ApiError(403, "Bạn không có quyền xem hội thoại này");
  }

  // Shop mở hội thoại → đánh dấu đã đọc
  if (currentUser.role !== "user" && conversation.unreadByAdmin > 0) {
    conversation.unreadByAdmin = 0;
    await conversation.save();
  }

  const messages = await Message.find({ conversation: conversationId })
    .populate("sender", "fullName avatar")
    .sort({ createdAt: 1 });

  return messages;
};

// Gửi tin nhắn
export const sendMessageService = async (conversationId, content, currentUser) => {
  if (!content || !content.trim()) {
    throw new ApiError(400, "Nội dung tin nhắn không được để trống");
  }

  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new ApiError(404, "Không tìm thấy hội thoại");
  }

  if (
    currentUser.role === "user" &&
    String(conversation.user) !== String(currentUser._id)
  ) {
    throw new ApiError(403, "Bạn không có quyền gửi tin trong hội thoại này");
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: currentUser._id,
    senderRole: currentUser.role,
    content,
  });

  conversation.lastMessage = content;
  conversation.lastMessageAt = new Date();

  if (currentUser.role === "user") {
    conversation.unreadByAdmin += 1;
  }

  await conversation.save();

  return message;
};
