import db from "../config/firebase.js";
import { sendError } from "../utils/response.js";
import { ROLES } from "../constants/constants.js";

const adminMiddleware = async (req, res, next) => {
    try {
        const userDoc = await db.collection("users").doc(req.user.id).get();

        if (!userDoc.exists) {
            return sendError(res, "User not found", 404);
        }

        const userData = userDoc.data();

        if (userData.role !== ROLES.ADMIN) {
            return sendError(res, "Access denied", 403);
        }

        next();
    } catch (err) {
        next(err);
    }
};

export default adminMiddleware;