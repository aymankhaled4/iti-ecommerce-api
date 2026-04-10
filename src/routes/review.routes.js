import { Router } from "express";
import { addReview, getProductReviews, removeReview } from "../controllers/review.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const reviewRoutes = Router();

reviewRoutes.get("/reviews/product/:productId", getProductReviews);
reviewRoutes.post("/reviews", authMiddleware, addReview);
reviewRoutes.delete("/reviews/:id", authMiddleware, removeReview);

export default reviewRoutes;