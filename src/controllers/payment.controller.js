import {
  createCheckoutSession,
  retrieveCheckoutSession,
} from "../services/payment.service.js";
import * as Order from "../models/order.model.js";
import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/constants.js";

export const checkout = async (req, res) => {
  try {
    const { orders, paymentMethod, orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        message: "orderId is required to create a checkout session",
      });
    }

    const existingOrder = await Order.getOrderById(orderId);
    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    const session = await createCheckoutSession(orders, paymentMethod, orderId);

    await Order.updateOrder(orderId, { stripeSessionId: session.id });

    res.status(200).json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
};

export const success = async (req, res) => {
  try {
    const sessionId = req.query.session_id;
    const session = await retrieveCheckoutSession(sessionId);

    // Fallback reconciliation: if webhook is delayed/missed, update order here.
    if (session?.payment_status === PAYMENT_STATUS.PAID) {
      const metadataOrderId = session.metadata?.orderId;
      const referenceOrderId = session.client_reference_id;

      let order = null;

      if (metadataOrderId) {
        order = await Order.getOrderById(metadataOrderId);
      }

      if (!order && referenceOrderId) {
        order = await Order.getOrderById(referenceOrderId);
      }

      if (!order) {
        order = await Order.getOrderBySessionId(session.id);
      }

      if (order) {
        await Order.updateOrder(order.id, {
          paymentStatus: PAYMENT_STATUS.PAID,
          status: ORDER_STATUS.CONFIRMED,
          stripeSessionId: session.id,
        });
      }
    }

    res.status(200).json({
      message: "Payment success",
      status: session.status,
      payment_status: session.payment_status,
      customer_email: session.customer_details?.email,
      amount: session.amount_total / 100,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
};

export const cancel = async (_req, res) => {
  res.status(200).json({
    success: false,
    message: "Payment was cancelled",
  });
};
