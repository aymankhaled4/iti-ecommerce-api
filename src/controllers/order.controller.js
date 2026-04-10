import * as Order from "../models/order.model.js";
import { findUserById } from "../models/user.model.js";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} from "../constants/constants.js";
import { sendError, sendSuccess } from "../utils/response.js";
import { sendEmail } from "../utils/email.js";
import { createCheckoutSession } from "../services/payment.service.js";
export const createOrder = async (req, res) => {
  try {
    const { items, paymentMethod } = req.body;
    const totalPrice = items.reduce(
      (sum, item) => sum + item.amount * item.quantity,
      0,
    );

    const orderData = {
      userId: req.user.id,
      userEmail: req.user.email,
      items,
      totalPrice,
      paymentMethod: paymentMethod || "stripe",
      status: ORDER_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.PENDING,
      createdAt: new Date(),
    };

    const order = await Order.createOrder(orderData);

    const payMethod = paymentMethod || "stripe";
    let emailMessage = `<p>Your order is pending admin confirmation. You will receive a payment link once confirmed.</p>`;

    if (payMethod === PAYMENT_METHOD.CACHE) {
      emailMessage = `<p>Your order is pending admin confirmation and payment approval.</p>`;
    }

    await sendEmail({
      to: req.user.email,
      subject: `Order #${order.id} Placed Successfully`,
      html: `<p>Your order has been placed successfully ✅</p>
             <p>Total: $${totalPrice}</p>
             ${emailMessage}`,
    });

    return sendSuccess(res, { order }, 201);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to create order: ${err.message}`, 500);
  }
};
export const getOrder = async (req, res) => {
  try {
    const order = await Order.getOrderById(req.params.id);
    if (!order) return sendError(res, "Order not found", 404);
    return sendSuccess(res, order);
  } catch (err) {
    console.error(err);
    return sendError(res, "Failed to fetch order", 500);
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.getOrdersByUserId(req.user.id);
    return sendSuccess(res, orders);
  } catch (err) {
    console.error(err);
    return sendError(res, "Failed to fetch user orders", 500);
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.getAllOrders();
    return sendSuccess(res, orders);
  } catch (err) {
    console.error(err);
    return sendError(res, "Failed to fetch all orders", 500);
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const existingOrder = await Order.getOrderById(req.params.id);
    if (!existingOrder) return sendError(res, "Order not found", 404);

    const paymentMethod = existingOrder.paymentMethod || "stripe";

    // Handle cache payment method when admin confirms
    if (
      status === ORDER_STATUS.CONFIRMED &&
      paymentMethod === PAYMENT_METHOD.CACHE &&
      existingOrder.paymentStatus === PAYMENT_STATUS.PENDING
    ) {
      // Auto-approve cache payment when admin confirms
      const order = await Order.updateOrder(req.params.id, {
        status: ORDER_STATUS.PROCESSING,
        paymentStatus: PAYMENT_STATUS.PAID,
      });

      const user = existingOrder.userEmail
        ? { email: existingOrder.userEmail }
        : await findUserById(existingOrder.userId);

      try {
        await sendEmail({
          to: user?.email || req.user.email,
          subject: `Order #${order.id} Confirmed - Payment Approved`,
          html: `<p>Your order has been confirmed and payment approved by admin ✅</p>
                 <p>Your order is now being processed.</p>
                 <p>You will receive shipping details soon.</p>`,
        });
      } catch (emailErr) {
        console.error("Order confirmation email failed:", emailErr);
      }

      return sendSuccess(res, {
        message: `Order confirmed with cache payment auto-approved`,
        order,
      });
    }

    const order = await Order.updateOrderStatus(req.params.id, status);

    const user = existingOrder.userEmail
      ? { email: existingOrder.userEmail }
      : await findUserById(existingOrder.userId);

    try {
      // When admin confirms order, send payment link to user (for non-cache payments)
      if (
        status === ORDER_STATUS.CONFIRMED &&
        existingOrder.paymentStatus === PAYMENT_STATUS.PENDING &&
        paymentMethod !== PAYMENT_METHOD.CACHE
      ) {
        const checkoutItems = (existingOrder.items || []).map((item) => ({
          productName: item.productName || item.name,
          amount: item.price ?? item.amount,
          quantity: item.quantity || 1,
        }));

        const session = await createCheckoutSession(
          checkoutItems,
          paymentMethod,
          order.id,
        );

        await sendEmail({
          to: user?.email || req.user.email,
          subject: `Order #${order.id} Confirmed - Complete Payment`,
          html: `<p>Your order has been confirmed by admin ✅</p>
                 <p>Please complete your payment using the link below:</p>
                 <p><a href="${session.url}">Complete Payment</a></p>`,
        });
      } else {
        await sendEmail({
          to: user?.email || req.user.email,
          subject: `Order #${order.id} Status Updated`,
          html: `<p>Your order status has been updated to <strong>${status}</strong>.</p>`,
        });
      }
    } catch (emailErr) {
      console.error("Order status email failed:", emailErr);
    }

    return sendSuccess(res, { message: `Order updated to ${status}` });
  } catch (err) {
    console.error(err);
    return sendError(res, "Failed to update order", 500);
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const existingOrder = await Order.getOrderById(req.params.id);
    if (!existingOrder) return sendError(res, "Order not found", 404);

    const order = await Order.updateOrderPaymentStatus(
      req.params.id,
      paymentStatus,
    );

    const user = existingOrder.userEmail
      ? { email: existingOrder.userEmail }
      : await findUserById(existingOrder.userId);

    try {
      await sendEmail({
        to: user?.email || req.user.email,
        subject: `Order #${order.id} Payment Status Updated`,
        html: `<p>Your order payment status has been updated to <strong>${paymentStatus}</strong>.</p>`,
      });
    } catch (emailErr) {
      console.error("Payment status email failed:", emailErr);
    }

    return sendSuccess(res, {
      message: `Payment status updated to ${paymentStatus}`,
      order,
    });
  } catch (err) {
    console.error(err);
    return sendError(res, "Failed to update payment status", 500);
  }
};
