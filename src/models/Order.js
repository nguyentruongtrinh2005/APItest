import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    // Người đặt hàng
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Thông tin nhận hàng
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    note: {
      type: String,
      default: "",
    },

    // Sản phẩm trong đơn
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        variant: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ProductVariant",
        },
        name: String,
        image: String,
        color: String,
        size: Number,
        price: Number,
        quantity: Number,
      },
    ],

    // Tổng tiền (đã gồm phí ship)
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Thanh toán & vận chuyển
    paymentMethod: {
      type: String,
      default: "cod",
    },

    shippingProvider: {
      type: String,
      default: "",
    },

    shippingFee: {
      type: Number,
      default: 0,
    },

    // Trạng thái đơn
    status: {
      type: String,
      enum: [
        "pending", // Chờ xử lý
        "confirmed", // Đã xác nhận
        "shipping", // Đang giao hàng
        "completed", // Hoàn tất
        "cancelled", // Đã hủy
        "refunded", // Đã hoàn tiền
      ],
      default: "pending",
    },

    // Lịch sử trạng thái
    statusHistory: [
      {
        status: String,
        note: String,
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Thông tin hoàn tiền (giả lập)
    refund: {
      amount: Number,
      reason: String,
      processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      processedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Order", orderSchema);
