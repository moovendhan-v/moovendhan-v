import { existsSync } from "node:fs";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";
import { bindings, defineConfig, defineWorker } from "cf/config";

const workersCache = await createWorkersCacheConfig();

// Local runs read .dev.vars only for declared secrets. A deploy must not declare them:
// declared secrets are required, and a new Worker has none yet. Set them in the dashboard.
const localSecrets = existsSync(".dev.vars")
  ? {
      GITHUB_CLIENT_ID: bindings.secret(),
      GITHUB_CLIENT_SECRET: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
    }
  : {};

export default defineConfig({
  worker: defineWorker({
    name: "moovendhan-v",
    entrypoint: "vinext/server/fetch-handler",
    ...workersCache,
    compatibilityDate: "2026-12-25",
    // Needed for node:crypto (the admin session cookie) and process.env.
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Public: it is part of the sign-in address. A variable set only in the dashboard is lost on deploy.
      GITHUB_CLIENT_ID: bindings.text("Ov23lieGfCWdqvIYjQBK"),
      ...localSecrets,
      ...workersCache.env,
    },
  }),
});
