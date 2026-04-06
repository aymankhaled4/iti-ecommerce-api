import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const userRoutes = Router();

userRoutes.get("/me", authMiddleware, getProfile);
userRoutes.put("/me", authMiddleware, updateProfile);

export default userRoutes;