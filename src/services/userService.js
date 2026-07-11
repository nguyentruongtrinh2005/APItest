import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

// Danh sách người dùng
export const getUsersService = async (query) => {
  const filter = {};

  if (query.role) {
    filter.role = query.role;
  }

  if (query.search) {
    filter.$or = [
      { fullName: { $regex: query.search, $options: "i" } },
      { email: { $regex: query.search, $options: "i" } },
    ];
  }

  const users = await User.find(filter)
    .select("-password")
    .sort({ createdAt: -1 });

  return users;
};

// Khóa / mở khóa tài khoản
export const toggleActiveService = async (id, currentUserId) => {
  if (id === String(currentUserId)) {
    throw new ApiError(400, "Không thể khóa chính tài khoản của bạn");
  }

  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(404, "Không tìm thấy người dùng");
  }

  user.isActive = !user.isActive;
  await user.save();

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

// Đổi role
export const updateRoleService = async (id, role, currentUserId) => {
  if (!["user", "staff", "admin"].includes(role)) {
    throw new ApiError(400, "Vai trò không hợp lệ");
  }

  if (id === String(currentUserId)) {
    throw new ApiError(400, "Không thể đổi vai trò của chính bạn");
  }

  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(404, "Không tìm thấy người dùng");
  }

  user.role = role;
  await user.save();

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

// Xóa tài khoản
export const deleteUserService = async (id, currentUserId) => {
  if (id === String(currentUserId)) {
    throw new ApiError(400, "Không thể xóa chính tài khoản của bạn");
  }

  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(404, "Không tìm thấy người dùng");
  }

  await user.deleteOne();
};
