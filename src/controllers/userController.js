import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse } from "../utils/response.js";

import {
  getUsersService,
  toggleActiveService,
  updateRoleService,
  deleteUserService,
} from "../services/userService.js";

// Danh sách người dùng
export const getUsers = asyncHandler(async (req, res) => {
  const users = await getUsersService(req.query);

  return successResponse(
    res,
    "Lấy danh sách người dùng thành công",
    users
  );
});

// Khóa / mở khóa
export const toggleActive = asyncHandler(async (req, res) => {
  const user = await toggleActiveService(
    req.params.id,
    req.user._id
  );

  return successResponse(
    res,
    user.isActive ? "Mở khóa tài khoản thành công" : "Khóa tài khoản thành công",
    user
  );
});

// Đổi vai trò
export const updateRole = asyncHandler(async (req, res) => {
  const user = await updateRoleService(
    req.params.id,
    req.body.role,
    req.user._id
  );

  return successResponse(
    res,
    "Cập nhật vai trò thành công",
    user
  );
});

// Xóa tài khoản
export const deleteUser = asyncHandler(async (req, res) => {
  await deleteUserService(req.params.id, req.user._id);

  return successResponse(res, "Xóa tài khoản thành công");
});
