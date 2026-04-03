// import { getUsers, getSpecificUser, addUser, editUser, removeUser } from '../models/user.model.js';
// import jwt from 'jsonwebtoken';

// export const getAllUsers = async (req, res) => {
//     const users = await getUsers();
//     res.json(users);
// }

// export const getUserById = async (req, res) => {
//     let id = req.params.id;
//     let user = await getSpecificUser(id);
//     res.json(user);
// }

// export const createUser = async (req, res) => {
//     let userId = await addUser(req.body);
//     res.status(201).json({ message: 'User added successfully', id: userId });
// }

// export const updateUser = async (req, res) => {
//     let id = req.params.id;
//     await editUser(id, req.body);
//     res.status(200).json({ message: 'User updated successfully' });
// }

// export const deleteUser = async (req, res) => {
//     let id = req.params.id;
//     await removeUser(id);
//     res.status(200).json({ message: 'User deleted successfully' });
// }

// export const register = async (req, res) => {
//     let newUserId = await addUser(req.body);
//     res.status(201).json({ message: 'User registered successfully', id: newUserId });
// }

// export const login = async (req, res) => {
//     let token = jwt.sign({ id: req.user.id, email: req.user.email }, 'secret');
//     res.status(200).json({ message: 'User logged in successfully', token: token });
// }