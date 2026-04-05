
import * as Order from "../models/order.model.js";
import { ORDER_STATUS } from "../constants/constants.js";

export const createOrder = async (req, res) => {
  try {
    const items = req.body.items;
    const totalPrice = items.reduce(
      (sum, item) => sum + item.amount * item.quantity,
      0
    );

    const orderData = {
      userId: req.user.id,
      items,
      totalPrice,
      status: ORDER_STATUS.PENDING,
      createdAt: new Date()
    };

    const order = await Order.createOrder(orderData);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Failed to create order", error: err.message });
  }
};

export const getOrder = async (req, res) => {
  const order = await Order.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!Object.values(ORDER_STATUS).includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    await Order.updateOrderStatus(req.params.id, status);
    res.json({ message: `Order updated to ${status}` });
  } catch (err) {
    res.status(500).json({ message: "Failed to update order" });
  }
};