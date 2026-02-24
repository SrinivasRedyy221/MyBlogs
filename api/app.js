import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import morgan from "morgan";

import { corsMiddleware } from "./config/cors.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { config } from "./config/env.js";
import { login, logout, refresh, register } from "./controllers/authController.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(mongoSanitize());
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(corsMiddleware());

  if (config.nodeEnv !== "test") {
    app.use(morgan("combined"));
  }

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 200,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/", (req, res) => {
    res.status(200).json({ ok: true, name: "MyBlogs API" });
  });

  // New API namespaces
  app.use("/auth", authRoutes);
  app.use("/users", userRoutes);
  app.use("/posts", postRoutes);

  // Legacy compatibility (so old clients won't break)
  app.post("/register", register);
  app.post("/login", login);
  app.post("/refresh", refresh);
  app.post("/logout", logout);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

