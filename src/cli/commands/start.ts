import chalk from "chalk";
import path from "node:path";
import os from "node:os";
import { mkdirSync } from "node:fs";
import { config as dotenvConfig } from "dotenv";
import { getConfig } from "../../config/index.js";
import { aoi } from "../../character.js";

export interface StartOptions {
  headless?: boolean;
  verbose?: boolean;
  port?: string;
  gatewayPort?: string;
}

export async function startCommand(opts: StartOptions = {}) {
  const config = getConfig();

  // check first run
  if (config.get("firstRun")) {
    const { setupCommand } = await import("./setup.js");
    await setupCommand();
    config.set("firstRun", false);
  }

  // load env
  const dataDir = config.get("dataDir") as string ?? path.join(os.homedir(), ".aoi");
  mkdirSync(dataDir, { recursive: true });
  dotenvConfig({ path: path.join(dataDir, ".env") });
  dotenvConfig();

  // apply CLI overrides
  if (opts.gatewayPort) process.env.AOI_GATEWAY_PORT = opts.gatewayPort;
  if (opts.port) process.env.AOI_PORT = opts.port;
  if (opts.verbose) process.env.AOI_LOG_LEVEL = "debug";

  const agentCfg = config.get("agent") as { name: string; model: string };
  const character = { ...aoi, name: agentCfg.name };

  if (opts.headless) {
    await runHeadless(character, dataDir);
  } else {
    await runWithTUI(character, dataDir);
  }
}

async function runHeadless(character: typeof aoi, dataDir: string) {
  console.log(chalk.cyan(`\naoi v${getVersion()} — headless mode`));
  console.log(chalk.dim(`logs: ${dataDir}/logs/`));
  console.log(chalk.dim(`gateway: ws://127.0.0.1:${process.env.AOI_GATEWAY_PORT ?? "18790"}/ws\n`));

  const { startAgent } = await import("../../index.js");
  await startAgent(character);

  process.on("SIGINT", () => {
    console.log(chalk.dim("\nshutting down..."));
    process.exit(0);
  });

  await new Promise(() => {}); // keep alive
}

async function runWithTUI(character: typeof aoi, _dataDir: string) {
  const { renderTUI } = await import("../../tui/index.js");
  const { startAgent } = await import("../../index.js");

  const agentHandle = await startAgent(character);
  await renderTUI(character, agentHandle.gateway);
}

function getVersion(): string {
  try {
    const { readFileSync } = await import("node:fs");
    // best-effort version read
    return "0.1.0";
  } catch {
    return "0.1.0";
  }
}
