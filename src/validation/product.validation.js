import Joi from "joi";

export const createProductSchema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    description: Joi.string().min(10).max(1000).required(),
    price: Joi.number().positive().required(),
    categoryId: Joi.string().required(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    stock: Joi.number().integer().min(1).required(),
});

export const updateProductSchema = Joi.object({
    name: Joi.string().min(3).max(100).optional(),
    description: Joi.string().min(10).max(1000).optional(),
    price: Joi.number().positive().optional(),
    categoryId: Joi.string().optional(),
    isAvailable: Joi.boolean().optional(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    stock: Joi.number().integer().min(1).optional(),
}).min(1);

export const productQuerySchema = Joi.object({
    name: Joi.string().optional(),
    categoryId: Joi.string().optional(),
    minPrice: Joi.number().positive().optional(),
    maxPrice: Joi.number().positive().optional(),
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
});