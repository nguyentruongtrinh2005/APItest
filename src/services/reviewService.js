import Review from "../models/Review.js";
import ApiError from "../utils/ApiError.js";
import { moderateContent } from "./aiModerationService.js";

// Tạo đánh giá/bình luận, tự động chạy AI kiểm duyệt
export const createReviewService = async (userId, body) => {
  const { product, content, rating, order } = body;

  if (!content || !content.trim()) {
    throw new ApiError(400, "Nội dung không được để trống");
  }

  const moderation = await moderateContent(content);

  const review = await Review.create({
    product,
    user: userId,
    order,
    rating,
    content,
    status: moderation.flagged ? "pending" : "approved",
    aiModeration: {
      flagged: moderation.flagged,
      reason: moderation.reason,
      checkedAt: new Date(),
    },
  });

  return review;
};

// Danh sách đánh giá (admin/staff)
export const getReviewsService = async (query) => {
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.product) {
    filter.product = query.product;
  }

  if (query.flagged === "true") {
    filter["aiModeration.flagged"] = true;
  }

  const reviews = await Review.find(filter)
    .populate("product", "name image")
    .populate("user", "fullName email avatar")
    .populate("reply.repliedBy", "fullName")
    .sort({ createdAt: -1 });

  return reviews;
};

// Trả lời đánh giá
export const replyReviewService = async (id, content, userId) => {
  if (!content || !content.trim()) {
    throw new ApiError(400, "Nội dung trả lời không được để trống");
  }

  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Không tìm thấy đánh giá");
  }

  review.reply = {
    content,
    repliedBy: userId,
    repliedAt: new Date(),
  };

  await review.save();

  return review;
};

// Duyệt / từ chối thủ công
export const moderateReviewService = async (id, status) => {
  if (!["approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Trạng thái kiểm duyệt không hợp lệ");
  }

  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Không tìm thấy đánh giá");
  }

  review.status = status;
  await review.save();

  return review;
};

// Chạy lại AI kiểm duyệt cho 1 đánh giá
export const recheckReviewService = async (id) => {
  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Không tìm thấy đánh giá");
  }

  const moderation = await moderateContent(review.content);

  review.aiModeration = {
    flagged: moderation.flagged,
    reason: moderation.reason,
    checkedAt: new Date(),
  };

  if (moderation.flagged && review.status === "approved") {
    review.status = "pending";
  }

  await review.save();

  return review;
};

// Xóa đánh giá
export const deleteReviewService = async (id) => {
  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Không tìm thấy đánh giá");
  }

  await review.deleteOne();
};
