import AppError from "../utils/error/AppError.js";

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether the user is authenticated
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    // Check whether the user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("You are not authorized to access this resource", 403)
      );
    }

    next();
  };
};

export default authorize;
