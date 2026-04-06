import { Router } from "express";
import { addCategory, getCategories, getCategoryById, editCategory, removeCategory } from "../controllers/category.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

const categoryRoutes = Router();

categoryRoutes.get("/categories", getCategories);
categoryRoutes.get("/categories/:id", getCategoryById);

categoryRoutes.post("/categories", authMiddleware, adminMiddleware, addCategory);
categoryRoutes.put("/categories/:id", authMiddleware, adminMiddleware, editCategory);
categoryRoutes.delete("/categories/:id", authMiddleware, adminMiddleware, removeCategory);

export default categoryRoutes;