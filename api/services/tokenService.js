import jwt from "jsonwebtoken";
import crypto from "crypto";
import { config } from "../config/env.js";

function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function signAccessToken(payload) {
  return jwt.sign(payload, config.jwtAccessSecret, {
    expiresIn: config.accessTokenTtl,
  });
}

export function signRefreshToken(payload) {
  // Include a random token id so we can rotate reliably
  const jti = crypto.randomBytes(16).toString("hex");
  return jwt.sign({ ...payload, jti, typ: "refresh" }, config.jwtRefreshSecret, {
    expiresIn: config.refreshTokenTtl,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwtAccessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwtRefreshSecret);
}

export function hashRefreshToken(refreshToken) {
  return sha256(refreshToken);
}

