import asyncHandler from "../middlewares/asyncHandler.js";

import { successResponse } from "../utils/response.js";

import {
  getDashboardStatsService,
  getRevenueService,
  getTopProductsService,
  getRecentOrdersService,
} from "../services/statsService.js";

// Tổng quan
export const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await getDashboardStatsService();

  return successResponse(res, "Lấy thống kê thành công", stats);
});

// Doanh thu theo thời gian
export const getRevenue = asyncHandler(async (req, res) => {
  const data = await getRevenueService(req.query);

  return successResponse(res, "Lấy doanh thu thành công", data);
});

// Sản phẩm bán chạy
export const getTopProducts = asyncHandler(async (req, res) => {
  const data = await getTopProductsService(req.query.limit);

  return successResponse(res, "Lấy sản phẩm bán chạy thành công", data);
});

// Đơn hàng gần đây
export const getRecentOrders = asyncHandler(async (req, res) => {
  const data = await getRecentOrdersService(req.query.limit);

  return successResponse(res, "Lấy đơn hàng gần đây thành công", data);
});
