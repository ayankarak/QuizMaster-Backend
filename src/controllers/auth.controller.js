import AuthService from "../services/auth.service.js";
import asyncHandler from "../utils/helper/asyncHandler.js";

const AuthController = {
  register: asyncHandler(async (req, res) => {
    const user = await AuthService.register(req.body);

    return res.status(201).json({
      success: true,
      message: "Account registered successfully",
      data: user,
    });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await AuthService.getMe(req.user.id);

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: user,
    });
  }),

  login: asyncHandler(async (req, res) => {
    const result = await AuthService.login(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  }),
};

export default AuthController;
