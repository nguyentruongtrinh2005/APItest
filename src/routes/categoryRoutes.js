import express from "express";

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getCategories);

router.get("/:id", getCategoryById);

router.post("/", protect, authorize("staff", "admin"), createCategory);

router.put("/:id", protect, authorize("staff", "admin"), updateCategory);

router.delete("/:id", protect, authorize("staff", "admin"), deleteCategory);

export default router;
