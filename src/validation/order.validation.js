import Joi from "joi";
import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/constants.js";

export const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productName: Joi.string().required(),
        quantity: Joi.number().min(1).required(),
        amount: Joi.number().min(1).required(),
      }),
    )
    .required(),
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(ORDER_STATUS))
    .required(),
});

export const updatePaymentStatusSchema = Joi.object({
  paymentStatus: Joi.string()
    .valid(...Object.values(PAYMENT_STATUS))
    .required(),
});
