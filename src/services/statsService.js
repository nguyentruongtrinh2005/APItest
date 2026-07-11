import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import ProductVariant from "../models/ProductVariant.js";

// Tổng quan dashboard
export const getDashboardStatsService = async () => {
  const [orderStats, totalUsers, totalProducts, stockAgg] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]),
    User.countDocuments(),
    Product.countDocuments(),
    ProductVariant.aggregate([
      { $group: { _id: null, totalStock: { $sum: "$stock" } } },
    ]),
  ]);

  const byStatus = {};
  let totalOrders = 0;
  let totalRevenue = 0;

  orderStats.forEach((s) => {
    byStatus[s._id] = s.count;
    totalOrders += s.count;

    if (s._id === "completed") {
      totalRevenue = s.revenue;
    }
  });

  return {
    orders: {
      total: totalOrders,
      pending: byStatus.pending || 0,
      confirmed: byStatus.confirmed || 0,
      shipping: byStatus.shipping || 0,
      completed: byStatus.completed || 0,
      cancelled: byStatus.cancelled || 0,
      refunded: byStatus.refunded || 0,
    },
    revenue: {
      total: totalRevenue,
      average:
        byStatus.completed > 0 ? totalRevenue / byStatus.completed : 0,
    },
    users: { total: totalUsers },
    products: {
      total: totalProducts,
      totalStock: stockAgg[0]?.totalStock || 0,
    },
  };
};

// Doanh thu theo ngày / tháng / năm
export const getRevenueService = async ({ groupBy = "month", from, to }) => {
  const formats = {
    day: "%Y-%m-%d",
    month: "%Y-%m",
    year: "%Y",
  };

  const format = formats[groupBy] || formats.month;

  const match = { status: "completed" };

  if (from || to) {
    match.createdAt = {};
    if (from) match.createdAt.$gte = new Date(from);
    if (to) match.createdAt.$lte = new Date(to + "T23:59:59");
  }

  const data = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          $dateToString: { format, date: "$createdAt" },
        },
        revenue: { $sum: "$totalPrice" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        revenue: 1,
        orders: 1,
      },
    },
  ]);

  return data;
};

// Sản phẩm bán chạy
export const getTopProductsService = async (limit = 5) => {
  const data = await Order.aggregate([
    { $match: { status: "completed" } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        productName: { $first: "$items.name" },
        image: { $first: "$items.image" },
        totalSold: { $sum: "$items.quantity" },
        totalRevenue: {
          $sum: { $multiply: ["$items.price", "$items.quantity"] },
        },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: Number(limit) },
    {
      $project: {
        _id: 0,
        productId: "$_id",
        productName: 1,
        image: 1,
        totalSold: 1,
        totalRevenue: 1,
      },
    },
  ]);

  return data;
};

// Đơn hàng gần đây
export const getRecentOrdersService = async (limit = 5) => {
  const orders = await Order.find()
    .populate("user", "fullName email")
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  return orders;
};
