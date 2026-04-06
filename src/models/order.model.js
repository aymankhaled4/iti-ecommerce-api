import db from "../config/firebase.js";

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

export const getOrdersByUserId = async (userId) => {
  const snapshot = await collection.where("userId", "==", userId).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const getAllOrders = async () => {
  const snapshot = await collection.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const updateOrderStatus = async (id, status) => {
  await collection.doc(id).update({ status });
  return getOrderById(id);
};

export const updateOrder = async (id, data) => {
  await collection.doc(id).update(data);
  return getOrderById(id);
};

export const getOrderBySessionId = async (sessionId) => {
  const snapshot = await collection
    .where("stripeSessionId", "==", sessionId)
    .get();

  if (snapshot.empty) return null;

  return {
    id: snapshot.docs[0].id,
    ...snapshot.docs[0].data(),
  };
};