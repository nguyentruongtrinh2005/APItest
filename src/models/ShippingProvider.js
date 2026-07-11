import mongoose from "mongoose";

const shippingProviderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // ghn, ghtk, viettelpost...
    code: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Phí giao hàng mặc định
    fee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    // Số ngày giao dự kiến
    estimatedDays: {
      type: Number,
      default: 3,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("ShippingProvider", shippingProviderSchema);
