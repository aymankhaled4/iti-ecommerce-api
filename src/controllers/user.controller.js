import bcrypt from "bcrypt";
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

        const { currentPassword, newPassword, ...rest } = req.body;

        if (newPassword && !currentPassword) {
            return sendError(res, "Current password is required", 400);
        }

        if (currentPassword && newPassword) {
            const user = await findUserById(req.user.id);

            const isMatch = bcrypt.compareSync(currentPassword, user.password);
            if (!isMatch) return sendError(res, "Current password is incorrect", 401);

            rest.password = bcrypt.hashSync(newPassword, 10);
        }

        await updateUser(req.user.id, rest);
        const updatedUser = await findUserById(req.user.id);
        return sendSuccess(res, updatedUser);
    } catch (err) {
        next(err);
    }
};