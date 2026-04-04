import { createCheckoutSession } from "../services/payment.service.js"; 

export const checkout = async (req, res) => {
  try {
    const { orders, paymentMethod } = req.body;
    const session = await createCheckoutSession(orders, paymentMethod);

    res.status(200).json({ url: session.url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};