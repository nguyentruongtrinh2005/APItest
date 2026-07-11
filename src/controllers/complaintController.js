import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse } from "../utils/response.js";

import {
  createComplaintService,
  getComplaintsService,
  getComplaintByIdService,
  updateComplaintService,
} from "../services/complaintService.js";

// Khách tạo khiếu nại
export const createComplaint = asyncHandler(async (req, res) => {
  const complaint = await createComplaintService(req.user._id, req.body);

  return successResponse(res, "Gửi khiếu nại thành công", complaint, 201);
});

// Danh sách
export const getComplaints = asyncHandler(async (req, res) => {
  const complaints = await getComplaintsService(req.query);

  return successResponse(res, "Lấy danh sách khiếu nại thành công", complaints);
});

// Chi tiết
export const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await getComplaintByIdService(req.params.id);

  return successResponse(res, "Lấy chi tiết khiếu nại thành công", complaint);
});

// Xử lý khiếu nại
export const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await updateComplaintService(
    req.params.id,
    req.body,
    req.user._id
  );

  return successResponse(res, "Cập nhật khiếu nại thành công", complaint);
});
