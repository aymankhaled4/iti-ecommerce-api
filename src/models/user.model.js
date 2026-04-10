import db from "../config/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { ROLES } from "../constants/constants.js";
import { formatDoc } from "../utils/format.js";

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

    return formatDoc(snapshot.docs[0]);
};

export const findUserByPhone = async (phone) => {
    const snapshot = await db.collection("users")
        .where("phone", "==", phone)
        .limit(1)
        .get();

    if (snapshot.empty) return null;

    return formatDoc(snapshot.docs[0]);
};

export const findUserById = async (id) => {
    const doc = await db.collection("users").doc(id).get();
    if (!doc.exists) return null;
    return formatDoc(doc);
};

export const updateUser = async (id, updateData) => {
    await db.collection("users").doc(id).update({
        ...updateData,
        updatedAt: FieldValue.serverTimestamp(),
    });
};

export const getAllUsers = async () => {
    const snapshot = await db.collection("users").where("isDeleted", "==", false).get();
    return snapshot.docs.map(doc => formatDoc(doc));
};