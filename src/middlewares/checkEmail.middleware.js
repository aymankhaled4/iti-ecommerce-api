import { findUserByEmail } from "../models/user.model.js";
import { sendError } from "../utils/response.js";

const checkEmail = async (req, res, next) => {
    try {
        const user = await findUserByEmail(req.body.email);

        if (req.url === "/register") {
            if (user) return sendError(res, "Email already exists", 400);
            next();
        } else {
            if (!user || user.isDeleted) return sendError(res, "User not found", 404);
            if (!user.isApproved) return sendError(res, "Your account has been restricted", 403);
            req.user = user;
            next();
        }
    } catch (err) {
        next(err);
    }
};

export default checkEmail;