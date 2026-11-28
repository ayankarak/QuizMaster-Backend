import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import UserRepository from "../repositories/user.repository.js";
import registerDTO from "../dto/auth/register.dto.js";
import userResponseDTO from "../dto/auth/user-response.dto.js";
import AppError from "../utils/error/AppError.js";

const AuthService = {
  async register(userData) {
    const { email, password } = userData;

    const existingUser = await UserRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUserData = registerDTO({
      ...userData,
      password: hashedPassword,
    });

    const user = await UserRepository.create(newUserData);

    return userResponseDTO(user);
  },

  async getMe(userId) {
    const user = await UserRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new AppError("User not found or inactive", 404);
    }

    return userResponseDTO(user);
  },

  async login(loginData) {
    const { email, password } = loginData;

    const user = await UserRepository.findByEmail(email);

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    if (!user.isActive) {
      throw new AppError("Your account has been deactivated", 403);
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    if (!process.env.JWT_SECRET) {
      throw new AppError("JWT configuration is missing", 500);
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return {
      user: userResponseDTO(user),
      token,
    };
  },
};

export default AuthService;
