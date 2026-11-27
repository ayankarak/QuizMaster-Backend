
import { UserModel } from "../models/index.js";

const UserRepository = {
  // Create a new user
  async create(userData) {
    return await UserModel.create(userData);
  },

  // Find user by email
  async findByEmail(email) {
    return await UserModel.findOne({
      where: { email },
    });
  },

  // Find user by ID
  async findById(id) {
    return await UserModel.findByPk(id);
  },

  // Get all users
  async findAll() {
    return await UserModel.findAll({
      attributes: {
        exclude: ["password"],
      },
      order: [["createdAt", "DESC"]],
    });
  },

  // Find all students
  async findAllStudents() {
    return await UserModel.findAll({
      where: { role: "STUDENT" },
      attributes: {
        exclude: ["password"],
      },
      order: [["createdAt", "DESC"]],
    });
  },

  // Update user
  async update(id, updateData) {
    const user = await UserModel.findByPk(id);

    if (!user) return null;

    return await user.update(updateData);
  },

  // Delete user
  async delete(id) {
    const user = await UserModel.findByPk(id);

    if (!user) return null;

    await user.destroy();
    return user;
  },
};

export default UserRepository;
