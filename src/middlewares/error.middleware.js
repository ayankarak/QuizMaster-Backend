const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  // Log the error with request context
  req.log?.error(
    {
      err,
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
    },
    "Request failed"
  );

  const body = {
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error"
        : err.message,
  };

  // Safe, machine-readable details for client errors (never for 5xx)
  if (statusCode < 500 && err.details) {
    body.data = err.details;
  }

  res.status(statusCode).json(body);
};

export default errorHandler;
