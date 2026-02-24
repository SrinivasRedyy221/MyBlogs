import { ApiError } from "../utils/ApiError.js";

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, next) {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;

  const isProd = process.env.NODE_ENV === "production";
  const message =
    err instanceof ApiError ? err.message : "Internal server error";

  const payload = {
    error: {
      message,
      ...(err instanceof ApiError && err.code ? { code: err.code } : {}),
      ...(err instanceof ApiError && err.details ? { details: err.details } : {}),
      ...(isProd ? {} : { stack: err?.stack }),
    },
  };

  // Avoid double-sending headers
  if (res.headersSent) return next(err);

  res.status(statusCode).json(payload);
}

