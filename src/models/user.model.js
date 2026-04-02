import db from '../config/firebase.js';

export const getUsers = async (req, res) => {
    let usersRef = await db.collection('users').get();
    return usersRef.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export const getSpecificUser = async (id) => {
    let user = await db.collection('users').doc(id).get();
    return { id: user.id, ...user.data() };
}

export const addUser = async (data) => {
    let user = await db.collection('users').add(
        {
            name: data.name,
            age: data.age,
            password: data.password,
            email: data.email,
            isConfirmed: false,
            role: "user",
            createdAt: Date.now(),
            updatedAt: Date.now()
        }
    );
    return user.id
}

export const editUser = async (id, data) => {
    await db.collection('users').doc(id).update(data);
}

export const removeUser = async (id) => {
    await db.collection('users').doc(id).delete();
}