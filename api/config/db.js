import mongoose from "mongoose";
import { config } from "./env.js";

export async function connectDbWithRetry({
  maxRetries = 10,
  initialDelayMs = 500,
} = {}) {
  let attempt = 0;
  let delay = initialDelayMs;

  while (true) {
    try {
      await mongoose.connect(config.databaseUrl);
      return;
    } catch (err) {
      attempt += 1;
      if (attempt > maxRetries) throw err;
      // eslint-disable-next-line no-console
      console.error(
        `MongoDB connect failed (attempt ${attempt}/${maxRetries}). Retrying in ${delay}ms...`
      );
      await new Promise((r) => setTimeout(r, delay));
      delay = Math.min(delay * 2, 10_000);
    }
  }
}

