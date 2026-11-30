import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json";
import { readExecutionProfile } from "./scripts/execution-profile.mjs";
import { sites } from "./build/sites-vite-plugin";
import { execFileSync } from "node:child_process";
import { previewMetadata } from "./scripts/preview-metadata.mjs";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const managedLinux = readExecutionProfile() === "managed-linux";

const localBindingConfig = {
  main: "vinext/server/fetch-handler",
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

export default defineConfig(async ({command}) => {
  const preview = command === 'build' && process.env.GRACE_PREVIEW_BUILD === '1'
    ? previewMetadata(process.env, execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim())
    : null;
  const orderTest = command !== 'build' && process.env.GRACE_ORDER_TEST_MODE === '1';
  // Use Miniflare's local Request.cf placeholder unless fetching is requested.
  process.env.CLOUDFLARE_CF_FETCH_ENABLED ??= "false";
  process.env.WRANGLER_SEND_METRICS ??= "false";

  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.WRANGLER_REGISTRY_PATH ??= ".wrangler/dev-registry";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    define: {__GRACE_PREVIEW__: JSON.stringify(preview)},
    server: {
      ...(managedLinux ? { host: "0.0.0.0", allowedHosts: ["terminal.local"] } : {}),
      ...(isCodexSeatbeltSandbox ? { watch: { useFsEvents: false, usePolling: true } } : {}),
    },
    plugins: [
      vinext(),
      sites({ mockAuth: !managedLinux }),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        ...(orderTest ? {persistState: {path: '.wrangler/order-test'}} : {}),
        // Local delivery credentials belong in dev runtime only, never build artifacts.
        config: {...localBindingConfig, ...(command === 'build' ? {secrets: {required: []}} : {}),
          ...(preview ? {name: 'grace-review', workers_dev: true, preview_urls: true,
            d1_databases: [], r2_buckets: [], vars: {GRACE_ORDERS_ENABLED: '0', GRACE_ORDER_TEST_MODE: '0'}} : {}),
          ...(orderTest ? {vars: {GRACE_ORDER_TEST_MODE: '1'}, d1_databases: [{binding: 'DB', database_name: 'grace-order-test', database_id: '00000000-0000-4000-8000-000000000002'}]} : {})},
      }),
    ],
  };
});
