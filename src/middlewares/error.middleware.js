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

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error"
        : err.message,
  });
};

export default errorHandler;
