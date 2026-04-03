import { sendError } from "../utils/response.js";

const errorMiddleware = (err, req, res, next) => {
    console.error(err.message);

    const statusCode = err.statusCode || 500;
    const message = err.message || "Something went wrong";

    return sendError(res, message, statusCode);
};

export default errorMiddleware;