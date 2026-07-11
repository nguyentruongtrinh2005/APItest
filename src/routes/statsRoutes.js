import express from "express";

import {
  getDashboardStats,
  getRevenue,
  getTopProducts,
  getRecentOrders,
} from "../controllers/statsController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("staff", "admin"));

router.get("/dashboard", getDashboardStats);

router.get("/revenue", getRevenue);

router.get("/top-products", getTopProducts);

router.get("/recent-orders", getRecentOrders);

export default router;
