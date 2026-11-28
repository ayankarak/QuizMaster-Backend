import "dotenv/config";

import app from "./app.js";
import sequelize from "./config/database.js";
import "./models/index.js";

import logger from "./config/logger.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    await sequelize.authenticate();

    logger.info("MySQL database connected successfully");

    app.listen(PORT, () => {
      logger.info(
        { port: PORT },
        "QuizMaster API server started"
      );
    });

  } catch (error) {
    console.error("Unable to start QuizMaster server:", error.message);
    process.exit(1);
  }
};

startServer();
