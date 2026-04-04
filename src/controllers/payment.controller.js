import {
  createCheckoutSession,
  retrieveCheckoutSession,
} from "../services/payment.service.js";

export const checkout = async (req, res) => {
  try {
    const { orders, paymentMethod } = req.body;
    const session = await createCheckoutSession(orders, paymentMethod);

    res.status(200).json({ url: session.url });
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
