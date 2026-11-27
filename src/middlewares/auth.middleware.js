
import jwt from "jsonwebtoken";
import UserRepository from "../repositories/user.repository.js";
import AppError from "../utils/error/AppError.js";

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication token is required", 401);
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await UserRepository.findById(decoded.id);

    if (!user || !user.isActive) {
      throw new AppError("User account not found or inactive", 401);
    }

    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError) {
      return next(new AppError("Invalid or expired token", 401));
    }

    next(error);
  }
};

export default authenticate;
