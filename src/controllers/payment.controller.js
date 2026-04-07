import {
  createCheckoutSession,
  retrieveCheckoutSession,
} from "../services/payment.service.js";
import * as Order from "../models/order.model.js";
import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/constants.js";
import { sendError, sendSuccess } from "../utils/response.js";

export const checkout = async (req, res) => {
  try {
    const { orders, paymentMethod, orderId } = req.body;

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

    const session = await createCheckoutSession(orders, paymentMethod, orderId);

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
      await Order.updateOrder(orderId, {
        paymentStatus: PAYMENT_STATUS.PAID,
        status: ORDER_STATUS.CONFIRMED,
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
