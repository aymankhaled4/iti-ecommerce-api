import { sendError } from "../utils/response.js";

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) return sendError(res, error.details[0].message, 400);
    next();
};

export default validate;