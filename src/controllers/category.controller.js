import { createCategory, findCategoryById, findCategoryByName, updateCategory, deleteCategory, getAllCategories } from "../models/category.model.js";
import { createCategorySchema } from "../validation/category.validation.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const addCategory = async (req, res, next) => {
    try {
        const { error } = createCategorySchema.validate(req.body);
        if (error) return sendError(res, error.details[0].message, 400);

        const existing = await findCategoryByName(req.body.name);
        if (existing) return sendError(res, "Category already exists", 400);

        const categoryId = await createCategory(req.body);
        return sendSuccess(res, { id: categoryId }, 201);
    } catch (err) {
        next(err);
    }
};

export const getCategories = async (req, res) => {
    const result = await getAllCategories();
    return sendSuccess(res, result);
};

export const getCategoryById = async (req, res) => {
    const category = await findCategoryById(req.params.id);
    if (!category || category.isDeleted) return sendError(res, "Category not found", 404);
    return sendSuccess(res, category);
};

export const editCategory = async (req, res) => {
    const category = await findCategoryById(req.params.id);
    if (!category || category.isDeleted) return sendError(res, "Category not found", 404);
    await updateCategory(req.params.id, req.body);
    return sendSuccess(res, null);
};

export const removeCategory = async (req, res) => {
    const category = await findCategoryById(req.params.id);
    if (!category || category.isDeleted) return sendError(res, "Category not found", 404);
    await deleteCategory(req.params.id);
    return sendSuccess(res, null);
};