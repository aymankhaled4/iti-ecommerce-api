import express from "express";
import * as controller from "../controllers/order.controller.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "../validation/order.validation.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

const orderRoutes = express.Router();

orderRoutes.post(
  "/",
  authMiddleware,
  validate(createOrderSchema),
  controller.createOrder,
);
orderRoutes.get("/my-orders", authMiddleware, controller.getUserOrders);
orderRoutes.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  controller.getAllOrders,
);
orderRoutes.get("/:id", authMiddleware, controller.getOrder);
orderRoutes.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  validate(updateOrderStatusSchema),
  controller.updateOrderStatus,
);
export default orderRoutes;
