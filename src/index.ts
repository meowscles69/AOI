import {
  AgentRuntime,
  CacheManager,
  DbCacheAdapter,
  elizaLogger,
  type Character,
  type IDatabaseAdapter,
  type IDatabaseCacheAdapter,
  ModelProviderName,
} from "@elizaos/core";
import { SqliteDatabaseAdapter } from "@elizaos/adapter-sqlite";
import { bootstrapPlugin } from "@elizaos/plugin-bootstrap";
import { nodePlugin } from "@elizaos/plugin-node";
import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { aoi } from "./character.js";
import { getConfig } from "./config/index.js";
import { Gateway } from "./gateway/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function createAgent(
  character: Character,
  db: IDatabaseAdapter & IDatabaseCacheAdapter,
  token: string
) {
  return new AgentRuntime({
    databaseAdapter: db,
    token,
    modelProvider: character.modelProvider ?? ModelProviderName.ANTHROPIC,
    evaluators: [],
    plugins: [bootstrapPlugin, nodePlugin, ...(character.plugins ?? [])],
    providers: [],
    actions: [],
    services: [],
    managers: [],
    character,
    cacheManager: new CacheManager(new DbCacheAdapter(db, character.id!)),
    fetch: fetch,
  });
}

export async function startAgent(character: Character) {
  const config = getConfig();
  const dataDir = config.get("dataDir") as string ?? path.join(process.env.HOME ?? "~", ".aoi");

  elizaLogger.info(`Starting agent: ${character.name}`);

  const dbPath = path.join(dataDir, `${character.name.toLowerCase()}.db`);
  const db = new SqliteDatabaseAdapter(new Database(dbPath));

  await db.init();

  const token =
    process.env.ANTHROPIC_API_KEY ??
    process.env.OPENAI_API_KEY ??
    process.env.OPENROUTER_API_KEY ??
    "";

  const runtime = await createAgent(character, db, token);

  await runtime.initialize();

  const gateway = new Gateway(runtime, {
    port: parseInt(process.env.AOI_GATEWAY_PORT ?? "18790"),
    apiToken: process.env.AOI_API_TOKEN,
  });

  await gateway.start();

  elizaLogger.success(`${character.name} is online`);

  return { runtime, gateway };
}

export async function main() {
  // load env
  const { config } = await import("dotenv");
  config({ path: path.join(process.env.HOME ?? "~", ".aoi", ".env") });
  config(); // local .env

  await startAgent(aoi);
}

// export character for external use
export { aoi };
export type { Character };
