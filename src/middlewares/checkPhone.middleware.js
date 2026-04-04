import { findUserByPhone } from "../models/user.model.js";
import { sendError } from "../utils/response.js";

const checkPhone = async (req, res, next) => {
    try {
        const user = await findUserByPhone(req.body.phone);

        if (!user) {
            return sendError(res, "User not found", 404);
        }

        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
};

export default checkPhone;