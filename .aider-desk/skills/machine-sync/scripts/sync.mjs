#!/usr/bin/env node
/**
 * Copy the canonical skill pack to every known agent folder in the website and
 * game repos, and remove leftover user-level copies of that pack.
 *
 * Usage:
 *   node .agents/skills/machine-sync/scripts/sync.mjs
 *   node .agents/skills/machine-sync/scripts/sync.mjs --check
 */
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = resolve(SCRIPT_DIR, "..");
const CANONICAL_FROM_SKILL = resolve(SKILL_DIR, "..");

const PROJECT_SKILL_ROOTS = [
  ".agents/skills",
  ".claude/skills",
  ".cursor/skills",
  ".grok/skills",
  ".github/skills",
  ".codex/skills",
  ".gemini/skills",
  ".cline/skills",
  ".windsurf/skills",
  ".opencode/skills",
  ".kiro/skills",
  ".continue/skills",
  ".trae/skills",
  ".aider-desk/skills",
  ".bob/skills",
  ".codeartsdoer/skills",
  ".codebuddy/skills",
  ".codemaker/skills",
  ".forge/skills",
  ".inferencesh/skills",
  ".jazz/skills",
  ".kode/skills",
  ".lingma/skills",
  ".moxby/skills",
  ".terramind/skills",
  ".tinycloud/skills",
  ".neovate/skills",
  ".adal/skills",
  "agent/skills",
];

const USER_SKILL_ROOTS = [
  ".agents/skills",
  ".config/agents/skills",
  ".claude/skills",
  ".cursor/skills",
  ".grok/skills",
  ".copilot/skills",
  ".codex/skills",
  ".gemini/skills",
  ".gemini/config/skills",
  ".cline/skills",
  ".windsurf/skills",
  ".opencode/skills",
  ".kiro/skills",
  ".continue/skills",
  ".trae/skills",
  ".trae-cn/skills",
  ".aider-desk/skills",
  ".bob/skills",
  ".codeartsdoer/skills",
  ".codebuddy/skills",
  ".codemaker/skills",
  ".forge/skills",
  ".inferencesh/skills",
  ".jazz/skills",
  ".kode/skills",
  ".lingma/skills",
  ".moxby/skills",
  ".terramind/skills",
  ".tinycloud/skills",
  ".neovate/skills",
  ".adal/skills",
  ".openclaw/skills",
  ".hermes/skills",
  ".ona/skills",
  ".snowflake/cortex/skills",
];

const args = new Set(process.argv.slice(2));
const checkOnly = args.has("--check");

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

function listSkills(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
}

function hashTree(root) {
  const hash = createHash("sha256");
  if (!existsSync(root)) return "";
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else files.push(path);
    }
  };
  walk(root);
  files.sort();
  for (const file of files) {
    hash.update(relative(root, file).replaceAll("\\", "/"));
    hash.update("\0");
    hash.update(readFileSync(file));
    hash.update("\0");
  }
  return hash.digest("hex");
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function removeSkill(root, name) {
  const dest = join(root, name);
  if (!existsSync(dest)) return;
  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      rmSync(dest, { recursive: true, force: true });
      return;
    } catch (error) {
      lastError = error;
      sleep(200 * (attempt + 1));
    }
  }
  throw lastError;
}

function copySkill(fromRoot, toRoot, name) {
  const from = join(fromRoot, name);
  const to = join(toRoot, name);
  mkdirSync(toRoot, { recursive: true });
  if (existsSync(to)) {
    let lastError;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        rmSync(to, { recursive: true, force: true });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        sleep(200 * (attempt + 1));
      }
    }
    if (lastError) throw lastError;
  }
  cpSync(from, to, { recursive: true });
}

function siblingGameRepo(websiteRoot) {
  const candidate = resolve(websiteRoot, "..", "omurtag");
  return existsSync(join(candidate, ".git")) ? candidate : null;
}

function siblingWebsiteRepo(gameRoot) {
  const parent = resolve(gameRoot, "..");
  for (const name of readdirSync(parent)) {
    const candidate = join(parent, name);
    if (
      candidate !== gameRoot &&
      existsSync(join(candidate, "MACHINE_HANDOFF.md")) &&
      existsSync(join(candidate, ".agents", "skills"))
    ) {
      return candidate;
    }
  }
  return null;
}

function isGameRepo(root) {
  return existsSync(join(root, "neon.ts")) || existsSync(join(root, "pnpm-workspace.yaml"));
}

