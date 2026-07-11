import express from "express";

import {
  getUsers,
  toggleActive,
  updateRole,
  deleteUser,
} from "../controllers/userController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/", getUsers);

router.patch("/:id/toggle-active", toggleActive);

router.patch("/:id/role", updateRole);

router.delete("/:id", deleteUser);

export default router;
