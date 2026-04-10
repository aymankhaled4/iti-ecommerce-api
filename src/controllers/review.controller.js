import { createReview, getReviewsByProduct, findReviewByUserAndProduct, findReviewById, deleteReview } from "../models/review.model.js";
import { findProductById, updateProductRating } from "../models/product.model.js";
import { getOrderById } from "../models/order.model.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { ROLES } from "../constants/constants.js";
import { createReviewSchema } from "../validation/review.validation.js";

export const addReview = async (req, res, next) => {
    try {
        const { error } = createReviewSchema.validate(req.body);
        if (error) return sendError(res, error.details[0].message, 400);

        const { productId, orderId, rating, comment } = req.body;

        const product = await findProductById(productId);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        const order = await getOrderById(orderId);
        if (!order) return sendError(res, "Order not found", 404);
        if (order.userId !== req.user.id) return sendError(res, "This order is not yours", 403);

        const productInOrder = order.items.some(item => item.productId === productId);
        if (!productInOrder) return sendError(res, "You did not purchase this product", 400);

        const existingReview = await findReviewByUserAndProduct(req.user.id, productId);
        if (existingReview) return sendError(res, "You already reviewed this product", 400);

        const review = await createReview({
            userId: req.user.id,
            productId,
            orderId,
            rating,
            comment,
        });
        await updateProductRating(productId);
        return sendSuccess(res, review, 201);
    } catch (err) {
        next(err);
    }
};

export const getProductReviews = async (req, res, next) => {
    try {
        const product = await findProductById(req.params.productId);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        const reviews = await getReviewsByProduct(req.params.productId);
        return sendSuccess(res, reviews);
    } catch (err) {
        next(err);
    }
};

export const removeReview = async (req, res, next) => {
    try {
        const review = await findReviewById(req.params.id);
        if (!review) return sendError(res, "Review not found", 404);

        if (review.userId !== req.user.id && req.user.role !== ROLES.ADMIN) {
            return sendError(res, "Access denied", 403);
        }
        await deleteReview(req.params.id);
        await updateProductRating(review.productId);
        return sendSuccess(res, null);
    } catch (err) {
        next(err);
    }
};