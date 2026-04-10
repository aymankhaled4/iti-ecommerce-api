import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

export const createProduct = async (productData) => {
    const newProduct = {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        categoryId: productData.categoryId,
        categoryName: productData.categoryName,
        images: productData.images || [],
        stock: productData.stock,
        isAvailable: true,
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


export const getAllProducts = async ({ name, categoryId, minPrice, maxPrice, limit = 10 } = {}) => {
    let query = db.collection("products").where("isDeleted", "==", false).where("isAvailable", "==", true).limit(Number(limit));;

    if (categoryId) query = query.where("categoryId", "==", categoryId);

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

export const decrementStockForOrderItems = async (items = []) => {
    const normalizedItems = (items || [])
        .map((item) => ({
            productId: item?.productId,
            quantity: Number(item?.quantity || 0),
        }))
        .filter((item) => item.productId && item.quantity > 0);

    if (normalizedItems.length === 0) {
        return;
    }

    const quantityByProductId = normalizedItems.reduce((acc, item) => {
        acc[item.productId] = (acc[item.productId] || 0) + item.quantity;
        return acc;
    }, {});

    await db.runTransaction(async (transaction) => {
        const productIds = Object.keys(quantityByProductId);
        const refs = productIds.map((id) => db.collection("products").doc(id));
        const snapshots = await Promise.all(
            refs.map((ref) => transaction.get(ref)),
        );

        snapshots.forEach((snapshot, index) => {
            const productId = productIds[index];
            const requiredQty = quantityByProductId[productId];

            if (!snapshot.exists) {
                throw new Error(`Product not found: ${productId}`);
            }

            const data = snapshot.data() || {};
            const currentStock = Number(data.stock || 0);

            if (requiredQty > currentStock) {
                throw new Error(
                    `Insufficient stock for ${data.name || productId}. Available: ${currentStock}`,
                );
            }

            const nextStock = currentStock - requiredQty;

            transaction.update(snapshot.ref, {
                stock: nextStock,
                isAvailable: nextStock > 0,
                updatedAt: FieldValue.serverTimestamp(),
            });
        });
    });
};