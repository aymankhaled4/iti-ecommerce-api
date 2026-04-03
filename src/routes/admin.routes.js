import { Router } from "express";
import { getUsers, getUserById, approveUser, restrictUser, deleteUser } from "../controllers/admin.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";

const adminRoutes = Router();

adminRoutes.use(authMiddleware, adminMiddleware);

adminRoutes.get("/users", getUsers);
adminRoutes.get("/users/:id", getUserById);
adminRoutes.put("/users/:id/approve", approveUser);
adminRoutes.put("/users/:id/restrict", restrictUser);
adminRoutes.delete("/users/:id", deleteUser);

export default adminRoutes;