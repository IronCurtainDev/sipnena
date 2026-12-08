#!/usr/bin/env node
/**
 * Laptop deploy helper: loads VITE_API_KEY from ignored .env.deploy.
 * Usage: pnpm deploy:host <production|dev-test>
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const target = process.argv[2];
const keyByTarget = {
  production: "VITE_API_KEY_PRODUCTION",
  "dev-test": "VITE_API_KEY_DEV_TEST",
};

if (!target || !(target in keyByTarget)) {
  console.error("Usage: pnpm deploy:host <production|dev-test>");
  process.exit(1);
}

const envPath = resolve(process.cwd(), ".env.deploy");
if (!existsSync(envPath)) {
  console.error(
    "Missing .env.deploy. Copy .env.deploy.example and set the host keys.",
  );
  process.exit(1);
}

const parsed = Object.fromEntries(
  readFileSync(envPath, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const i = line.indexOf("=");
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    }),
);

const keyName = keyByTarget[target];
const viteApiKey = parsed[keyName];
if (!viteApiKey || viteApiKey === "dev-demo-api-key") {
  console.error(`Set a real ${keyName} in .env.deploy before deploying.`);
  process.exit(1);
}

const env = {
  ...process.env,
  VITE_API_KEY: viteApiKey,
  // deploy.mjs only allows production under CI; laptop host deploys use this helper.
  ...(target === "production" ? { CI: "true" } : {}),
};

console.log(`Deploying ${target} using ${keyName} from .env.deploy…`);
const result = spawnSync(
  "pnpm",
  ["exec", "node", "tools/deploy.mjs", target],
  { stdio: "inherit", env },
);
process.exit(result.status ?? 1);
