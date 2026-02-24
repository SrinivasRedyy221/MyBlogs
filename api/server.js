import { createApp } from "./app.js";
import { connectDbWithRetry } from "./config/db.js";
import { config } from "./config/env.js";

async function main() {
  await connectDbWithRetry();

  const app = createApp();
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on port ${config.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Fatal startup error:", err);
  process.exit(1);
});
