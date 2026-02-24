import bcryptjs from "bcryptjs";
import User from "../models/user.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../services/tokenService.js";
import { config } from "../config/env.js";

function cookieOptions() {
  const isProd = config.nodeEnv === "production";
  return {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
  };
}

function safeUser(userDoc) {
  return { id: String(userDoc._id), username: userDoc.username };
}

export const register = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const passwordHash = await bcryptjs.hash(password, 10);
  try {
    const userDoc = await User.create({ username, password: passwordHash });
    res.status(201).json({ user: safeUser(userDoc) });
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(409, "Username already exists", {
        code: "USERNAME_EXISTS",
      });
    }
    throw err;
  }
});

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const userDoc = await User.findOne({ username }).select("+password");
  if (!userDoc) {
    throw new ApiError(401, "Invalid username or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const ok = await bcryptjs.compare(password, userDoc.password);
  if (!ok) {
    throw new ApiError(401, "Invalid username or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const user = safeUser(userDoc);
  const accessToken = signAccessToken({ id: user.id, username: user.username });
  const refreshToken = signRefreshToken({ id: user.id, username: user.username });

  userDoc.refreshTokenHash = hashRefreshToken(refreshToken);
  await userDoc.save();

  res
    .cookie("refreshToken", refreshToken, {
      ...cookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({ accessToken, user });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    throw new ApiError(401, "Missing refresh token", { code: "NO_REFRESH" });
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new ApiError(401, "Invalid or expired refresh token", {
      code: "REFRESH_INVALID",
    });
  }

  const userDoc = await User.findById(decoded.id).select("+refreshTokenHash");
  if (!userDoc || !userDoc.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh session", { code: "NO_SESSION" });
  }

  const incomingHash = hashRefreshToken(refreshToken);
  if (incomingHash !== userDoc.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh session", { code: "SESSION_MISMATCH" });
  }

  // Rotate refresh token
  const user = safeUser(userDoc);
  const newAccessToken = signAccessToken({ id: user.id, username: user.username });
  const newRefreshToken = signRefreshToken({ id: user.id, username: user.username });
  userDoc.refreshTokenHash = hashRefreshToken(newRefreshToken);
  await userDoc.save();

  res
    .cookie("refreshToken", newRefreshToken, {
      ...cookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({ accessToken: newAccessToken, user });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await User.findByIdAndUpdate(decoded.id, { $unset: { refreshTokenHash: 1 } });
    } catch (err) {
      // If it's invalid/expired, still clear cookie.
    }
  }

  res
    .cookie("refreshToken", "", { ...cookieOptions(), maxAge: 0 })
    .status(200)
    .json({ success: true });
});

