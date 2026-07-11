import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  refundOrder,
} from "../controllers/orderController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Khách đặt hàng
router.post("/", createOrder);

// Quản trị
router.get("/", authorize("staff", "admin"), getOrders);

router.get("/:id", authorize("staff", "admin"), getOrderById);

router.patch("/:id/status", authorize("staff", "admin"), updateOrderStatus);

router.patch("/:id/refund", authorize("admin"), refundOrder);

export default router;
