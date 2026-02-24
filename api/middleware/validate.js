import { ApiError } from "../utils/ApiError.js";

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(
        new ApiError(422, "Validation error", {
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        })
      );
    }
    req.body = parsed.data;
    next();
  };
}