const startRoot = findRepoRoot(resolve(CANONICAL_FROM_SKILL, ".."));
const websiteRoot = isGameRepo(startRoot) ? siblingWebsiteRepo(startRoot) ?? startRoot : startRoot;
const gameRoot = isGameRepo(startRoot) ? startRoot : siblingGameRepo(websiteRoot);
const sourceRoot = existsSync(join(websiteRoot, ".agents", "skills", "machine-sync", "SKILL.md"))
  ? join(websiteRoot, ".agents", "skills")
  : join(startRoot, ".agents", "skills");

const skills = listSkills(sourceRoot);
if (skills.length === 0) {
  console.error(`No skills found in ${sourceRoot}`);
  process.exit(1);
}

const problems = [];

function checkRoot(label, root) {
  for (const name of skills) {
    const dest = join(root, name);
    if (!existsSync(join(dest, "SKILL.md"))) {
      problems.push(`${label}: missing ${name}`);
      continue;
    }
    if (hashTree(join(sourceRoot, name)) !== hashTree(dest)) {
      problems.push(`${label}: ${name} differs from canonical pack`);
    }
  }
}

function syncProject(repoRoot) {
  for (const rel of PROJECT_SKILL_ROOTS) {
    const destRoot = join(repoRoot, rel);
    if (resolve(destRoot) === resolve(sourceRoot) && resolve(repoRoot) === resolve(websiteRoot)) {
      continue;
    }
    if (checkOnly) {
      checkRoot(`${repoRoot} ${rel}`, destRoot);
      continue;
    }
    for (const name of skills) copySkill(sourceRoot, destRoot, name);
  }
}

if (checkOnly) {
  checkRoot(`${websiteRoot} .agents/skills`, join(websiteRoot, ".agents", "skills"));
} else if (resolve(sourceRoot) !== resolve(join(websiteRoot, ".agents", "skills"))) {
  for (const name of skills) copySkill(sourceRoot, join(websiteRoot, ".agents", "skills"), name);
}

syncProject(websiteRoot);
if (gameRoot) syncProject(gameRoot);

{
  const home = homedir();
  for (const rel of USER_SKILL_ROOTS) {
    const destRoot = join(home, rel);
    for (const name of skills) {
      const dest = join(destRoot, name);
      if (!existsSync(dest)) continue;
      if (checkOnly) {
        problems.push(`~/${rel}: leftover user-level copy of ${name}`);
        continue;
      }
      removeSkill(destRoot, name);
    }
  }
}

const manifest = {
  updated: new Date().toISOString().slice(0, 10),
  source: ".agents/skills",
  skills,
  hashes: Object.fromEntries(skills.map((name) => [name, hashTree(join(sourceRoot, name))])),
  projectSkillRoots: PROJECT_SKILL_ROOTS,
};

const portableFiles = [
  "AGENTS.md",
  "MACHINE_HANDOFF.md",
  join("setup", "machine-state.json"),
  join(".agents", "vendor", "neon-agent-skills-LICENSE.txt"),
];

if (!checkOnly) {
  mkdirSync(join(websiteRoot, "setup"), { recursive: true });
  writeFileSync(
    join(websiteRoot, "setup", "skills-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  if (gameRoot) {
    mkdirSync(join(gameRoot, "setup"), { recursive: true });
    mkdirSync(join(gameRoot, ".agents", "vendor"), { recursive: true });
    for (const rel of portableFiles) {
      const from = join(websiteRoot, rel);
      const to = join(gameRoot, rel);
      if (!existsSync(from)) continue;
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
    }
    writeFileSync(
      join(gameRoot, "setup", "skills-manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
  }
} else if (gameRoot) {
  for (const rel of portableFiles) {
    const from = join(websiteRoot, rel);
    const to = join(gameRoot, rel);
    if (!existsSync(from)) continue;
    if (!existsSync(to) || readFileSync(from, "utf8") !== readFileSync(to, "utf8")) {
      problems.push(`game repo: ${rel.replaceAll("\\", "/")} differs from website repo`);
    }
  }
}

if (problems.length > 0) {
  console.error("Skill pack is out of sync:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

const scope = [
  `canonical ${sourceRoot}`,
  `website ${websiteRoot}`,
  gameRoot ? `game ${gameRoot}` : "game repo not found",
  checkOnly ? "user-level copies checked" : "user-level pack copies removed",
];
console.log(`Synced ${skills.length} skills: ${skills.join(", ")}`);
for (const line of scope) console.log(`- ${line}`);
