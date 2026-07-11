import Order from "../models/Order.js";
import ProductVariant from "../models/ProductVariant.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

// Thứ tự trạng thái tuần tự
const STATUS_FLOW = ["pending", "confirmed", "shipping", "completed"];

// Trạng thái chốt, không đổi được nữa
const FINAL_STATUSES = ["completed", "refunded"];

// Tạo đơn hàng (web bán hàng gọi)
export const createOrderService = async (userId, body) => {
  const { items } = body;

  if (!items || !items.length) {
    throw new ApiError(400, "Đơn hàng phải có ít nhất một sản phẩm");
  }

  // Trừ tồn kho từng biến thể
  for (const item of items) {
    if (!item.variant) continue;

    const variant = await ProductVariant.findById(item.variant);

    if (!variant) {
      throw new ApiError(404, `Không tìm thấy biến thể sản phẩm`);
    }

    if (variant.stock < item.quantity) {
      throw new ApiError(
        400,
        `Sản phẩm "${item.name}" (${item.color} - size ${item.size}) không đủ hàng`
      );
    }

    variant.stock -= item.quantity;
    await variant.save();
  }

  const order = await Order.create({
    ...body,
    user: userId,
    status: "pending",
    statusHistory: [
      {
        status: "pending",
        note: "Tạo đơn hàng",
        changedBy: userId,
      },
    ],
  });

  return order;
};

// Danh sách đơn hàng (admin/staff)
export const getOrdersService = async (query) => {
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    filter.$or = [
      { customerName: { $regex: query.search, $options: "i" } },
      { phone: { $regex: query.search, $options: "i" } },
      { email: { $regex: query.search, $options: "i" } },
    ];
  }

  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to + "T23:59:59");
  }

  const orders = await Order.find(filter)
    .populate("user", "fullName email")
    .sort({ createdAt: -1 });

  return orders;
};

// Chi tiết đơn hàng
export const getOrderByIdService = async (id) => {
  const order = await Order.findById(id)
    .populate("user", "fullName email phone")
    .populate("statusHistory.changedBy", "fullName")
    .populate("refund.processedBy", "fullName");

  if (!order) {
    throw new ApiError(404, "Không tìm thấy đơn hàng");
  }

  return order;
};

// Hoàn lại tồn kho các sản phẩm trong đơn
const restoreStock = async (order) => {
  for (const item of order.items) {
    if (!item.variant) continue;

    await ProductVariant.findByIdAndUpdate(item.variant, {
      $inc: { stock: item.quantity },
    });
  }
};

// Cập nhật trạng thái (tuần tự, không lùi)
export const updateOrderStatusService = async (id, newStatus, note, userId) => {
  const order = await Order.findById(id);

  if (!order) {
    throw new ApiError(404, "Không tìm thấy đơn hàng");
  }

  const currentStatus = order.status;

  if (FINAL_STATUSES.includes(currentStatus)) {
    throw new ApiError(400, `Đơn hàng đã "${currentStatus}", không thể thay đổi`);
  }

  if (newStatus === "cancelled") {
    // Không cho hủy khi đã giao hàng trở đi
    if (STATUS_FLOW.indexOf(currentStatus) >= STATUS_FLOW.indexOf("shipping")) {
      throw new ApiError(400, "Không thể hủy đơn hàng đang giao hoặc đã hoàn tất");
    }

    await restoreStock(order);
  } else {
    if (currentStatus === "cancelled") {
      throw new ApiError(400, "Đơn hàng đã hủy, không thể thay đổi trạng thái");
    }

    const currentIndex = STATUS_FLOW.indexOf(currentStatus);
    const newIndex = STATUS_FLOW.indexOf(newStatus);

    if (newIndex === -1) {
      throw new ApiError(400, "Trạng thái không hợp lệ");
    }

    if (newIndex !== currentIndex + 1) {
      throw new ApiError(
        400,
        `Không thể chuyển từ "${currentStatus}" sang "${newStatus}"`
      );
    }

    // Hoàn tất đơn → cộng số lượng đã bán cho sản phẩm
    if (newStatus === "completed") {
      for (const item of order.items) {
        if (!item.product) continue;

        await Product.findByIdAndUpdate(item.product, {
          $inc: { sold: item.quantity },
        });
      }
    }
  }

  order.status = newStatus;
  order.statusHistory.push({
    status: newStatus,
    note: note || "",
    changedBy: userId,
  });

  await order.save();

  return order;
};

// Hoàn tiền (giả lập): chỉ từ đơn đã hủy
export const refundOrderService = async (id, { amount, reason }, userId) => {
  const order = await Order.findById(id);

  if (!order) {
    throw new ApiError(404, "Không tìm thấy đơn hàng");
  }

  if (order.status !== "cancelled") {
    throw new ApiError(400, "Chỉ hoàn tiền cho đơn hàng đã hủy");
  }

  order.status = "refunded";
  order.refund = {
    amount: amount ?? order.totalPrice,
    reason: reason || "",
    processedBy: userId,
    processedAt: new Date(),
  };
  order.statusHistory.push({
    status: "refunded",
    note: reason || "Hoàn tiền cho khách",
    changedBy: userId,
  });

  await order.save();

  return order;
};
