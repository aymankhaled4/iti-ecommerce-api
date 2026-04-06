import { checkoutSchema } from "../validation/payment.validation.js";
export const validateCheckout = (req, res, next) => {
  const { error } = checkoutSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};