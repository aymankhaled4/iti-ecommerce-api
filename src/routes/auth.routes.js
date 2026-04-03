import { Router } from "express";
import { register, loginByEmail, loginByPhone, verifyEmail } from "../controllers/auth.controller.js";
import { registerSchema, loginByEmailSchema, loginByPhoneSchema } from "../validation/auth.validation.js";
import validate from "../middlewares/validate.middleware.js";
import hashPassword from "../middlewares/hashPassword.middleware.js";
import checkEmail from "../middlewares/checkEmail.middleware.js";
import checkPhone from "../middlewares/checkPhone.middleware.js";
import comparePassword from "../middlewares/comparePassword.middleware.js";

const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), hashPassword, checkEmail, register);
authRoutes.post("/login", validate(loginByEmailSchema), checkEmail, comparePassword, loginByEmail);
authRoutes.post("/login/phone", validate(loginByPhoneSchema), checkPhone, comparePassword, loginByPhone);
authRoutes.get("/verify/:id", verifyEmail);

export default authRoutes;