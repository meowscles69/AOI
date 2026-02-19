#!/usr/bin/env node
import { program } from "commander";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let pkg: { version: string };
try {
  pkg = JSON.parse(
    readFileSync(path.join(__dirname, "../../package.json"), "utf8")
  );
} catch {
  pkg = { version: "0.1.0" };
}

program
  .name("aoi")
  .description("terminally online AI companion that runs on your machine")
  .version(pkg.version);

// start (default)
program
  .command("start", { isDefault: true })
  .description("start aoi")
  .option("--headless", "run without TUI (log to file)")
  .option("--verbose", "verbose logging")
  .option("--port <port>", "dashboard port", "2139")
  .option("--gateway-port <port>", "gateway port", "18790")
  .action(async (opts) => {
    const { startCommand } = await import("./commands/start.js");
    await startCommand(opts);
  });

// setup
program
  .command("setup")
  .description("first-time setup / refresh workspace")
  .action(async () => {
    const { setupCommand } = await import("./commands/setup.js");
    await setupCommand();
  });

// configure
program
  .command("configure")
  .description("interactive config wizard")
  .action(async () => {
    const { configureCommand } = await import("./commands/configure.js");
    await configureCommand();
  });

// config get/set
const configCmd = program.command("config").description("read/write config values");

configCmd
  .command("get <key>")
  .description("get a config value")
  .action(async (key) => {
    const { getConfig } = await import("../config/index.js");
    const config = getConfig();
    const val = config.get(key as never);
    console.log(val ?? "(not set)");
  });

configCmd
  .command("set <key> <value>")
  .description("set a config value")
  .action(async (key, value) => {
    const { getConfig } = await import("../config/index.js");
    const config = getConfig();
    config.set(key as never, value as never);
    console.log(`set ${key} = ${value}`);
  });

// dashboard
program
  .command("dashboard")
  .description("open the web dashboard")
  .option("--port <port>", "port", "2139")
  .action(async (opts) => {
    const open = (await import("open")).default;
    const url = `http://localhost:${opts.port}`;
    console.log(`opening dashboard: ${url}`);
    await open(url);
  });

// models
const modelsCmd = program.command("models").description("manage model providers");

modelsCmd
  .command("list", { isDefault: true })
  .description("list configured providers")
  .action(async () => {
    const { modelsListCommand } = await import("./commands/models.js");
    await modelsListCommand();
  });

modelsCmd
  .command("add")
  .description("add a model provider")
  .action(async () => {
    const { modelsAddCommand } = await import("./commands/models.js");
    await modelsAddCommand();
  });

modelsCmd
  .command("test")
  .description("test API keys")
  .action(async () => {
    const { modelsTestCommand } = await import("./commands/models.js");
    await modelsTestCommand();
  });

// plugins
const pluginsCmd = program.command("plugins").description("manage plugins");

pluginsCmd
  .command("list", { isDefault: true })
  .description("list installed plugins")
  .action(async () => {
    const { pluginsListCommand } = await import("./commands/plugins.js");
    await pluginsListCommand();
  });

pluginsCmd
  .command("add <name>")
  .description("install a plugin")
  .action(async (name) => {
    const { pluginsAddCommand } = await import("./commands/plugins.js");
    await pluginsAddCommand(name);
  });

pluginsCmd
  .command("remove <name>")
  .description("remove a plugin")
  .action(async (name) => {
    const { pluginsRemoveCommand } = await import("./commands/plugins.js");
    await pluginsRemoveCommand(name);
  });

// doctor
program
  .command("doctor")
  .description("diagnose issues")
  .action(async () => {
    const { doctorCommand } = await import("./commands/doctor.js");
    await doctorCommand();
  });

program.parse();
