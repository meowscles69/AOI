import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const ENV_PATH = path.join(os.homedir(), ".aoi", ".env");

export async function writeEnvKey(key: string, value: string) {
  let existing = "";
  if (existsSync(ENV_PATH)) {
    existing = readFileSync(ENV_PATH, "utf8");
  }

  const lines = existing.split("\n").filter((l) => !l.startsWith(`${key}=`));
  lines.push(`${key}=${value}`);
  writeFileSync(ENV_PATH, lines.join("\n").trim() + "\n");

  // also set in current process
  process.env[key] = value;
}

export function readEnvKey(key: string): string | undefined {
  if (!existsSync(ENV_PATH)) return undefined;
  const lines = readFileSync(ENV_PATH, "utf8").split("\n");
  const line = lines.find((l) => l.startsWith(`${key}=`));
  return line?.split("=").slice(1).join("=");
}
