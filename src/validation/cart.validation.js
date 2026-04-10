import Joi from "joi";

export const addToCartSchema = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required(),
});

export const updateCartQuantitySchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(1000).required(),
});
