import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

const collection = db.collection("carts");


export const createCart = async (userId) => {
  const existingCart = await collection
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (!existingCart.empty) {
    return { id: existingCart.docs[0].id, ...existingCart.docs[0].data() };
  }

  const cartData = {
    userId,
    items: [],
    total: 0,
    itemCount: 0,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const docRef = await collection.add(cartData);
  return { id: docRef.id, ...cartData };
};


export const getCartByUserId = async (userId) => {
  const snapshot = await collection
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
};


export const getCartById = async (cartId) => {
  const doc = await collection.doc(cartId).get();

  if (!doc.exists) return null;

  return { id: doc.id, ...doc.data() };
};


export const addToCart = async (userId, productId, productData, quantity) => {
  let cart = await getCartByUserId(userId);

  if (!cart) {
    cart = await createCart(userId);
  }

  const cartRef = collection.doc(cart.id);
  const existingItem = cart.items.find((item) => item.productId === productId);

  let updatedItems = [...cart.items];
  let newTotal = cart.total || 0;
  let newItemCount = cart.itemCount || 0;

  if (existingItem) {
    // Item already in cart - update quantity
    const oldQuantity = existingItem.quantity;
    const newQuantity = oldQuantity + quantity;

    existingItem.quantity = newQuantity;
    newTotal =
      newTotal -
      existingItem.price * oldQuantity +
      existingItem.price * newQuantity;
  } else {
    // New item - add to cart
    const cartItem = {
      productId,
      productName: productData.name,
      price: productData.price,
      quantity,
      images: productData.images || [],
      stock: productData.stock,
      addedAt: new Date(),
    };

    updatedItems.push(cartItem);
    newTotal += productData.price * quantity;
    newItemCount += 1;
  }

  await cartRef.update({
    items: updatedItems,
    total: newTotal,
    itemCount: newItemCount,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};


export const removeFromCart = async (userId, productId) => {
  const cart = await getCartByUserId(userId);

  if (!cart) return null;

  const itemToRemove = cart.items.find((item) => item.productId === productId);

  if (!itemToRemove) return cart;

  const updatedItems = cart.items.filter(
    (item) => item.productId !== productId,
  );
  const newTotal = cart.total - itemToRemove.price * itemToRemove.quantity;
  const newItemCount = cart.itemCount - 1;

  await collection.doc(cart.id).update({
    items: updatedItems,
    total: newTotal,
    itemCount: newItemCount,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};


export const updateItemQuantity = async (userId, productId, newQuantity) => {
  const cart = await getCartByUserId(userId);

  if (!cart) return null;

  const itemIndex = cart.items.findIndex(
    (item) => item.productId === productId,
  );

  if (itemIndex === -1) return cart;

  const item = cart.items[itemIndex];
  const oldQuantity = item.quantity;

  // Validate stock
  if (newQuantity > item.stock) {
    throw new Error(`Cannot exceed available stock of ${item.stock}`);
  }

  item.quantity = newQuantity;

  // Recalculate total
  const newTotal =
    cart.total - item.price * oldQuantity + item.price * newQuantity;

  await collection.doc(cart.id).update({
    items: cart.items,
    total: newTotal,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};

/**
 * Clear entire cart (remove all items)
 */
export const clearCart = async (userId) => {
  const cart = await getCartByUserId(userId);

  if (!cart) return null;

  await collection.doc(cart.id).update({
    items: [],
    total: 0,
    itemCount: 0,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};

/**
 * Calculate cart totals - already maintained in addToCart/updateQuantity
 * This is a utility to recalculate if needed
 */
export const calculateCartTotals = async (userId) => {
  const cart = await getCartByUserId(userId);

  if (!cart) return null;

  const total = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const itemCount = cart.items.length;

  await collection.doc(cart.id).update({
    total,
    itemCount,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};

/**
 * Delete cart (soft/hard delete)
 */
export const deleteCart = async (cartId) => {
  await collection.doc(cartId).delete();
  return true;
};
