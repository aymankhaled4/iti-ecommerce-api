import { Router } from "express";
import { addCategory, getCategories, getCategoryById, editCategory, removeCategory } from "../controllers/category.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../validation/category.validation.js";

const categoryRoutes = Router();

categoryRoutes.get("/", authMiddleware, getCategories);
categoryRoutes.get("/:id", authMiddleware, getCategoryById);

categoryRoutes.post("/", authMiddleware, adminMiddleware, validate(createCategorySchema), addCategory);
categoryRoutes.put("/:id", authMiddleware, adminMiddleware, validate(updateCategorySchema), editCategory);
categoryRoutes.delete("/:id", authMiddleware, adminMiddleware, removeCategory);

export default categoryRoutes;