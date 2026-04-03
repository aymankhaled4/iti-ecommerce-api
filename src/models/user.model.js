import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { ROLES } from "../constants/constants.js";

export const createUser = async (userData) => {
    const newUser = {
        name: userData.name,
        email: userData.email || null,
        phone: userData.phone || null,
        password: userData.password,
        role: ROLES.CUSTOMER,
        isDeleted: false,
        isApproved: true,
        isVerified: false,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("users").add(newUser);
    return docRef.id;
};

export const findUserByEmail = async (email) => {
    const snapshot = await db.collection("users")
        .where("email", "==", email)
        .limit(1)
        .get();

    if (snapshot.empty) return null;

    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const findUserByPhone = async (phone) => {
    const snapshot = await db.collection("users")
        .where("phone", "==", phone)
        .limit(1)
        .get();

    if (snapshot.empty) return null;

    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const findUserById = async (id) => {
    const doc = await db.collection("users").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
};

export const updateUser = async (id, updateData) => {
    await db.collection("users").doc(id).update({
        ...updateData,
        updatedAt: FieldValue.serverTimestamp(),
    });
};

export const getAllUsers = async () => {
    const snapshot = await db.collection("users").where("isDeleted", "==", false).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};