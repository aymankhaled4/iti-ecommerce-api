import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

export const getWishlist = async (userId) => {
    const doc = await db.collection("wishlists").doc(userId).get();
    if (!doc.exists) return { items: [] };
    const data = doc.data();
    return {
        ...data,
        updatedAt: data.updatedAt?.toDate().toISOString() || null,
    };
};

export const addToWishlist = async (userId, product) => {
    const wishlistRef = db.collection("wishlists").doc(userId);

    await wishlistRef.set({
        userId,
        items: FieldValue.arrayUnion({
            productId: product.id,
            productName: product.name,
            imageUrl: product.images?.[0] || null,
            price: product.price,
            addedAt: new Date().toISOString(),
        }),
        updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return getWishlist(userId);
};

export const removeFromWishlist = async (userId, productId) => {
    const wishlistRef = db.collection("wishlists").doc(userId);
    const doc = await wishlistRef.get();
    if (!doc.exists) return;

    const items = doc.data().items.filter(item => item.productId !== productId);

    await wishlistRef.update({
        items,
        updatedAt: FieldValue.serverTimestamp(),
    });
    return getWishlist(userId);
};