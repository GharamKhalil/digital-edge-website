import vinext from "vinext";
import { defineConfig, type ViteDevServer } from "vite";
import { readFileSync, existsSync } from "node:fs";
import { readExecutionProfile } from "./scripts/execution-profile.mjs";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";
import { sites } from "./scripts/vite/sites-vite-plugin";
import { connectorPreview } from "./scripts/vite/connector-preview-plugin.mjs";
import { projectDemosEnabled } from "./config/demo-access";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

// تستخدم النسخة الجديدة روابط محلية فقط حتى توفر المنصة إعداداتها الخاصة.
const hostingPath = existsSync(".openai/hosting.json") ? ".openai/hosting.json" : "config/hosting.local.json";
const { d1, r2 } = JSON.parse(readFileSync(hostingPath, "utf8")) as { d1?: string; r2?: string };

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const managedLinux = readExecutionProfile() === "managed-linux";

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async ({ command }) => {
  configureToolEnvironment(process.cwd());

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    // Keep Vinext's navigation module namespace intact when it is dynamically imported by Link.
    build: { rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'vinext-navigation', test: /vinext[\\/]dist[\\/]shims[\\/]navigation\.js/ },
    ] } } } },
    server: {
      ...(managedLinux
        ? { host: "0.0.0.0", allowedHosts: ["terminal.local"] }
        : {}),
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      {
        name: "pause-static-project-demo",
        configureServer(server: ViteDevServer) {
          server.middlewares.use((request, response, next) => {
            let path: string;
            try { path = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname); }
            catch { next(); return; }
            if (!projectDemosEnabled && /^\/static-demos\/jamalak-factory(?:\/(?:index(?:\.html)?)?)?$/i.test(path)) {
              response.writeHead(302, {Location: "/work"});
              response.end();
              return;
            }
            next();
          });
        },
      },
      vinext(),
      sites({ mockAuth: !managedLinux }),
      connectorPreview(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: {
          ...localBindingConfig,
          ...(command === "serve"
            ? {
                services: [
                  {
                    binding: "CONNECTORS",
                    service: "sites-connector-preview",
                    entrypoint: "ConnectorPreview",
                  },
                ],
              }
            : {}),
        },
        ...(command === "serve"
          ? {
              auxiliaryWorkers: [
                {
                  config: {
                    name: "sites-connector-preview",
                    main: "./scripts/connector-preview/worker.mjs",
                    compatibility_date: "2026-05-15",
                  },
                },
              ],
            }
          : {}),
      }),
    ],
  };
});
