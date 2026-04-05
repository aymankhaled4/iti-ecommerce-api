import "dotenv/config";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error(
    "Missing STRIPE_SECRET_KEY. Add it to your .env file to enable payments.",
  );
}

const stripe = new Stripe(stripeSecretKey);

export default stripe;
