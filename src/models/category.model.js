import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { formatDoc } from "../utils/format.js";

export const createCategory = async (data) => {
    const newCategory = {
        name: data.name,
        description: data.description || null,
        isDeleted: false,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("categories").add(newCategory);
    const doc = await docRef.get();
    return formatDoc(doc);
};

export const findCategoryById = async (id) => {
    const doc = await db.collection("categories").doc(id).get();
    if (!doc.exists) return null;
    return formatDoc(doc);
};

export const findCategoryByName = async (name) => {
    const snapshot = await db.collection("categories")
        .where("name", "==", name)
        .where("isDeleted", "==", false)
        .get();
    if (snapshot.empty) return null;
    return formatDoc(snapshot.docs[0]);
};

export const updateCategory = async (id, updateData) => {
    await db.collection("categories").doc(id).update({
        ...updateData,
        updatedAt: FieldValue.serverTimestamp(),
    });
    const doc = await db.collection("categories").doc(id).get();
    return formatDoc(doc);
};

export const deleteCategory = async (id) => {
    await db.collection("categories").doc(id).update({
        isDeleted: true,
        updatedAt: FieldValue.serverTimestamp(),
    });
};

export const getAllCategories = async () => {
    const snapshot = await db.collection("categories").where("isDeleted", "==", false).get();
    return snapshot.docs.map(doc => formatDoc(doc));
};