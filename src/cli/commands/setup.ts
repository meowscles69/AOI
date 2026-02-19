import * as p from "@clack/prompts";
import chalk from "chalk";
import path from "node:path";
import os from "node:os";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { getConfig } from "../../config/index.js";

export async function setupCommand() {
  console.log(chalk.cyan("\n┌  aoi\n│"));

  p.intro(chalk.cyan("aoi setup"));

  const agentName = await p.text({
    message: "What should I call your agent?",
    placeholder: "aoi",
    defaultValue: "aoi",
    validate(v) {
      if (!v) return "name required";
      if (v.length > 32) return "too long";
    },
  });

  if (p.isCancel(agentName)) {
    p.cancel("setup cancelled");
    process.exit(0);
  }

  const vibe = await p.select({
    message: "Pick a vibe",
    options: [
      { value: "calm", label: "Calm & collected" },
      { value: "kuudere", label: "Kuudere" },
      { value: "unhinged", label: "Unhinged" },
      { value: "custom", label: "Custom..." },
    ],
  });

  if (p.isCancel(vibe)) {
    p.cancel("setup cancelled");
    process.exit(0);
  }

  const provider = await p.select({
    message: "Connect a brain",
    options: [
      { value: "anthropic", label: "Anthropic (Claude) ← recommended, actually smart" },
      { value: "openai", label: "OpenAI (GPT)" },
      { value: "ollama", label: "Ollama (local, free, full privacy mode)" },
      { value: "openrouter", label: "OpenRouter (100+ models)" },
      { value: "skip", label: "Skip for now" },
    ],
  });

  if (p.isCancel(provider)) {
    p.cancel("setup cancelled");
    process.exit(0);
  }

  let apiKey = "";
  const envVarMap: Record<string, string> = {
    anthropic: "ANTHROPIC_API_KEY",
    openai: "OPENAI_API_KEY",
    openrouter: "OPENROUTER_API_KEY",
    groq: "GROQ_API_KEY",
  };

  if (provider !== "ollama" && provider !== "skip") {
    const keyInput = await p.text({
      message: `API key? (${envVarMap[provider as string] ?? "API_KEY"})`,
      placeholder: "sk-...",
      validate(v) {
        if (!v) return "key required (or pick ollama/skip)";
      },
    });

    if (p.isCancel(keyInput)) {
      p.cancel("setup cancelled");
      process.exit(0);
    }
    apiKey = keyInput;
  }

  // write config
  const config = getConfig();
  config.set("agent.name", agentName);
  config.set("agent.vibe", vibe as string);

  const modelMap: Record<string, string> = {
    anthropic: "anthropic/claude-opus-4-6",
    openai: "openai/gpt-4o",
    openrouter: "openrouter/auto",
    ollama: "ollama/llama3.2",
  };
  config.set("agent.model", modelMap[provider as string] ?? "anthropic/claude-opus-4-6");

  // write .env
  const dataDir = config.get("dataDir") as string ?? path.join(os.homedir(), ".aoi");
  mkdirSync(dataDir, { recursive: true });

  const envPath = path.join(dataDir, ".env");
  const envVarName = envVarMap[provider as string];

  if (apiKey && envVarName) {
    const existing = existsSync(envPath)
      ? (await import("node:fs")).readFileSync(envPath, "utf8")
      : "";

    const lines = existing.split("\n").filter((l) => !l.startsWith(envVarName));
    lines.push(`${envVarName}=${apiKey}`);
    writeFileSync(envPath, lines.join("\n").trim() + "\n");
  }

  const gatewayPort = parseInt(process.env.AOI_GATEWAY_PORT ?? "18790");
  const dashboardPort = parseInt(process.env.AOI_PORT ?? "2139");

  const spin = p.spinner();
  spin.start("Starting agent...");
  await new Promise((r) => setTimeout(r, 800));
  spin.stop("Agent ready");

  console.log(chalk.dim(`\n   Dashboard: http://localhost:${dashboardPort}`));
  console.log(chalk.dim(`   Gateway:   ws://localhost:${gatewayPort}/ws\n`));
  console.log(chalk.cyan(`   she's alive. go say hi.\n`));
}
