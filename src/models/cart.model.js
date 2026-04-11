import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { formatDoc } from "../utils/format.js";

const collection = db.collection("carts");

const normalizeOwner = (owner = {}) => {
  if (owner?.userId)
    return { field: "userId", value: owner.userId, type: "user" };
  if (owner?.guestId) {
    return { field: "guestId", value: owner.guestId, type: "guest" };
  }

  return null;
};

const calculateTotalsFromItems = (items = []) => {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const itemCount = items.length;

  return { total, itemCount };
};
export const createCartForOwner = async (owner) => {
  const normalizedOwner = normalizeOwner(owner);

  if (!normalizedOwner) {
    throw new Error("Cart owner is required");
  }

  const existingCart = await collection
    .where(normalizedOwner.field, "==", normalizedOwner.value)
    .limit(1)
    .get();

  if (!existingCart.empty) {
    return formatDoc(existingCart.docs[0]);
  }

  const cartData = {
    [normalizedOwner.field]: normalizedOwner.value,
    items: [],
    total: 0,
    itemCount: 0,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const docRef = await collection.add(cartData);
  return getCartById(docRef.id);
};

export const getCartByUserId = async (userId) => {
  return getCartByOwner({ userId });
};

export const getCartByGuestId = async (guestId) => {
  return getCartByOwner({ guestId });
};

export const getCartByOwner = async (owner) => {
  const normalizedOwner = normalizeOwner(owner);

  if (!normalizedOwner) return null;

  const snapshot = await collection
    .where(normalizedOwner.field, "==", normalizedOwner.value)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return formatDoc(doc);
};

export const getCartById = async (cartId) => {
  const doc = await collection.doc(cartId).get();

  if (!doc.exists) return null;

  return formatDoc(doc);
};

export const addToCart = async (userId, productId, productData, quantity) => {
  return addToCartByOwner({ userId }, productId, productData, quantity);
};

export const addToCartByOwner = async (
  owner,
  productId,
  productData,
  quantity,
) => {
  let cart = await getCartByOwner(owner);

  if (!cart) {
    cart = await createCartForOwner(owner);
  }

  const cartRef = collection.doc(cart.id);
  const existingItem = cart.items.find((item) => item.productId === productId);

  const updatedItems = [...cart.items];
  let newTotal = cart.total || 0;
  let newItemCount = cart.itemCount || 0;

  if (existingItem) {
    const oldQuantity = existingItem.quantity;
    const newQuantity = oldQuantity + quantity;

    existingItem.quantity = newQuantity;
    newTotal =
      newTotal -
      existingItem.price * oldQuantity +
      existingItem.price * newQuantity;
  } else {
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
  return removeFromCartByOwner({ userId }, productId);
};

export const removeFromCartByOwner = async (owner, productId) => {
  const cart = await getCartByOwner(owner);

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
  return updateItemQuantityByOwner({ userId }, productId, newQuantity);
};

export const updateItemQuantityByOwner = async (
  owner,
  productId,
  newQuantity,
) => {
  const cart = await getCartByOwner(owner);

  if (!cart) return null;

  const itemIndex = cart.items.findIndex(
    (item) => item.productId === productId,
  );

  if (itemIndex === -1) return cart;

  const item = cart.items[itemIndex];
  const oldQuantity = item.quantity;

  if (newQuantity > item.stock) {
    throw new Error(`Cannot exceed available stock of ${item.stock}`);
  }

  item.quantity = newQuantity;

  const newTotal =
    cart.total - item.price * oldQuantity + item.price * newQuantity;

  await collection.doc(cart.id).update({
    items: cart.items,
    total: newTotal,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};

export const clearCartByOwner = async (owner) => {
  const cart = await getCartByOwner(owner);

  if (!cart) return null;

  await collection.doc(cart.id).update({
    items: [],
    total: 0,
    itemCount: 0,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};
export const calculateCartTotalsByOwner = async (owner) => {
  const cart = await getCartByOwner(owner);

  if (!cart) return null;

  const { total, itemCount } = calculateTotalsFromItems(cart.items || []);

  await collection.doc(cart.id).update({
    total,
    itemCount,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getCartById(cart.id);
};

// Delete cart (soft/hard delete)
export const deleteCart = async (cartId) => {
  await collection.doc(cartId).delete();
  return true;
};

// ////////////////////////

// const mergeItems = (baseItems = [], incomingItems = []) => {
//   const itemMap = new Map();

//   for (const item of baseItems) {
//     itemMap.set(item.productId, { ...item });
//   }

//   for (const incoming of incomingItems) {
//     const existing = itemMap.get(incoming.productId);

//     if (!existing) {
//       itemMap.set(incoming.productId, { ...incoming });
//       continue;
//     }

//     const maxStock = Number.isFinite(existing.stock)
//       ? existing.stock
//       : Number.isFinite(incoming.stock)
//         ? incoming.stock
//         : existing.quantity + incoming.quantity;

//     existing.quantity = Math.min(
//       existing.quantity + incoming.quantity,
//       maxStock,
//     );
//   }

//   return Array.from(itemMap.values());
// };

// export const createCart = async (userId) => {
//   return createCartForOwner({ userId });
// };

// export const createGuestCart = async (guestId) => {
//   return createCartForOwner({ guestId });
// };

/**
 * Clear entire cart (remove all items)
 */
// export const clearCart = async (userId) => {
//   return clearCartByOwner({ userId });
// };

/**
 * Calculate cart totals - already maintained in addToCart/updateQuantity
 * This is a utility to recalculate if needed
 */
// export const calculateCartTotals = async (userId) => {
//   return calculateCartTotalsByOwner({ userId });
// };

// export const mergeGuestCartIntoUserCart = async (guestId, userId) => {
//   if (!guestId || !userId) return null;

//   const [guestCart, userCart] = await Promise.all([
//     getCartByGuestId(guestId),
//     getCartByUserId(userId),
//   ]);

//   if (!guestCart) {
//     return userCart || createCart(userId);
//   }

//   const ensuredUserCart = userCart || (await createCart(userId));
//   const mergedItems = mergeItems(
//     ensuredUserCart.items || [],
//     guestCart.items || [],
//   );
//   const { total, itemCount } = calculateTotalsFromItems(mergedItems);

//   await collection.doc(ensuredUserCart.id).update({
//     items: mergedItems,
//     total,
//     itemCount,
//     updatedAt: FieldValue.serverTimestamp(),
//   });

//   await collection.doc(guestCart.id).delete();

//   return getCartById(ensuredUserCart.id);
// };
