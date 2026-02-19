import * as p from "@clack/prompts";
import chalk from "chalk";
import { getConfig } from "../../config/index.js";

export async function configureCommand() {
  p.intro(chalk.cyan("aoi configure"));

  const config = getConfig();
  const agent = config.get("agent") as { name: string; model: string; vibe: string };
  const gateway = config.get("gateway") as { port: number; dashboardPort: number };

  const name = await p.text({
    message: "Agent name",
    defaultValue: agent.name,
    placeholder: agent.name,
  });
  if (p.isCancel(name)) { p.cancel(); process.exit(0); }

  const gatewayPort = await p.text({
    message: "Gateway port",
    defaultValue: String(gateway.port),
    placeholder: String(gateway.port),
  });
  if (p.isCancel(gatewayPort)) { p.cancel(); process.exit(0); }

  const dashPort = await p.text({
    message: "Dashboard port",
    defaultValue: String(gateway.dashboardPort),
    placeholder: String(gateway.dashboardPort),
  });
  if (p.isCancel(dashPort)) { p.cancel(); process.exit(0); }

  config.set("agent.name", name);
  config.set("gateway.port", parseInt(gatewayPort));
  config.set("gateway.dashboardPort", parseInt(dashPort));

  p.outro(chalk.green("config saved"));
}
