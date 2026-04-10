import { getWishlist, addToWishlist, removeFromWishlist } from "../models/wishlist.model.js";
import { findProductById } from "../models/product.model.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const getMyWishlist = async (req, res, next) => {
    try {
        const wishlist = await getWishlist(req.user.id);
        return sendSuccess(res, wishlist);
    } catch (err) {
        next(err);
    }
};

export const addProduct = async (req, res, next) => {
    try {
        const product = await findProductById(req.params.productId);
        if (!product || product.isDeleted) return sendError(res, "Product not found", 404);

        const wishlist = await addToWishlist(req.user.id, product);
        return sendSuccess(res, wishlist, 201);
    } catch (err) {
        next(err);
    }
};

export const removeProduct = async (req, res, next) => {
    try {
        const product = await findProductById(req.params.productId);
        if (!product) return sendError(res, "Product not found", 404);

        const wishlist = await removeFromWishlist(req.user.id, req.params.productId);
        return sendSuccess(res, wishlist);
    } catch (err) {
        next(err);
    }
};