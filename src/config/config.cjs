require("dotenv").config();

const fs = require("node:fs");

const createDatabaseConfig = (environment) => {
  const isProduction = environment === "production";
  const useSSL = process.env.DB_SSL === "true";

  return {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,

    ...(useSSL && {
      dialectOptions: {
        ssl: {
          minVersion: "TLSv1.2",
          rejectUnauthorized: true,
          ...(process.env.DB_SSL_CA_PATH && {
            ca: fs.readFileSync(
              process.env.DB_SSL_CA_PATH
            ),
          }),
        },
      },
    }),
  };
};

module.exports = {
  development: createDatabaseConfig("development"),
  test: createDatabaseConfig("test"),
  production: createDatabaseConfig("production"),
};
