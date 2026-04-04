import { db } from "../config/firebase.js";

const collection = db.collection("orders");

export const createOrder = async (data) => {
  const doc = await collection.add(data);
  return { id: doc.id, ...data };
};

export const getOrderById = async (id) => {
  const doc = await collection.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

export const updateOrderStatus = async (id, status) => {
  await collection.doc(id).update({ status });
};