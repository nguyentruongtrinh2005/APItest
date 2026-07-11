import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse, errorResponse } from "../utils/response.js";

import {
  createOrderService,
  getOrdersService,
  getOrderByIdService,
  updateOrderStatusService,
  refundOrderService,
} from "../services/orderService.js";

// Tạo đơn hàng
export const createOrder = asyncHandler(async (req, res) => {
  const { customerName, phone, address, items, totalPrice } = req.body;

  if (!customerName || !phone || !address) {
    return errorResponse(res, "Thiếu thông tin nhận hàng", 400);
  }

  if (totalPrice === undefined || totalPrice < 0) {
    return errorResponse(res, "Tổng tiền không hợp lệ", 400);
  }

  const order = await createOrderService(req.user._id, req.body);

  return successResponse(res, "Tạo đơn hàng thành công", order, 201);
});

// Danh sách đơn hàng
export const getOrders = asyncHandler(async (req, res) => {
  const orders = await getOrdersService(req.query);

  return successResponse(res, "Lấy danh sách đơn hàng thành công", orders);
});

// Chi tiết đơn hàng
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await getOrderByIdService(req.params.id);

  return successResponse(res, "Lấy chi tiết đơn hàng thành công", order);
});

// Cập nhật trạng thái
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  if (!status) {
    return errorResponse(res, "Thiếu trạng thái mới", 400);
  }

  const order = await updateOrderStatusService(
    req.params.id,
    status,
    note,
    req.user._id
  );

  return successResponse(res, "Cập nhật trạng thái thành công", order);
});

// Hoàn tiền
export const refundOrder = asyncHandler(async (req, res) => {
  const order = await refundOrderService(
    req.params.id,
    req.body,
    req.user._id
  );

  return successResponse(res, "Hoàn tiền thành công", order);
});
