import chalk from "chalk";
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

interface Check {
  name: string;
  pass: boolean;
  detail?: string;
  fix?: string;
}

export async function doctorCommand() {
  console.log(chalk.cyan("\naoi doctor\n"));

  const checks: Check[] = [];

  // node version
  const nodeVer = process.version;
  const nodeMajor = parseInt(nodeVer.replace("v", "").split(".")[0]);
  checks.push({
    name: "Node.js >= 22",
    pass: nodeMajor >= 22,
    detail: nodeVer,
    fix: "install Node.js 22+ from https://nodejs.org",
  });

  // data dir
  const dataDir = path.join(os.homedir(), ".aoi");
  checks.push({
    name: "data dir exists",
    pass: existsSync(dataDir),
    detail: dataDir,
    fix: `run: mkdir -p ${dataDir}`,
  });

  // .env file
  const envPath = path.join(dataDir, ".env");
  checks.push({
    name: ".env file",
    pass: existsSync(envPath),
    detail: envPath,
    fix: "run `aoi setup` to create it",
  });

  // at least one API key
  const hasKey = !!(
    process.env.ANTHROPIC_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.OPENROUTER_API_KEY
  );
  checks.push({
    name: "API key configured",
    pass: hasKey,
    fix: "run `aoi models add` or `aoi setup`",
  });

  // ollama (optional)
  let ollamaRunning = false;
  try {
    execSync("curl -s http://localhost:11434/api/tags --max-time 1", { stdio: "ignore" });
    ollamaRunning = true;
  } catch {}
  checks.push({
    name: "Ollama (optional)",
    pass: ollamaRunning,
    detail: ollamaRunning ? "running on :11434" : "not running",
  });

  // print results
  let allGood = true;
  for (const check of checks) {
    const icon = check.pass ? chalk.green("✓") : chalk.red("✗");
    const label = check.pass ? chalk.white(check.name) : chalk.red(check.name);
    const detail = check.detail ? chalk.dim(` (${check.detail})`) : "";
    console.log(`  ${icon}  ${label}${detail}`);
    if (!check.pass) {
      allGood = false;
      if (check.fix) {
        console.log(chalk.dim(`     fix: ${check.fix}`));
      }
    }
  }

  console.log();
  if (allGood) {
    console.log(chalk.green("  all good.\n"));
  } else {
    console.log(chalk.yellow("  some issues found. fix above and try again.\n"));
  }
}
