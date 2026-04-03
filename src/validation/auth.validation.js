import Joi from "joi";

export const registerSchema = Joi.object({
    name: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().optional(),
    password: Joi.string().min(6).required(),
});

export const loginByEmailSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

export const loginByPhoneSchema = Joi.object({
    phone: Joi.string().required(),
    password: Joi.string().required(),
});