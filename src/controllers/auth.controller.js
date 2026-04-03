import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import { createUser, updateUser } from "../models/user.model.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { sendEmail } from "../utils/email.js";

export const register = async (req, res, next) => {
    try {
        const { name, email, phone, password } = req.body;

        const userId = await createUser({ name, email, phone, password });

        await sendEmail({
            to: email,
            subject: "Confirm your email",
            html: `
                <h2>Welcome ${name}!</h2>
                <p>Your account has been created successfully.</p>
                <p>Click below to verify your email:</p>
                <a href="http://localhost:3000/api/auth/verify/${userId}"
                   style="padding:10px 20px; background:#007bff; color:#fff;
                          text-decoration:none; border-radius:5px;">
                    Verify Email
                </a>
            `,
        });

        return sendSuccess(res, { id: userId, name, email, phone }, 201);
    } catch (err) {
        next(err);
    }
};

export const loginByEmail = async (req, res, next) => {
    try {
        const { id, name, email, role } = req.user;

        const token = jwt.sign({ id, email, role }, ENV.JWT_SECRET);

        return sendSuccess(res, { token, user: { id, name, email, role }, });

    } catch (err) {
        next(err);
    }
};

export const loginByPhone = async (req, res, next) => {
    try {
        const { id, name, phone, role } = req.user;

        const token = jwt.sign({ id, phone, role }, ENV.JWT_SECRET,);

        return sendSuccess(res, { token, user: { id, name, phone, role }, });
    } catch (err) {
        next(err);
    }
};

export const verifyEmail = async (req, res, next) => {
    try {
        await updateUser(req.params.id, { isVerified: true });

        return sendSuccess(res, null, 200);
    } catch (err) {
        next(err);
    }
};