import express from "express";

import {
  getConversations,
  getMyConversation,
  getMessages,
  sendMessage,
} from "../controllers/chatController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Admin/staff xem tất cả hội thoại
router.get("/conversations", authorize("staff", "admin"), getConversations);

// Khách lấy/tạo hội thoại của mình
router.post("/my-conversation", getMyConversation);

router.get("/conversations/:id/messages", getMessages);

router.post("/conversations/:id/messages", sendMessage);

export default router;
