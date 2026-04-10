import express from "express";
import * as controller from "../controllers/cart.controller.js";
import validate from "../middlewares/validate.middleware.js";
import {
  addToCartSchema,
  updateCartQuantitySchema,
} from "../validation/cart.validation.js";
import resolveCartOwner from "../middlewares/cartOwner.middleware.js";

const cartRoutes = express.Router();

// Get user's cart
cartRoutes.get(
  "/",
  resolveCartOwner({ allowCreateGuest: true }),
  controller.getCart,
);

// Add item to cart
cartRoutes.post(
  "/",
  resolveCartOwner({ allowCreateGuest: true }),
  validate(addToCartSchema),
  controller.addToCart,
);

// Update item quantity in cart
cartRoutes.put(
  "/:productId",
  resolveCartOwner(),
  validate(updateCartQuantitySchema),
  controller.updateQuantity,
);

// Remove item from cart
cartRoutes.delete("/:productId", resolveCartOwner(), controller.removeFromCart);

// Clear entire cart
cartRoutes.delete("/", resolveCartOwner(), controller.clearCart);

// Checkout - convert cart to order
cartRoutes.post("/checkout", resolveCartOwner(), controller.proceedToCheckout);

export default cartRoutes;
