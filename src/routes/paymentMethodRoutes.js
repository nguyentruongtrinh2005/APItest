import express from "express";

import PaymentMethod from "../models/PaymentMethod.js";
import { makeCrudHandlers } from "../utils/crudFactory.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

const handlers = makeCrudHandlers(PaymentMethod, "phương thức thanh toán");

router.get("/", handlers.getAll);

router.get("/:id", handlers.getById);

router.post("/", protect, authorize("admin"), handlers.create);

router.put("/:id", protect, authorize("admin"), handlers.update);

router.delete("/:id", protect, authorize("admin"), handlers.remove);

export default router;
