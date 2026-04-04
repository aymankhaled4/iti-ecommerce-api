import express from "express";
import { checkout } from "../controllers/payment.controller.js";
import { validateCheckout } from "../middlewares/validateCheckout.js";

const paymentRoutes = express.Router();

paymentRoutes.post("/checkout", validateCheckout, checkout);

export default paymentRoutes;
