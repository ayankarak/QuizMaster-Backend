import { Router } from "express";

import authenticate from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/role.middleware.js";

const router = Router();

// Both ADMIN and STUDENT
router.get( "/profile", authenticate, authorize("ADMIN", "STUDENT"), (req, res) => {
    res.status(200).json({
      success: true,
      message: "Profile accessed successfully",
      user: req.user,
    });
  }
);

// ADMIN only
router.get( "/admin-dashboard", authenticate, authorize("ADMIN"), (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: req.user,
    });
  }
);

// STUDENT only
router.get( "/student-dashboard", authenticate, authorize("STUDENT"), (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Student Dashboard",
      user: req.user,
    });
  }
);

export default router;
