import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse } from "../utils/response.js";

import {
  createReviewService,
  getReviewsService,
  replyReviewService,
  moderateReviewService,
  recheckReviewService,
  deleteReviewService,
} from "../services/reviewService.js";

// Tạo đánh giá / bình luận
export const createReview = asyncHandler(async (req, res) => {
  const review = await createReviewService(req.user._id, req.body);

  return successResponse(res, "Gửi đánh giá thành công", review, 201);
});

// Danh sách
export const getReviews = asyncHandler(async (req, res) => {
  const reviews = await getReviewsService(req.query);

  return successResponse(res, "Lấy danh sách đánh giá thành công", reviews);
});

// Trả lời
export const replyReview = asyncHandler(async (req, res) => {
  const review = await replyReviewService(
    req.params.id,
    req.body.content,
    req.user._id
  );

  return successResponse(res, "Trả lời đánh giá thành công", review);
});

// Duyệt / từ chối
export const moderateReview = asyncHandler(async (req, res) => {
  const review = await moderateReviewService(req.params.id, req.body.status);

  return successResponse(res, "Cập nhật kiểm duyệt thành công", review);
});

// Chạy lại AI
export const recheckReview = asyncHandler(async (req, res) => {
  const review = await recheckReviewService(req.params.id);

  return successResponse(res, "Đã kiểm tra lại bằng AI", review);
});

// Xóa
export const deleteReview = asyncHandler(async (req, res) => {
  await deleteReviewService(req.params.id);

  return successResponse(res, "Xóa đánh giá thành công");
});
