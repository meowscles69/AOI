import * as p from "@clack/prompts";
import chalk from "chalk";
import { getConfig } from "../../config/index.js";

const PROVIDERS = [
  { name: "anthropic", envVar: "ANTHROPIC_API_KEY", models: ["claude-opus-4-6", "claude-sonnet-4-6", "claude-haiku-4-5"] },
  { name: "openai", envVar: "OPENAI_API_KEY", models: ["gpt-4o", "gpt-4o-mini", "o1", "o3"] },
  { name: "openrouter", envVar: "OPENROUTER_API_KEY", models: ["auto", "100+ models"] },
  { name: "ollama", envVar: null, models: ["llama3.2", "mistral", "qwen2.5-coder"] },
  { name: "groq", envVar: "GROQ_API_KEY", models: ["llama-3.1-70b", "mixtral-8x7b"] },
  { name: "xai", envVar: "XAI_API_KEY", models: ["grok-2", "grok-2-vision"] },
  { name: "deepseek", envVar: "DEEPSEEK_API_KEY", models: ["deepseek-chat", "deepseek-reasoner"] },
];

export async function modelsListCommand() {
  const config = getConfig();
  const current = (config.get("agent") as { model: string }).model;

  console.log(chalk.cyan("\nConfigured model providers\n"));

  for (const p of PROVIDERS) {
    const hasKey = p.envVar ? !!process.env[p.envVar] : true;
    const status = hasKey ? chalk.green("✓") : chalk.dim("○");
    const isCurrent = current.startsWith(p.name) ? chalk.cyan(" ← current") : "";
    console.log(`  ${status}  ${p.name.padEnd(12)}${p.models.slice(0, 2).join(", ")}${isCurrent}`);
  }

  console.log(chalk.dim(`\ncurrent: ${current}`));
  console.log(chalk.dim("use `aoi models add` to configure a provider\n"));
}

export async function modelsAddCommand() {
  p.intro(chalk.cyan("add model provider"));

  const choice = await p.select({
    message: "Which provider?",
    options: PROVIDERS.map((p) => ({ value: p.name, label: p.name })),
  });

  if (p.isCancel(choice)) { process.exit(0); }

  const provider = PROVIDERS.find((p) => p.name === choice)!;

  if (!provider.envVar) {
    console.log(chalk.dim(`\nOllama needs no API key. Make sure ollama is running: https://ollama.ai\n`));
    return;
  }

  const key = await p.text({
    message: `${provider.envVar}?`,
    placeholder: "sk-...",
    validate(v) { if (!v) return "key required"; },
  });

  if (p.isCancel(key)) { process.exit(0); }

  // write to .env
  const { writeEnvKey } = await import("../../utils/env.js");
  await writeEnvKey(provider.envVar, key);

  p.outro(chalk.green(`${provider.name} configured`));
}

export async function modelsTestCommand() {
  const spin = p.spinner();
  spin.start("Testing API keys...");

  const results: string[] = [];

  for (const provider of PROVIDERS) {
    if (!provider.envVar) {
      results.push(chalk.dim(`  ollama    — no key needed`));
      continue;
    }
    const key = process.env[provider.envVar];
    if (key) {
      results.push(chalk.green(`  ✓ ${provider.name.padEnd(10)} key present`));
    } else {
      results.push(chalk.dim(`  ○ ${provider.name.padEnd(10)} not configured`));
    }
  }

  spin.stop("Done");
  console.log("\n" + results.join("\n") + "\n");
}
