import express from "express";

import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from "../controllers/brandController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getBrands);

router.get("/:id", getBrandById);

router.post("/", protect, authorize("staff", "admin"), createBrand);

router.put("/:id", protect, authorize("staff", "admin"), updateBrand);

router.delete("/:id", protect, authorize("staff", "admin"), deleteBrand);

export default router;
