import AppError from "../utils/error.js";
import { verifyToken } from "../utils/validation.js";

export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next(
        new AppError("Unauthorized request", 401, "UNAUTHORIZED")
      );
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const decoded = verifyToken(token);

    req.user = decoded;
    req.role = decoded.role;
    

    next(); 
  } catch (err) {
    next(
      new AppError("Invalid or expired token", 401, "INVALID_TOKEN")
    );
  }
};

export const trainerAuthMiddleware = (req, res, next) => {
  if (req.role !== "trainer") {
    return next(
      new AppError("Access denied: Trainers only", 403, "FORBIDDEN")
    );
  }
  next();
}

