import cors from "cors";
import { config } from "./env.js";
import { ApiError } from "../utils/ApiError.js";

export function corsMiddleware() {
  const defaultDevOrigins = ["http://localhost:3000"];
  const allowed = new Set(
    (config.corsOrigins?.length ? config.corsOrigins : defaultDevOrigins).map(
      (o) => o.replace(/\/$/, "")
    )
  );

  return cors({
    origin(origin, callback) {
      // Allow non-browser tools with no origin (curl, Postman)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (allowed.has(normalized)) return callback(null, true);
      return callback(
        new ApiError(403, `CORS blocked for origin: ${origin}`, {
          code: "CORS_BLOCKED",
        })
      );
    },
    credentials: true,
  });
}

