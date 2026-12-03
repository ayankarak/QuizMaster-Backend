import express from "express";

import AdminController from "../controllers/admin.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles("ADMIN"));

router.get("/dashboard", (req, res, next) =>
  AdminController.getDashboard(req, res, next)
);

export default router;