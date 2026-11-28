
import pinoHttp from "pino-http";
import logger from "../config/logger.js";

const httpLogger = pinoHttp({
  logger,

  genReqId(req) {
    return req.headers["x-request-id"] || crypto.randomUUID();
  },

  customLogLevel(req, res, err) {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },

  customSuccessMessage(req, res) {
    return `${req.method} ${req.url} completed`;
  },

  customErrorMessage(req, res, err) {
    return `${req.method} ${req.url} failed`;
  },

  autoLogging: true,
});

export default httpLogger;
