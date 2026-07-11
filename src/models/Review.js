import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    // Sản phẩm được đánh giá
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Người đánh giá
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Đơn hàng liên quan (nếu có)
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

    // Số sao (không có = bình luận thuần)
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },

    // Nội dung
    content: {
      type: String,
      required: true,
      trim: true,
    },

    // Phản hồi của shop
    reply: {
      content: String,
      repliedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      repliedAt: Date,
    },

    // Trạng thái kiểm duyệt
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // Kết quả AI kiểm duyệt
    aiModeration: {
      flagged: {
        type: Boolean,
        default: false,
      },
      reason: String,
      checkedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Review", reviewSchema);
