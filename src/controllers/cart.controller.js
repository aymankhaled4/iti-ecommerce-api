import * as Cart from "../models/cart.model.js";
import * as Product from "../models/product.model.js";
import * as Order from "../models/order.model.js";
import * as User from "../models/user.model.js";
import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/constants.js";
import { sendError, sendSuccess } from "../utils/response.js";
import { sendEmail } from "../utils/email.js";

export const getCart = async (req, res) => {
  try {
    let cart = await Cart.getCartByUserId(req.user.id);

    if (!cart) {
      cart = await Cart.createCart(req.user.id);
    }

    return sendSuccess(res, cart);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to fetch cart: ${err.message}`, 500);
  }
};

//  Add item to cart

export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    // Validate product exists
    const product = await Product.findProductById(productId);
    if (!product) {
      return sendError(res, "Product not found", 404);
    }

    // Validate product is not deleted
    if (product.isDeleted) {
      return sendError(res, "Product is not available", 400);
    }

    // Validate stock availability
    if (quantity > product.stock) {
      return sendError(
        res,
        `Insufficient stock. Available: ${product.stock}`,
        400,
      );
    }

    // Add to cart
    const cart = await Cart.addToCart(
      req.user.id,
      productId,
      product,
      quantity,
    );

    return sendSuccess(res, cart, 201);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to add item to cart: ${err.message}`, 500);
  }
};

// update quantity
export const updateQuantity = async (req, res) => {
  try {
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
    const cart = await Cart.getCartByUserId(req.user.id);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    // Check if item exists in cart
    const itemExists = cart.items.some((item) => item.productId === productId);
    if (!itemExists) {
      return sendError(res, "Item not in cart", 404);
    }

    // Update quantity
    const updatedCart = await Cart.updateItemQuantity(
      req.user.id,
      productId,
      quantity,
    );

    return sendSuccess(res, updatedCart);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to update quantity: ${err.message}`, 500);
  }
};

// remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    // Get current cart
    const cart = await Cart.getCartByUserId(req.user.id);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    // Check if item exists in cart
    const itemExists = cart.items.some((item) => item.productId === productId);
    if (!itemExists) {
      return sendError(res, "Item not in cart", 404);
    }

    // Remove from cart
    const updatedCart = await Cart.removeFromCart(req.user.id, productId);

    return sendSuccess(res, updatedCart);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to remove item: ${err.message}`, 500);
  }
};

// clear cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.getCartByUserId(req.user.id);
    if (!cart) {
      return sendError(res, "Cart not found", 404);
    }

    const clearedCart = await Cart.clearCart(req.user.id);

    return sendSuccess(res, clearedCart);
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to clear cart: ${err.message}`, 500);
  }
};

// Convert cart to order and wait for admin confirmation

export const proceedToCheckout = async (req, res) => {
  try {
    const { paymentMethod = "card" } = req.body;

    // Get cart
    const cart = await Cart.getCartByUserId(req.user.id);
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

    // Get user details
    const user = await User.findUserById(req.user.id);
    if (!user) {
      return sendError(res, "User not found", 404);
    }

    // Create order from cart items
    const orderData = {
      userId: req.user.id,
      userEmail: user.email,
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
      await sendEmail({
        to: user.email,
        subject: `Order #${order.id} Placed Successfully`,
        html: `<p>Order #${order.id} Placed Successfully</p>
               <p>Your order is pending admin confirmation.</p>
               <p>We will send you a payment link once it is confirmed.</p>`,
      });
    } catch (emailErr) {
      console.error("Order placed email failed:", emailErr);
    }

    // Clear cart after order creation
    await Cart.clearCart(req.user.id);

    return sendSuccess(
      res,
      {
        order,
      },
      201,
    );
  } catch (err) {
    console.error(err);
    return sendError(res, `Failed to checkout: ${err.message}`, 500);
  }
};
