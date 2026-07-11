import Complaint from "../models/Complaint.js";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";
import { refundOrderService } from "./orderService.js";

// Khách tạo khiếu nại
export const createComplaintService = async (userId, body) => {
  const { order, content } = body;

  if (!content || !content.trim()) {
    throw new ApiError(400, "Nội dung khiếu nại không được để trống");
  }

  const orderDoc = await Order.findById(order);

  if (!orderDoc) {
    throw new ApiError(404, "Không tìm thấy đơn hàng");
  }

  const complaint = await Complaint.create({
    order,
    user: userId,
    content,
  });

  return complaint;
};

// Danh sách khiếu nại (admin)
export const getComplaintsService = async (query) => {
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  const complaints = await Complaint.find(filter)
    .populate("user", "fullName email phone")
    .populate("order", "customerName totalPrice status createdAt")
    .populate("resolution.resolvedBy", "fullName")
    .sort({ createdAt: -1 });

  return complaints;
};

// Chi tiết
export const getComplaintByIdService = async (id) => {
  const complaint = await Complaint.findById(id)
    .populate("user", "fullName email phone")
    .populate("order")
    .populate("resolution.resolvedBy", "fullName");

  if (!complaint) {
    throw new ApiError(404, "Không tìm thấy khiếu nại");
  }

  return complaint;
};

// Cập nhật trạng thái / xử lý khiếu nại
export const updateComplaintService = async (id, body, userId) => {
  const { status, note, refunded } = body;

  if (!["open", "processing", "resolved", "rejected"].includes(status)) {
    throw new ApiError(400, "Trạng thái khiếu nại không hợp lệ");
  }

  const complaint = await Complaint.findById(id);

  if (!complaint) {
    throw new ApiError(404, "Không tìm thấy khiếu nại");
  }

  complaint.status = status;

  if (["resolved", "rejected"].includes(status)) {
    complaint.resolution = {
      note: note || "",
      refunded: Boolean(refunded),
      resolvedBy: userId,
      resolvedAt: new Date(),
    };

    // Chấp nhận hoàn tiền → đơn phải hủy trước rồi hoàn tiền
    if (status === "resolved" && refunded) {
      const order = await Order.findById(complaint.order);

      if (order && !["cancelled", "refunded"].includes(order.status)) {
        order.status = "cancelled";
        order.statusHistory.push({
          status: "cancelled",
          note: `Hủy đơn theo khiếu nại: ${note || ""}`,
          changedBy: userId,
        });
        await order.save();
      }

      if (order && order.status === "cancelled") {
        await refundOrderService(
          complaint.order,
          { reason: `Hoàn tiền theo khiếu nại: ${note || ""}` },
          userId
        );
      }
    }
  }

  await complaint.save();

  return getComplaintByIdService(id);
};
