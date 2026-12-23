#!/usr/bin/env node
/**
 * Recreate machine-local setup from the git handoff.
 * Does not print secrets. Does not run neon login.
 *
 *   node .agents/skills/machine-sync/scripts/replicate.mjs
 *
 * Exit codes: 0 ok, 1 missing tools or repo, 2 Neon login required.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));

function quoteWin(arg) {
  if (!/[\s"]/u.test(arg)) return arg;
  return `"${String(arg).replace(/"/g, '\\"')}"`;
}

function run(command, args, options = {}) {
  if (process.platform === "win32") {
    return spawnSync([command, ...args.map(quoteWin)].join(" "), {
      encoding: "utf8",
      shell: true,
      ...options,
    });
  }
  return spawnSync(command, args, {
    encoding: "utf8",
    ...options,
  });
}

function findRepoRoot(start) {
  let dir = start;
  while (true) {
    if (existsSync(join(dir, ".git")) || existsSync(join(dir, "MACHINE_HANDOFF.md"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) return start;
    dir = parent;
  }
}

function isGameRepo(root) {
  return existsSync(join(root, "neon.ts")) || existsSync(join(root, "pnpm-workspace.yaml"));
}

function siblingGame(websiteRoot) {
  const candidate = resolve(websiteRoot, "..", "omurtag");
  return existsSync(join(candidate, ".git")) ? candidate : null;
}

function siblingWebsite(gameRoot) {
  const parent = resolve(gameRoot, "..");
  const names = ["Pine Fig web page", "pine-fig-web-page", "Test 1"];
  for (const name of names) {
    const candidate = join(parent, name);
    if (existsSync(join(candidate, "MACHINE_HANDOFF.md"))) return candidate;
  }
  return null;
}

function commandOk(command, args = ["--version"]) {
  const result = run(command, args);
  return result.status === 0;
}

function readState(websiteRoot) {
  return JSON.parse(readFileSync(join(websiteRoot, "setup", "machine-state.json"), "utf8"));
}

function dbNameFromUrl(url) {
  const match = url.match(/\/([^/?]+)(\?|$)/);
  return match ? match[1] : "";
}

function envValue(text, key) {
  const match = text.match(new RegExp(`^${key}=(.*)$`, "m"));
  return match ? match[1].trim().replace(/^"|"$/g, "") : "";
}

function setEnvValue(text, key, value) {
  const line = `${key}=${value}`;
  if (new RegExp(`^${key}=`, "m").test(text)) {
    return text.replace(new RegExp(`^${key}=.*$`, "m"), line);
  }
  return `${text.trimEnd()}\n${line}\n`;
}

function connectionString(projectId, database) {
  const result = run("neon", [
    "connection-string",
    "production",
    "--project-id",
    projectId,
    "--database-name",
    database,
    "--pooled",
    "--ssl",
    "require",
  ]);
  if (result.status !== 0) {
    throw new Error(`neon connection-string failed for ${database}`);
  }
  const url = (result.stdout || "").trim();
  if (!/^postgres(ql)?:\/\//.test(url) || dbNameFromUrl(url) !== database) {
    throw new Error(`neon connection-string returned an unexpected value for ${database}`);
  }
  return url;
}

const startRoot = findRepoRoot(resolve(SCRIPT_DIR, "../../.."));
const websiteRoot = isGameRepo(startRoot) ? siblingWebsite(startRoot) : startRoot;
const gameRoot = isGameRepo(startRoot) ? startRoot : siblingGame(websiteRoot);

if (!websiteRoot || !existsSync(join(websiteRoot, "setup", "machine-state.json"))) {
  console.error("Website repo with setup/machine-state.json was not found.");
  process.exit(1);
}
if (!gameRoot) {
  console.error("Game repo omurtag was not found next to the website repo.");
  process.exit(1);
}

const missing = [];
if (!commandOk("git")) missing.push("git");
if (!commandOk("node")) missing.push("node");
if (missing.length > 0) {
  console.error(`Missing tools: ${missing.join(", ")}`);
  process.exit(1);
}

if (!commandOk("pnpm")) {
  const installPnpm = run("npm", ["install", "-g", "pnpm"]);
  if (installPnpm.status !== 0 || !commandOk("pnpm")) {
    console.error("pnpm is missing and could not be installed.");
    process.exit(1);
  }
}
if (!commandOk("neon")) {
  const installNeon = run("npm", ["install", "-g", "neon@latest"]);
  if (installNeon.status !== 0 || !commandOk("neon")) {
    console.error("Neon CLI is missing and could not be installed.");
    process.exit(1);
  }
}

const nodeVersion = (run("node", ["-v"]).stdout || "").trim();
const nodeMajor = Number((nodeVersion.replace(/^v/, "").split(".")[0]) || 0);
if (nodeMajor < 24) {
  console.error(`Node ${nodeVersion} is too old. Need Node 24 or newer.`);
  process.exit(1);
}

const pullWebsite = run("git", ["-C", websiteRoot, "pull", "--ff-only"]);
const pullGame = run("git", ["-C", gameRoot, "pull", "--ff-only"]);
if (pullWebsite.status !== 0) {
  console.error("Website repo could not fast-forward. Resolve git state, then rerun.");
  process.exit(1);
}
if (pullGame.status !== 0) {
  console.error("Game repo could not fast-forward. Resolve git state, then rerun.");
  process.exit(1);
}

const sync = run("node", [
  join(websiteRoot, ".agents", "skills", "machine-sync", "scripts", "sync.mjs"),
  "--user",
]);
if (sync.status !== 0) {
  console.error(sync.stderr || sync.stdout || "skill sync failed");
  process.exit(1);
}

const neonMe = run("neon", ["me", "-o", "json"]);
if (neonMe.status !== 0) {
  console.error("Neon is not signed in on this machine. Run neon login, then rerun this script.");
  process.exit(2);
}

const state = readState(websiteRoot);
const projectId = state.neon.projectId;
const appDb = state.neon.database;
const testDb = state.neon.testDatabase;
const envPath = join(gameRoot, ".env");
const examplePath = join(gameRoot, ".env.example");
let envText = existsSync(envPath)
  ? readFileSync(envPath, "utf8")
  : readFileSync(examplePath, "utf8");

const currentDb = dbNameFromUrl(envValue(envText, "DATABASE_URL"));
const currentTestDb = dbNameFromUrl(envValue(envText, "TEST_DATABASE_URL"));
if (currentDb !== appDb || currentTestDb !== testDb) {
  envText = setEnvValue(envText, "DATABASE_URL", connectionString(projectId, appDb));
  envText = setEnvValue(envText, "TEST_DATABASE_URL", connectionString(projectId, testDb));
}

const cookie = envValue(envText, "COOKIE_SECRET");
if (!cookie || cookie === "change-me-to-32+-random-characters") {
  envText = setEnvValue(envText, "COOKIE_SECRET", randomBytes(32).toString("base64url"));
}

writeFileSync(envPath, envText.endsWith("\n") ? envText : `${envText}\n`, { encoding: "utf8" });

const install = run("pnpm", ["install"], { cwd: gameRoot });
if (install.status !== 0) {
  console.error("pnpm install failed in the game repo.");
  process.exit(1);
}

const written = readFileSync(envPath, "utf8");
console.log("Replicated machine setup.");
console.log(`- website: ${websiteRoot}`);
console.log(`- game: ${gameRoot}`);
console.log(`- DATABASE_URL database: ${dbNameFromUrl(envValue(written, "DATABASE_URL"))}`);
console.log(`- TEST_DATABASE_URL database: ${dbNameFromUrl(envValue(written, "TEST_DATABASE_URL"))}`);
console.log("- skills synced");
console.log("- .env written locally and not committed");
