import express from "express";

import {
  getVariants,
  getVariantById,
  getVariantsByProduct,
  createVariant,
  updateVariant,
  deleteVariant,
} from "../controllers/productVariantController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getVariants);

router.get("/:id", getVariantById);

// Lấy tất cả biến thể của một sản phẩm
router.get("/product/:productId", getVariantsByProduct);

router.post("/", protect, authorize("staff", "admin"), createVariant);

router.put("/:id", protect, authorize("staff", "admin"), updateVariant);

router.delete("/:id", protect, authorize("staff", "admin"), deleteVariant);

export default router;
