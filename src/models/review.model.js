import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

const reviewsCollection = db.collection("reviews");

export const createReview = async ({ userId, productId, orderId, rating, comment }) => {
    const newReview = {
        userId,
        productId,
        orderId,
        rating,
        comment,
        isVerifiedPurchase: true,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await reviewsCollection.add(newReview);
    return { id: docRef.id, ...newReview };
};

export const getReviewsByProduct = async (productId) => {
    const snapshot = await reviewsCollection
        .where("productId", "==", productId)
        .get();

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const findReviewByUserAndProduct = async (userId, productId) => {
    const snapshot = await reviewsCollection
        .where("userId", "==", userId)
        .where("productId", "==", productId)
        .get();

    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const findReviewById = async (id) => {
    const doc = await reviewsCollection.doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
};

export const deleteReview = async (id) => {
    await reviewsCollection.doc(id).delete();
};