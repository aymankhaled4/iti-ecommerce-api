import Joi from "joi";

export const checkoutSchema = Joi.object({
  paymentMethod: Joi.string().valid("card").optional(),
  orderId: Joi.string().trim().required(),
});
