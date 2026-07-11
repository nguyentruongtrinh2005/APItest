import express from "express";

import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
} from "../controllers/complaintController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Khách gửi khiếu nại
router.post("/", createComplaint);

// Admin xử lý
router.get("/", authorize("admin"), getComplaints);

router.get("/:id", authorize("admin"), getComplaintById);

router.patch("/:id", authorize("admin"), updateComplaint);

export default router;
