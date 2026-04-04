import { findUserById, updateUser } from "../models/user.model.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { updateProfileSchema } from "../validation/user.validation.js";

export const getProfile = async (req, res, next) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) return sendError(res, "User not found", 404);

        return sendSuccess(res, user);
    } catch (err) {
        next(err);
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        const { error } = updateProfileSchema.validate(req.body);
        if (error) return sendError(res, error.details[0].message, 400);

        await updateUser(req.user.id, req.body);

        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};