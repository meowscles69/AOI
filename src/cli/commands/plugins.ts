import chalk from "chalk";
import * as p from "@clack/prompts";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const PLUGINS_FILE = path.join(os.homedir(), ".aoi", "plugins.json");

function readPlugins(): string[] {
  if (!existsSync(PLUGINS_FILE)) return [];
  try {
    return JSON.parse(readFileSync(PLUGINS_FILE, "utf8")).plugins ?? [];
  } catch {
    return [];
  }
}

function writePlugins(plugins: string[]) {
  writeFileSync(PLUGINS_FILE, JSON.stringify({ plugins }, null, 2));
}

export async function pluginsListCommand() {
  const plugins = readPlugins();

  if (plugins.length === 0) {
    console.log(chalk.dim("\nno plugins installed\n"));
    return;
  }

  console.log(chalk.cyan(`\nInstalled plugins (${plugins.length})\n`));
  for (const plugin of plugins) {
    console.log(`  ${chalk.green("•")} ${plugin}`);
  }
  console.log();
}

export async function pluginsAddCommand(name: string) {
  const plugins = readPlugins();

  const pluginName = name.startsWith("@elizaos/") ? name : `@elizaos/plugin-${name}`;

  if (plugins.includes(pluginName)) {
    console.log(chalk.yellow(`${pluginName} already installed`));
    return;
  }

  const spin = p.spinner();
  spin.start(`Installing ${pluginName}...`);

  // in a real implementation this would npm install the plugin
  await new Promise((r) => setTimeout(r, 600));

  plugins.push(pluginName);
  writePlugins(plugins);

  spin.stop(chalk.green(`${pluginName} installed`));
  console.log(chalk.dim("restart aoi to load the plugin\n"));
}

export async function pluginsRemoveCommand(name: string) {
  let plugins = readPlugins();
  const pluginName = name.startsWith("@elizaos/") ? name : `@elizaos/plugin-${name}`;

  if (!plugins.includes(pluginName)) {
    console.log(chalk.yellow(`${pluginName} not found`));
    return;
  }

  plugins = plugins.filter((p) => p !== pluginName);
  writePlugins(plugins);

  console.log(chalk.green(`${pluginName} removed`));
  console.log(chalk.dim("restart aoi to apply\n"));
}
