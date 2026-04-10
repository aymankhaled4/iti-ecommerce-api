import {
  createCheckoutSession,
  retrieveCheckoutSession,
} from "../services/payment.service.js";
import * as Order from "../models/order.model.js";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} from "../constants/constants.js";
import { sendError, sendSuccess } from "../utils/response.js";
import { decrementStockForOrderItems } from "../models/product.model.js";

export const checkout = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return sendError(
        res,
        "orderId is required to create a checkout session",
        400,
      );
    }

    const existingOrder = await Order.getOrderById(orderId);
    if (!existingOrder) {
      return sendError(res, "Order not found", 404);
    }

    if (existingOrder.status !== ORDER_STATUS.CONFIRMED) {
      return sendError(
        res,
        "Order is not confirmed yet. Wait for admin confirmation.",
        400,
      );
    }

    if (existingOrder.paymentStatus === PAYMENT_STATUS.PAID) {
      return sendError(res, "Order is already paid", 400);
    }

    const paymentMethod = existingOrder.paymentMethod || "card";

    // Handle cache payment method - no Stripe session needed
    if (paymentMethod === PAYMENT_METHOD.CACHE) {
      return sendSuccess(res, {
        message: "Order is waiting for admin approval to process payment",
        paymentMethod: PAYMENT_METHOD.CACHE,
        orderId: orderId,
        status: existingOrder.status,
      });
    }

    const checkoutItems = (existingOrder.items || []).map((item) => ({
      productName: item.productName || item.name,
      amount: item.price ?? item.amount,
      quantity: item.quantity || 1,
    }));

    if (checkoutItems.length === 0) {
      return sendError(res, "Order has no items", 400);
    }

    const session = await createCheckoutSession(
      checkoutItems,
      paymentMethod,
      orderId,
    );

    return sendSuccess(res, { url: session.url, sessionId: session.id });
  } catch (err) {
    console.error(err);
    return sendError(res, `Internal server error: ${err.message}`, 500);
  }
};

export const success = async (req, res) => {
  try {
    const sessionId = req.query.session_id;
    const orderId = req.query.order_id;
    const session = await retrieveCheckoutSession(sessionId);

    if (orderId && session?.payment_status === PAYMENT_STATUS.PAID) {
      const existingOrder = await Order.getOrderById(orderId);

      if (!existingOrder) {
        return sendError(res, "Order not found", 404);
      }

      // Avoid double stock deduction when success URL is called multiple times.
      if (existingOrder.paymentStatus !== PAYMENT_STATUS.PAID) {
        await decrementStockForOrderItems(existingOrder.items || []);
      }

      await Order.updateOrder(orderId, {
        paymentStatus: PAYMENT_STATUS.PAID,
        status: ORDER_STATUS.PROCESSING,
      });
    }

    return sendSuccess(res, {
      message: "Payment success",
      status: session.status,
      payment_status: session.payment_status,
      customer_email: session.customer_details?.email,
      amount: session.amount_total / 100,
    });
  } catch (err) {
    console.error(err);
    return sendError(res, `Internal server error: ${err.message}`, 500);
  }
};

export const cancel = async (_req, res) => {
  return sendError(res, "Payment was cancelled", 200);
};
