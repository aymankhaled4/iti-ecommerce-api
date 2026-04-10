import * as Cart from "../models/cart.model.js";
import * as Product from "../models/product.model.js";
import * as Order from "../models/order.model.js";
import * as User from "../models/user.model.js";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} from "../constants/constants.js";
import { sendError, sendSuccess } from "../utils/response.js";
import { sendEmail } from "../utils/email.js";

const withOwnerMetadata = (owner, payload) => {
  if (owner?.type === "guest") {
    return {
      ...payload,
      guestCartId: owner.guestId,
    };
  }

  return payload;
};

export const getCart = async (req, res) => {
  try {
    const owner = req.cartOwner;
    let cart = await Cart.getCartByOwner(owner);

    if (!cart) {
      cart = await Cart.createCartForOwner(owner);
    }

    return sendSuccess(res, withOwnerMetadata(owner, cart));
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to fetch cart: ${err.message}`, 500);
  }
};

export const addToCart = async (req, res) => {
  try {
    const owner = req.cartOwner;
    const { productId, quantity } = req.body;

    const product = await Product.findProductById(productId);
    if (!product) return sendError(res, "Product not found", 404);
    if (product.isDeleted)
      return sendError(res, "Product is not available", 400);

    const cart = await Cart.getCartByOwner(owner);
    const existingItem = cart?.items.find(
      (item) => item.productId === productId,
    );
    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity + quantity > product.stock) {
      return sendError(
        res,
        `Insufficient stock. Available: ${product.stock - currentQuantity}`,
        400,
      );
    }

    const updatedCart = await Cart.addToCartByOwner(
      owner,
      productId,
      product,
      quantity,
    );

    return sendSuccess(res, withOwnerMetadata(owner, updatedCart), 201);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to add item to cart: ${err.message}`, 500);
  }
};

// update quantity
export const updateQuantity = async (req, res) => {
  try {
    const owner = req.cartOwner;
    const { productId } = req.params;
    const { quantity } = req.body;

    // Validate product exists
    const product = await Product.findProductById(productId);
    if (!product) {
      return sendError(res, "Product not found", 404);
    }

    // Validate quantity doesn't exceed stock
    if (quantity > product.stock) {
      return sendError(
        res,
        `Quantity exceeds available stock of ${product.stock}`,
        400,
      );
    }

    // Get current cart
    const cart = await Cart.getCartByOwner(owner);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    // Check if item exists in cart
    const itemExists = cart.items.some((item) => item.productId === productId);
    if (!itemExists) {
      return sendError(res, "Item not in cart", 404);
    }

    // Update quantity
    const updatedCart = await Cart.updateItemQuantityByOwner(
      owner,
      productId,
      quantity,
    );

    return sendSuccess(res, withOwnerMetadata(owner, updatedCart));
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to update quantity: ${err.message}`, 500);
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const owner = req.cartOwner;
    const { productId } = req.params;

    // Get current cart
    const cart = await Cart.getCartByOwner(owner);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    const itemExists = cart.items.some((item) => item.productId === productId);
    if (!itemExists) {
      return sendError(res, "Item not in cart", 404);
    }

    const updatedCart = await Cart.removeFromCartByOwner(owner, productId);

    return sendSuccess(res, withOwnerMetadata(owner, updatedCart));
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to remove item: ${err.message}`, 500);
  }
};

// clear cart
export const clearCart = async (req, res) => {
  try {
    const owner = req.cartOwner;
    const cart = await Cart.getCartByOwner(owner);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    const clearedCart = await Cart.clearCartByOwner(owner);

    return sendSuccess(res, withOwnerMetadata(owner, clearedCart));
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to clear cart: ${err.message}`, 500);
  }
};

// Convert cart to order and wait for admin confirmation

export const proceedToCheckout = async (req, res) => {
  try {
    const owner = req.cartOwner;
    const { paymentMethod = "card" } = req.body;

    // Get cart
    const cart = await Cart.getCartByOwner(owner);
    if (!cart || cart.items.length === 0) {
      return sendError(res, "Cart is empty", 400);
    }

    // Re-validate stock for all items (in case stock changed)
    for (const item of cart.items) {
      const product = await Product.findProductById(item.productId);
      if (!product || product.isDeleted || item.quantity > product.stock) {
        return sendError(
          res,
          `${item.productName} is no longer available in requested quantity`,
          400,
        );
      }
    }

    let user = null;
    let userEmail = req.body.guestEmail;

    if (owner.type === "user") {
      user = await User.findUserById(owner.userId);
      if (!user) {
        return sendError(res, "User not found", 404);
      }

      userEmail = user.email;
    } else if (!userEmail) {
      return sendError(res, "guestEmail is required for guest checkout", 400);
    }

    // Create order from cart items
    const orderData = {
      userId: owner.type === "user" ? owner.userId : null,
      guestCartId: owner.type === "guest" ? owner.guestId : null,
      userEmail,
      isGuestOrder: owner.type === "guest",
      items: cart.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
      })),
      totalPrice: cart.total,
      status: ORDER_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.PENDING,
      paymentMethod,
      createdAt: new Date(),
    };

    const order = await Order.createOrder(orderData);

    try {
      let emailMessage = `<p>Your order is pending admin confirmation.</p>
               <p>We will send you a payment link once it is confirmed.</p>`;

      if (paymentMethod === PAYMENT_METHOD.CACHE) {
        emailMessage = `<p>Your order is pending admin confirmation and payment approval.</p>`;
      }

      await sendEmail({
        to: userEmail,
        subject: `Order #${order.id} Placed Successfully`,
        html: `<p>Order #${order.id} Placed Successfully</p>
               ${emailMessage}`,
      });
    } catch (emailErr) {
      console.error("Order placed email failed:", emailErr);
    }

    // Clear cart after order creation
    await Cart.clearCartByOwner(owner);

    return sendSuccess(
      res,
      withOwnerMetadata(owner, {
        order,
      }),
      201,
    );
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to checkout: ${err.message}`, 500);
  }
};
