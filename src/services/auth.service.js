import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import UserRepository from "../repositories/user.repository.js";

import registerDTO from "../dto/auth/register.dto.js";
import userResponseDTO from "../dto/auth/user-response.dto.js";

const AuthService = {
  // Register a new student
  async register(userData) {
    const { email, password } = userData;

    // Check whether email already exists
    const existingUser = await UserRepository.findByEmail(email);

    if (existingUser) {
      const error = new Error("Email is already registered");
      error.statusCode = 409;
      throw error;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Prepare registration data
    const newUserData = registerDTO({
      ...userData,
      password: hashedPassword,
    });

    // Create student account
    const user = await UserRepository.create(newUserData);

    // Return safe user data
    return userResponseDTO(user);
  },

  // Login existing user
  async login(loginData) {
    const { email, password } = loginData;

    // Find user by email
    const user = await UserRepository.findByEmail(email);

    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // Check account status
    if (!user.isActive) {
      const error = new Error("Your account has been deactivated");
      error.statusCode = 403;
      throw error;
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return {
      user: userResponseDTO(user),
      token,
    };
  },
};

export default AuthService;
