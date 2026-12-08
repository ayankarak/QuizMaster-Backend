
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

    logger.info("Database connected successfully");

    const server = app.listen(PORT, "0.0.0.0", () => {
      logger.info(
        { port: PORT },
        "QuizMaster API server started"
      );
    });

    server.on("error", (error) => {
      logger.error({ err: error }, "Server startup failed");
      process.exit(1);
    });

  } catch (error) {
    logger.error({ err: error }, "Unable to start QuizMaster server");
    process.exit(1);
  }
};

startServer();
