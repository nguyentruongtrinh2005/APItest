import express from "express";

import {
  createReview,
  getReviews,
  replyReview,
  moderateReview,
  recheckReview,
  deleteReview,
} from "../controllers/reviewController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Khách gửi đánh giá
router.post("/", createReview);

// Quản trị
router.get("/", authorize("staff", "admin"), getReviews);

router.patch("/:id/reply", authorize("staff", "admin"), replyReview);

router.patch("/:id/moderate", authorize("staff", "admin"), moderateReview);

router.post("/:id/recheck", authorize("staff", "admin"), recheckReview);

router.delete("/:id", authorize("admin"), deleteReview);

export default router;
