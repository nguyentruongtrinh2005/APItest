// Seed dữ liệu mẫu cho demo đồ án: node src/seed.js (hoặc npm run seed)
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Brand from "./models/Brand.js";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
import ProductVariant from "./models/ProductVariant.js";
import Order from "./models/Order.js";
import Review from "./models/Review.js";
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";
import Banner from "./models/Banner.js";
import Notification from "./models/Notification.js";
import PaymentMethod from "./models/PaymentMethod.js";
import ShippingProvider from "./models/ShippingProvider.js";
import Complaint from "./models/Complaint.js";

const seed = async () => {
  await connectDB();

  console.log("🗑  Xóa dữ liệu cũ...");
  await Promise.all([
    User.deleteMany(),
    Brand.deleteMany(),
    Category.deleteMany(),
    Product.deleteMany(),
    ProductVariant.deleteMany(),
    Order.deleteMany(),
    Review.deleteMany(),
    Conversation.deleteMany(),
    Message.deleteMany(),
    Banner.deleteMany(),
    Notification.deleteMany(),
    PaymentMethod.deleteMany(),
    ShippingProvider.deleteMany(),
    Complaint.deleteMany(),
  ]);

  console.log("👤 Tạo người dùng...");
  const password = await bcrypt.hash("123456", 10);

  const [admin, staff, ...customers] = await User.create([
    { fullName: "Quản Trị Viên", email: "admin@stepup.com", password, role: "admin", phone: "0900000001" },
    { fullName: "Nhân Viên Cửa Hàng", email: "staff@stepup.com", password, role: "staff", phone: "0900000002" },
    { fullName: "Nguyễn Văn An", email: "an@gmail.com", password, role: "user", phone: "0911111111" },
    { fullName: "Trần Thị Bình", email: "binh@gmail.com", password, role: "user", phone: "0922222222" },
    { fullName: "Lê Minh Cường", email: "cuong@gmail.com", password, role: "user", phone: "0933333333" },
  ]);

  console.log("🏷  Tạo thương hiệu & danh mục...");
  const [nike, adidas, converse] = await Brand.create([
    { name: "Nike" },
    { name: "Adidas" },
    { name: "Converse" },
  ]);

  const [sneaker, running, casual] = await Category.create([
    { name: "Giày Sneaker" },
    { name: "Giày Chạy Bộ" },
    { name: "Giày Thời Trang" },
  ]);

  console.log("👟 Tạo sản phẩm & biến thể...");
  const products = await Product.create([
    { name: "Nike Air Force 1", description: "<p>Đôi giày biểu tượng của Nike</p>", price: 2500000, discountPrice: 2200000, brand: nike._id, category: sneaker._id, isFeatured: true },
    { name: "Nike Air Max 270", description: "<p>Đệm khí êm ái</p>", price: 3200000, brand: nike._id, category: running._id },
    { name: "Adidas Ultraboost 22", description: "<p>Chạy bộ chuyên nghiệp</p>", price: 4500000, discountPrice: 3900000, brand: adidas._id, category: running._id, isFeatured: true },
    { name: "Adidas Stan Smith", description: "<p>Phong cách cổ điển</p>", price: 2100000, brand: adidas._id, category: casual._id },
    { name: "Converse Chuck Taylor", description: "<p>Huyền thoại đường phố</p>", price: 1500000, brand: converse._id, category: casual._id },
  ]);

  const variants = [];
  for (const product of products) {
    for (const color of ["Đen", "Trắng"]) {
      for (const size of [39, 40, 41, 42]) {
        variants.push({
          product: product._id,
          color,
          size,
          stock: 10 + Math.floor(Math.random() * 20),
        });
      }
    }
  }
  const createdVariants = await ProductVariant.create(variants);

  console.log("💳 Tạo phương thức thanh toán & vận chuyển...");
  await PaymentMethod.create([
    { name: "Thanh toán khi nhận hàng (COD)", code: "cod", description: "Trả tiền mặt khi nhận hàng" },
    { name: "Chuyển khoản ngân hàng", code: "bank", description: "Chuyển khoản trước khi giao" },
    { name: "Ví MoMo", code: "momo", description: "Thanh toán qua ví điện tử MoMo", isActive: false },
  ]);

  await ShippingProvider.create([
    { name: "Giao Hàng Nhanh", code: "ghn", fee: 30000, estimatedDays: 2 },
    { name: "Giao Hàng Tiết Kiệm", code: "ghtk", fee: 25000, estimatedDays: 3 },
    { name: "Viettel Post", code: "viettelpost", fee: 28000, estimatedDays: 3, isActive: false },
  ]);

  console.log("📦 Tạo đơn hàng mẫu...");
  const statuses = ["pending", "confirmed", "shipping", "completed", "completed", "completed", "completed", "cancelled"];
  const orders = [];

  for (let i = 0; i < 24; i++) {
    const customer = customers[i % customers.length];
    const product = products[i % products.length];
    const variant = createdVariants.find((v) => String(v.product) === String(product._id));
    const status = statuses[i % statuses.length];
    const quantity = 1 + (i % 2);
    const price = product.discountPrice || product.price;
    const shippingFee = 30000;

    // Rải đơn qua 8 tháng gần nhất để dashboard có dữ liệu
    const createdAt = new Date();
    createdAt.setMonth(createdAt.getMonth() - (i % 8));
    createdAt.setDate(1 + (i % 25));

    const history = [{ status: "pending", note: "Tạo đơn hàng", changedBy: customer._id, changedAt: createdAt }];
    const flow = ["confirmed", "shipping", "completed"];
    const flowIndex = flow.indexOf(status);

    if (status === "cancelled") {
      history.push({ status: "cancelled", note: "Khách đổi ý", changedBy: staff._id, changedAt: createdAt });
    } else {
      for (let s = 0; s <= flowIndex; s++) {
        history.push({ status: flow[s], note: "", changedBy: staff._id, changedAt: createdAt });
      }
    }

    orders.push({
      user: customer._id,
      customerName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      address: `${100 + i} Nguyễn Trãi, Thanh Xuân, Hà Nội`,
      items: [{
        product: product._id,
        variant: variant._id,
        name: product.name,
        image: product.image,
        color: variant.color,
        size: variant.size,
        price,
        quantity,
      }],
      totalPrice: price * quantity + shippingFee,
      paymentMethod: i % 2 === 0 ? "cod" : "bank",
      shippingProvider: i % 2 === 0 ? "ghn" : "ghtk",
      shippingFee,
      status,
      statusHistory: history,
      createdAt,
      updatedAt: createdAt,
    });
  }

  const createdOrders = await Order.insertMany(orders);

  // Cộng sold cho đơn completed
  for (const order of createdOrders.filter((o) => o.status === "completed")) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { sold: item.quantity } });
    }
  }

  console.log("⭐ Tạo đánh giá mẫu...");
  await Review.create([
    {
      product: products[0]._id,
      user: customers[0]._id,
      rating: 5,
      content: "Giày đẹp, giao hàng nhanh, rất hài lòng!",
      status: "approved",
      aiModeration: { flagged: false, reason: "", checkedAt: new Date() },
    },
    {
      product: products[0]._id,
      user: customers[1]._id,
      rating: 3,
      content: "Giày ổn nhưng hộp bị móp, mong shop cải thiện khâu đóng gói.",
      status: "approved",
      aiModeration: { flagged: false, reason: "", checkedAt: new Date() },
    },
    {
      product: products[2]._id,
      user: customers[2]._id,
      rating: 1,
      content: "Shop lừa đảo bán hàng đểu, đúng là rác rưởi!",
      status: "pending",
      aiModeration: {
        flagged: true,
        reason: "Chứa từ ngữ không phù hợp: lừa đảo, rác rưởi (bộ lọc từ khóa)",
        checkedAt: new Date(),
      },
    },
  ]);

  console.log("💬 Tạo hội thoại chat mẫu...");
  const conv = await Conversation.create({
    user: customers[0]._id,
    lastMessage: "Shop ơi size 42 Air Force 1 còn hàng không?",
    lastMessageAt: new Date(),
    unreadByAdmin: 1,
  });

  await Message.create([
    { conversation: conv._id, sender: customers[0]._id, senderRole: "user", content: "Chào shop!" },
    { conversation: conv._id, sender: staff._id, senderRole: "staff", content: "Chào anh, shop có thể giúp gì ạ?" },
    { conversation: conv._id, sender: customers[0]._id, senderRole: "user", content: "Shop ơi size 42 Air Force 1 còn hàng không?" },
  ]);

  console.log("🖼  Tạo banner & thông báo...");
  await Banner.create([
    { title: "Sale hè lên tới 50%", image: "/uploads/demo-banner-1.jpg", type: "banner", position: "home_top" },
    { title: "Bộ sưu tập Nike 2026", image: "/uploads/demo-banner-2.jpg", type: "banner", position: "home_top" },
    { title: "Quảng cáo Adidas Ultraboost", image: "/uploads/demo-ad-1.jpg", type: "ad", position: "sidebar" },
  ]);

  await Notification.create([
    { title: "Bảo trì hệ thống", content: "Hệ thống bảo trì 0h-2h ngày 15/07", type: "system" },
    { title: "Khuyến mãi tháng 7", content: "Giảm 20% toàn bộ giày chạy bộ", type: "promo" },
  ]);

  console.log("📋 Tạo khiếu nại mẫu...");
  const cancelledOrder = createdOrders.find((o) => o.status === "cancelled");
  await Complaint.create({
    order: cancelledOrder._id,
    user: cancelledOrder.user,
    content: "Tôi đã hủy đơn từ tuần trước nhưng chưa nhận được tiền hoàn. Đề nghị shop xử lý.",
    status: "open",
  });

  console.log("");
  console.log("✅ Seed xong!");
  console.log("   Admin: admin@stepup.com / 123456");
  console.log("   Staff: staff@stepup.com / 123456");
  console.log("   Khách: an@gmail.com / 123456");

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("❌ Seed lỗi:", err);
  process.exit(1);
});
