import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  PORT: z.coerce.number().int().positive().optional(),

  DATABASE: z.string().min(1, "DATABASE is required"),

  // CORS: comma-separated list of allowed origins
  CORS_ORIGINS: z.string().optional(),
  BASE_URL: z.string().optional(), // legacy support (previously used in your code)

  // JWT secrets (fallback to legacy SECRET)
  JWT_ACCESS_SECRET: z.string().optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  SECRET: z.string().optional(),

  ACCESS_TOKEN_TTL: z.string().optional(), // e.g. "15m"
  REFRESH_TOKEN_TTL: z.string().optional(), // e.g. "7d"
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  // Fail fast in production; in dev show validation errors.
  // eslint-disable-next-line no-console
  console.error(parsed.error.format());
  throw new Error("Invalid environment configuration");
}

const env = parsed.data;

function computeCorsOrigins(nodeEnv) {
  const fromList =
    env.CORS_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) || [];
  const fromLegacy = env.BASE_URL ? [env.BASE_URL] : [];
  const devDefaults =
    nodeEnv === "production" ? [] : ["http://localhost:3000"];

  // de-dup + normalize
  const all = [...devDefaults, ...fromList, ...fromLegacy].map((o) =>
    o.replace(/\/$/, "")
  );
  return Array.from(new Set(all));
}

export const config = {
  nodeEnv: env.NODE_ENV ?? "development",
  port: env.PORT ?? 4000,
  databaseUrl: env.DATABASE,

  corsOrigins: computeCorsOrigins(env.NODE_ENV ?? "development"),

  jwtAccessSecret: env.JWT_ACCESS_SECRET || env.SECRET || "dev_access_secret",
  jwtRefreshSecret: env.JWT_REFRESH_SECRET || env.SECRET || "dev_refresh_secret",
  accessTokenTtl: env.ACCESS_TOKEN_TTL || "15m",
  refreshTokenTtl: env.REFRESH_TOKEN_TTL || "7d",
};

