import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { logger } from "../utils/logger";
import { env } from "../config/env";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // AppError (بما فيها BadRequestError, NotFoundError, ...)
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(err.message, { stack: err.stack });
    }
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...((err as any).details && { details: (err as any).details }),
    });
    return;
  }

  // Multer errors
  if (err.name === "MulterError") {
    const multerErr = err as any;
    let message = "File upload error";
    if (multerErr.code === "LIMIT_FILE_SIZE") {
      message = `File too large. Max size: ${env.maxFileSizeMB}MB`;
    } else if (multerErr.code === "LIMIT_FILE_COUNT") {
      message = "Too many files";
    } else if (multerErr.code === "LIMIT_UNEXPECTED_FILE") {
      message = `Unexpected file field: ${multerErr.field}`;
    }
    res.status(400).json({ success: false, message });
    return;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    res.status(400).json({
      success: false,
      message: "Validation error",
      details: (err as any).errors,
    });
    return;
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    res.status(409).json({
      success: false,
      message: "Duplicate key error",
      details: (err as any).keyValue,
    });
    return;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
    return;
  }

  // Unknown error
  logger.error("Unhandled error", { message: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    message:
      env.nodeEnv === "production" ? "Internal server error" : err.message,
    ...(env.nodeEnv !== "production" && { stack: err.stack }),
  });
}
