import { Router } from "express";
import { addProduct, getProducts, getProductById, editProduct, removeProduct } from "../controllers/product.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

const productRoutes = Router();

productRoutes.get("/products", getProducts);
productRoutes.get("/products/:id", getProductById);

productRoutes.post("/products", authMiddleware, adminMiddleware, addProduct);
productRoutes.put("/products/:id", authMiddleware, adminMiddleware, editProduct);
productRoutes.delete("/products/:id", authMiddleware, adminMiddleware, removeProduct);

export default productRoutes;