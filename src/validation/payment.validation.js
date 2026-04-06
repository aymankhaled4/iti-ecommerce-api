import Joi from "joi";
const orderSchema = Joi.object({
  productName: Joi.string().required(),
  amount: Joi.number().required(),
  quantity: Joi.number().optional(),
});

export const checkoutSchema = Joi.object({
  orders: Joi.array().items(orderSchema).min(1).required(),
  paymentMethod: Joi.string().valid("card").required(),
  orderId: Joi.string().trim().required(),
});
