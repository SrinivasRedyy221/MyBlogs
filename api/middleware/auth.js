import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../services/tokenService.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) {
    return next(new ApiError(401, "Missing access token", { code: "NO_TOKEN" }));
  }

  try {
    const decoded = verifyAccessToken(token);
    req.auth = { userId: decoded.id, username: decoded.username };
    return next();
  } catch (err) {
    return next(new ApiError(401, "Invalid or expired access token", { code: "TOKEN_INVALID" }));
  }
}

