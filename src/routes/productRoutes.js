import express from "express";

import {
  getProducts,
  getProductById,
  getProductDetail,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);

router.get("/detail/:id", getProductDetail);

router.get("/:id", getProductById);

router.post("/", protect, authorize("staff", "admin"), createProduct);

router.put("/:id", protect, authorize("staff", "admin"), updateProduct);

router.delete("/:id", protect, authorize("staff", "admin"), deleteProduct);

export default router;
