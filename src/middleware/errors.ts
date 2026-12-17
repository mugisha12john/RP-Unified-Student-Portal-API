import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const requestLogger: RequestHandler = (req, res, next) => {
  const started = Date.now();
  res.on("finish", () =>
    console.info(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`,
    ),
  );
  next();
};

export const notFoundHandler: RequestHandler = (_req, _res, next) =>
  next(new AppError(404, "NOT_FOUND", "Route not found"));

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  if (error instanceof AppError) {
    res.status(error.status).json({
      success: false,
      error: { code: error.code, message: error.message },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    res.status(409).json({
      success: false,
      error: {
        code: "CONFLICT",
        message: "A record with these details already exists",
      },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23514"
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "CONSTRAINT_VIOLATION",
        message: "The submitted values violate a data constraint",
      },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23503"
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_REFERENCE",
        message: "A referenced record does not exist",
      },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23502"
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "MISSING_FIELD",
        message: "A required value is missing",
      },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 413
  ) {
    res.status(413).json({
      success: false,
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request body exceeds the 1 MB limit",
      },
    });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 400
  ) {
    res.status(400).json({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Request body must be valid JSON",
      },
    });
    return;
  }
  console.error(error);
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
    },
  });
};
