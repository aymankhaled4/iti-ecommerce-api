import Joi from "joi";
export const createOrderSchema = Joi.object({
  items: Joi.array().items(
    Joi.object({
      productName: Joi.string().required(),
      quantity: Joi.number().min(1).required(),
      amount: Joi.number().min(1).required()
    })
  ).required()
});