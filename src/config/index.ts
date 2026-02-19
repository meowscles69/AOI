import Conf from "conf";
import path from "node:path";
import os from "node:os";

export interface AoiConfig {
  agent: {
    name: string;
    model: string;
    vibe: string;
  };
  gateway: {
    port: number;
    dashboardPort: number;
  };
  dataDir: string;
  firstRun: boolean;
}

const defaults: AoiConfig = {
  agent: {
    name: "aoi",
    model: "anthropic/claude-opus-4-6",
    vibe: "calm",
  },
  gateway: {
    port: 18790,
    dashboardPort: 2139,
  },
  dataDir: path.join(os.homedir(), ".aoi"),
  firstRun: true,
};

let _config: Conf<AoiConfig> | null = null;

export function getConfig(): Conf<AoiConfig> {
  if (!_config) {
    _config = new Conf<AoiConfig>({
      projectName: "aoi",
      defaults,
      configName: "aoi",
    });
  }
  return _config;
}

export function getAgentConfig() {
  const config = getConfig();
  return config.get("agent");
}

export function getGatewayConfig() {
  const config = getConfig();
  return config.get("gateway");
}
