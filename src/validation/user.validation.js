import Joi from "joi";

export const updateProfileSchema = Joi.object({
    name: Joi.string().min(3).max(50),
    phone: Joi.string(),
    address: Joi.object({
        street: Joi.string(),
        city: Joi.string(),
        country: Joi.string(),
        postalCode: Joi.string(),
    }),
    currentPassword: Joi.string(),
    newPassword: Joi.string().min(6),
}).min(1);