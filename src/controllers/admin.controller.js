import { getAllUsers, findUserById, updateUser } from "../models/user.model.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const getUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();
        return sendSuccess(res, users);
    } catch (err) {
        next(err);
    }
};

export const approveUser = async (req, res, next) => {
    try {
        const user = await findUserById(req.params.id);
        if (!user) return sendError(res, "User not found", 404);

        await updateUser(req.params.id, { isApproved: true });
        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};

export const restrictUser = async (req, res, next) => {
    try {
        const user = await findUserById(req.params.id);
        if (!user) return sendError(res, "User not found", 404);

        await updateUser(req.params.id, { isApproved: false });
        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        const user = await findUserById(req.params.id);
        if (!user) return sendError(res, "User not found", 404);

        await updateUser(req.params.id, { isDeleted: true });
        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};

export const getUserById = async (req, res, next) => {
    try {
        const user = await findUserById(req.params.id);
        if (!user) return sendError(res, "User not found", 404);

        return sendSuccess(res, user);
    } catch (err) {
        next(err);
    }
}