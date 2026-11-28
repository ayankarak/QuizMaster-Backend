
import { Router } from "express";

import AuthController from "../controllers/auth.controller.js";

import authenticate from "../middlewares/auth.middleware.js";

import validate from "../middlewares/validate.middleware.js";

import registerSchema from "../validators/auth/register.validator.js";
import loginSchema from "../validators/auth/login.validator.js";

const router = Router();

// Student registration
router.post("/register", validate(registerSchema), AuthController.register );

// Login
router.post( "/login", validate(loginSchema), AuthController.login );

router.get("/me", authenticate, AuthController.me);

export default router;
