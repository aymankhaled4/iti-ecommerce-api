import Joi from "joi";

export const createReviewSchema = Joi.object({
    productId: Joi.string().required(),
    orderId: Joi.string().required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().min(10).max(500).required(),
});