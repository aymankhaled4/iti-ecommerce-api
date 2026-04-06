import stripe from "../config/stripe.js";

const getClientBaseUrl = () => {
  const clientUrl = process.env.CLIENT_URL;

  if (!clientUrl) {
    throw new Error(
      "Missing CLIENT_URL in .env. Example: CLIENT_URL=http://localhost:5173",
    );
  }

  try {
    return new URL(clientUrl).origin;
  } catch {
    throw new Error("Invalid CLIENT_URL. It must include http:// or https://");
  }
};

export const createCheckoutSession = async (orders, paymentMethod, orderId) => {
  const clientBaseUrl = getClientBaseUrl();

  const paymentMethodsMap = {
    card: ["card"],
  };

  const session = await stripe.checkout.sessions.create({
    payment_method_types: paymentMethodsMap[paymentMethod] || ["card"],

    // Stripe-native pointer to internal order id for easier webhook reconciliation.
    client_reference_id: orderId ? String(orderId) : undefined,

    // Keep a stable reference so webhook can always map the payment to an order.
    metadata: orderId ? { orderId: String(orderId) } : undefined,

    line_items: orders.map((order) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: order.productName,
        },
        unit_amount: order.amount * 100,
      },
      quantity: order.quantity || 1,
    })),

    mode: "payment",

    success_url: `${clientBaseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientBaseUrl}/cancel`,
  });

  return session;
};

export const retrieveCheckoutSession = async (sessionId) => {
  if (!sessionId) {
    throw new Error("Missing session_id query parameter");
  }
  // return all data relative to payment
  return stripe.checkout.sessions.retrieve(sessionId);
};
