
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

import User from "./user.js";

// Initialize models
const UserModel = User(sequelize, DataTypes);

// Store all models in one object
const db = {
  sequelize,
  User: UserModel,
};

// Named exports
export { sequelize, UserModel };

// Default export
export default db;
