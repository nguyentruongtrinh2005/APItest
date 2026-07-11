import express from "express";

import Banner from "../models/Banner.js";
import { makeCrudHandlers } from "../utils/crudFactory.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

const handlers = makeCrudHandlers(Banner, "banner");

// Web bán hàng đọc công khai
router.get("/", handlers.getAll);

router.get("/:id", handlers.getById);

// Chỉ admin được quản lý
router.post("/", protect, authorize("admin"), handlers.create);

router.put("/:id", protect, authorize("admin"), handlers.update);

router.delete("/:id", protect, authorize("admin"), handlers.remove);

export default router;
