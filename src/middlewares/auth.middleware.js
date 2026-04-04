import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import { sendError } from "../utils/response.js";

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return sendError(res, "No token provided", 401);
        }

        const decoded = jwt.verify(token, ENV.JWT_SECRET);

        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
        };

        next();
    } catch (err) {
        return sendError(res, "Invalid or expired token", 401);
    }
};

export default authMiddleware;