import bcrypt from "bcrypt";
import { sendError } from "../utils/response.js";

const comparePassword = (req, res, next) => {
    const isMatch = bcrypt.compareSync(req.body.password, req.user.password);

    if (!isMatch) {
        return sendError(res, "Invalid password", 401);
    }

    next();
};

export default comparePassword;