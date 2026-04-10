import { Router } from "express";
import { getMyWishlist, addProduct, removeProduct } from "../controllers/wishlist.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const wishlistRoutes = Router();

wishlistRoutes.get("/wishlist", authMiddleware, getMyWishlist);
wishlistRoutes.post("/wishlist/:productId", authMiddleware, addProduct);
wishlistRoutes.delete("/wishlist/:productId", authMiddleware, removeProduct);

export default wishlistRoutes;