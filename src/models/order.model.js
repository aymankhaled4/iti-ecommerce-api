import db from "../config/firebase.js";
import { formatDoc } from "../utils/format.js";

const collection = db.collection("orders");

export const createOrder = async (data) => {
  const doc = await collection.add(data);
  return getOrderById(doc.id);
};

export const getOrderById = async (id) => {
  const doc = await collection.doc(id).get();
  if (!doc.exists) return null;
  return formatDoc(doc);
};

export const getOrdersByUserId = async (userId) => {
  const snapshot = await collection.where("userId", "==", userId).get();
  return snapshot.docs.map((doc) => formatDoc(doc));
};

export const getAllOrders = async () => {
  const snapshot = await collection.get();
  return snapshot.docs.map((doc) => formatDoc(doc));
};

export const updateOrderStatus = async (id, status) => {
  await collection.doc(id).update({ status });
  return getOrderById(id);
};

export const updateOrderPaymentStatus = async (id, paymentStatus) => {
  await collection.doc(id).update({ paymentStatus });
  return getOrderById(id);
};

export const updateOrder = async (id, data) => {
  await collection.doc(id).update(data);
  return getOrderById(id);
};
