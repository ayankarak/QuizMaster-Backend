class AppError extends Error {
  // details: optional machine-readable data (for example { attemptId, status })
  // that the error middleware sends to the client in the response "data" field.
  constructor(message, statusCode = 500, details = null) {
    super(message);

    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
