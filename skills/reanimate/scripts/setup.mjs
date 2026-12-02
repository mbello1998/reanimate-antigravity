#!/usr/bin/env node
// Cross-platform setup for reanimate-antigravity scripts (Windows, macOS, Linux).
// Installs dependencies via bun or npm and verifies Playwright Chromium + ffmpeg-static.
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const isWin = process.platform === "win32";
const ffmpegBin = join(HERE, "node_modules", "ffmpeg-static", isWin ? "ffmpeg.exe" : "ffmpeg");
const playwrightDir = join(HERE, "node_modules", "playwright");

function hasCmd(cmd) {
  const r = spawnSync(cmd, ["--version"], { stdio: "ignore", shell: isWin, timeout: 15_000 });
  return r.status === 0;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: HERE, stdio: "inherit", shell: isWin, timeout: 300_000, ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    throw new Error(`Command failed (${r.status}): ${cmd} ${args.join(" ")}`);
  }
}

const useBun = hasCmd("bun");
const pkgMgr = useBun ? "bun" : hasCmd("npm") ? "npm" : null;
if (!pkgMgr) {
  console.error("Error: Node.js/npm or Bun is required.");
  process.exit(1);
}

if (!existsSync(playwrightDir) || !existsSync(ffmpegBin)) {
  console.log(`Installing dependencies with ${pkgMgr}...`);
  if (useBun) {
    run("bun", ["install", "--silent"]);
  } else {
    run("npm", ["install", "--no-audit", "--no-fund"]);
  }
}

const checkChromium = spawnSync(
  process.execPath,
  ["-e", 'import("playwright").then(async ({chromium}) => { const b = await chromium.launch(); await b.close(); console.log("chromium ok"); }).catch(() => process.exit(1))'],
  { cwd: HERE, stdio: "pipe", timeout: 30_000 }
);

if (checkChromium.status !== 0) {
  console.log("Chromium missing for this Playwright version, installing it...");
  if (useBun) {
    run("bunx", ["playwright", "install", "chromium"]);
  } else {
    run("npx", ["playwright", "install", "chromium"]);
  }
} else {
  console.log("chromium ok");
}

if (!existsSync(ffmpegBin)) {
  console.error(`Error: ffmpeg binary not found at ${ffmpegBin}`);
  process.exit(1);
}

const ff = spawnSync(ffmpegBin, ["-hide_banner", "-version"], { encoding: "utf8", timeout: 15_000 });
const firstLine = (ff.stdout || "").split(/\r?\n/)[0];
if (firstLine) console.log(firstLine);
console.log(`ready: ${HERE}`);
