import { createProduct, findProductById, updateProduct, deleteProduct, getAllProducts } from "../models/product.model.js";
import { findCategoryById } from "../models/category.model.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { productQuerySchema, createProductSchema, updateProductSchema } from "../validation/product.validation.js";

export const addProduct = async (req, res, next) => {
    try {
        const { error } = createProductSchema.validate(req.body);
        if (error) return sendError(res, error.details[0].message, 400);

        const category = await findCategoryById(req.body.categoryId);
        if (!category || category.isDeleted) return sendError(res, "Category not found", 404);

        const productId = await createProduct({
            ...req.body,
            categoryName: category.name
        });
        return sendSuccess(res, { id: productId }, 201);
    } catch (err) {
        next(err);
    }
};

export const getProducts = async (req, res, next) => {
    try {
        const { error } = productQuerySchema.validate(req.query);
        if (error) return sendError(res, error.details[0].message, 400);

        const result = await getAllProducts(req.query);
        return sendSuccess(res, result);
    } catch (err) {
        next(err);
    }
};

export const getProductById = async (req, res, next) => {
    try {
        const product = await findProductById(req.params.id);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        return sendSuccess(res, product);
    } catch (err) {
        next(err);
    }
};

export const editProduct = async (req, res, next) => {
    try {
        const { error } = updateProductSchema.validate(req.body);
        if (error) return sendError(res, error.details[0].message, 400);

        const product = await findProductById(req.params.id);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        if (req.body.categoryId) {
            const category = await findCategoryById(req.body.categoryId);
            if (!category || category.isDeleted) return sendError(res, "Category not found", 404);
            req.body.categoryName = category.name;
        }

        const updatedProduct = await updateProduct(req.params.id, req.body);
        return sendSuccess(res, updatedProduct);
    } catch (err) {
        next(err);
    }
};

export const removeProduct = async (req, res, next) => {
    try {
        const product = await findProductById(req.params.id);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        await deleteProduct(req.params.id);
        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};