import { Router } from "express";
import { addProduct, getProducts, getProductById, editProduct, removeProduct } from "../controllers/product.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createProductSchema, updateProductSchema } from "../validation/product.validation.js";

const productRoutes = Router();

productRoutes.get("/", getProducts);
productRoutes.get("/:id", getProductById);

productRoutes.post("/", authMiddleware, adminMiddleware, validate(createProductSchema), addProduct);
productRoutes.put("/:id", authMiddleware, adminMiddleware, validate(updateProductSchema), editProduct);
productRoutes.delete("/:id", authMiddleware, adminMiddleware, removeProduct);

export default productRoutes;