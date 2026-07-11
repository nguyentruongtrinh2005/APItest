import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },

    link: {
      type: String,
      default: "",
    },

    // banner = băng rôn trang chủ, ad = quảng cáo
    type: {
      type: String,
      enum: ["banner", "ad"],
      default: "banner",
    },

    // Vị trí hiển thị (home_top, home_middle, sidebar...)
    position: {
      type: String,
      default: "home_top",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    startDate: Date,

    endDate: Date,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Banner", bannerSchema);
