import asyncHandler from "../middlewares/asyncHandler.js";
import ApiError from "./ApiError.js";
import { successResponse } from "./response.js";

// Sinh bộ handler CRUD chuẩn cho các resource đơn giản
// (Banner, Notification, PaymentMethod, ShippingProvider)
export const makeCrudHandlers = (Model, label) => ({
  getAll: asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.type) filter.type = req.query.type;
    if (req.query.isActive === "true") filter.isActive = true;
    if (req.query.isActive === "false") filter.isActive = false;

    const items = await Model.find(filter).sort({ createdAt: -1 });

    return successResponse(res, `Lấy danh sách ${label} thành công`, items);
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);

    if (!item) {
      throw new ApiError(404, `Không tìm thấy ${label}`);
    }

    return successResponse(res, `Lấy ${label} thành công`, item);
  }),

  create: asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);

    return successResponse(res, `Thêm ${label} thành công`, item, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);

    if (!item) {
      throw new ApiError(404, `Không tìm thấy ${label}`);
    }

    Object.keys(req.body).forEach((key) => {
      item[key] = req.body[key];
    });

    await item.save();

    return successResponse(res, `Cập nhật ${label} thành công`, item);
  }),

  remove: asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);

    if (!item) {
      throw new ApiError(404, `Không tìm thấy ${label}`);
    }

    await item.deleteOne();

    return successResponse(res, `Xóa ${label} thành công`);
  }),
});
