import express from "express";
import * as controller from "../controllers/cart.controller.js";
import validate from "../middlewares/validate.middleware.js";
import {
  addToCartSchema,
  updateCartQuantitySchema,
} from "../validation/cart.validation.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const cartRoutes = express.Router();

// Get user's cart
cartRoutes.get("/", authMiddleware, controller.getCart);

// Add item to cart
cartRoutes.post(
  "/",
  authMiddleware,
  validate(addToCartSchema),
  controller.addToCart,
);

// Update item quantity in cart
cartRoutes.put(
  "/:productId",
  authMiddleware,
  validate(updateCartQuantitySchema),
  controller.updateQuantity,
);

// Remove item from cart
cartRoutes.delete("/:productId", authMiddleware, controller.removeFromCart);

// Clear entire cart
cartRoutes.delete("/", authMiddleware, controller.clearCart);

// Checkout - convert cart to order
cartRoutes.post("/checkout", authMiddleware, controller.proceedToCheckout);

export default cartRoutes;
