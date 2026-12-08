import { Sequelize } from "sequelize";
import dotenv from "dotenv";
import fs from "node:fs";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const useSSL = process.env.DB_SSL === "true";

const dialectOptions = useSSL
  ? {
      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
        ...(process.env.DB_SSL_CA_PATH && {
          ca: fs.readFileSync(process.env.DB_SSL_CA_PATH),
        }),
      },
    }
  : {};

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,

    dialectOptions,

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

export default sequelize;
