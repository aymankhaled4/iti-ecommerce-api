import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

export const createProduct = async (productData) => {
    const newProduct = {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        category: productData.category,
        images: productData.images || [],
        stock: productData.stock ?? 0,
        sellerId: productData.sellerId || null,
        isDeleted: false,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("products").add(newProduct);
    return docRef.id;
};

export const findProductById = async (id) => {
    const doc = await db.collection("products").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
};

export const updateProduct = async (id, updateData) => {
    await db.collection("products").doc(id).update({
        ...updateData,
        updatedAt: FieldValue.serverTimestamp(),
    });
};

export const deleteProduct = async (id) => {
    await db.collection("products").doc(id).update({
        isDeleted: true,
        updatedAt: FieldValue.serverTimestamp(),
    });
};


export const getAllProducts = async ({ name, category, minPrice, maxPrice, limit = 10 } = {}) => {
    let query = db.collection("products").where("isDeleted", "==", false);

    if (category) query = query.where("category", "==", category);
    
    const snapshot = await query.get();
    let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (name) {
        products = products.filter(p => p.name.toLowerCase().includes(name.toLowerCase()));
    }

    if (minPrice !== undefined) {
        products = products.filter(p => p.price >= Number(minPrice));
    }

    if (maxPrice !== undefined) {
        products = products.filter(p => p.price <= Number(maxPrice));
    }

return products;
};