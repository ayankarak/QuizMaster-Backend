import "dotenv/config";

import app from "./app.js";
import sequelize from "./config/database.js";
import "./models/index.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    await sequelize.authenticate();

    console.log("MySQL database connected successfully");

    app.listen(PORT, () => {
      console.log(`QuizMaster API running on port ${PORT}`);
      console.log(`Server URL: http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Unable to start QuizMaster server:", error.message);
    process.exit(1);
  }
};

startServer();
