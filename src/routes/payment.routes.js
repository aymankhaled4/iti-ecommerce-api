import express from "express";
import { checkout ,success, cancel} from "../controllers/payment.controller.js";
import { validateCheckout } from "../middlewares/validateCheckout.js";

const paymentRoutes = express.Router();

paymentRoutes.post("/checkout", validateCheckout, checkout);
paymentRoutes.get('/success', success);
paymentRoutes.get('/cancel', cancel);
export default paymentRoutes;
