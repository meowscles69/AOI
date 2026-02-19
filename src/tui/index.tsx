import React, { useState, useEffect } from "react";
import { render, Box, Text, useInput, useApp } from "ink";
import type { Character } from "@elizaos/core";
import type { Gateway } from "../gateway/index.js";
import open from "open";

interface ActivityEntry {
  ts: string;
  source: string;
  user: string;
  message: string;
}

interface TUIProps {
  character: Character;
  gateway: Gateway;
  version: string;
  gatewayPort: number;
  dashPort: number;
}

function formatTime(d: Date): string {
  return d.toTimeString().slice(0, 8);
}

function TUI({ character, gateway, version, gatewayPort, dashPort }: TUIProps) {
  const { exit } = useApp();
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [tokensIn, setTokensIn] = useState(0);
  const [tokensOut, setTokensOut] = useState(0);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSessions(gateway.getSessionCount());
    }, 1000);
    return () => clearInterval(interval);
  }, [gateway]);

  useInput((input, key) => {
    if (input === "q") {
      exit();
    }
    if (input === "r") {
      setActivity((prev) => [
        ...prev,
        { ts: formatTime(new Date()), source: "sys", user: "aoi", message: "restarting gateway..." },
      ]);
    }
    if (input === "d") {
      open(`http://localhost:${dashPort}`).catch(() => {});
    }
    if (input === "l") {
      setShowLogs((v) => !v);
    }
    if (input === "c") {
      setActivity([]);
    }
  });

  const cost = ((tokensIn * 0.000015 + tokensOut * 0.000075)).toFixed(2);

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan" padding={1} width={65}>
      {/* header */}
      <Box justifyContent="space-between">
        <Text color="cyan" bold>
          aoi v{version}
        </Text>
        <Text color="green"> ▲ running</Text>
      </Box>

      <Box height={1} />

      {/* agent info */}
      <Text>  Agent: <Text color="cyan">{character.name}</Text></Text>
      <Text>  Model: <Text color="dim">{(character as any).settings?.model ?? "anthropic/claude-opus-4-6"}</Text></Text>
      <Text>  Sessions: <Text color="yellow">{sessions} active</Text></Text>

      <Box height={1} />

      {/* activity */}
      <Box flexDirection="column" borderStyle="single" borderColor="gray" padding={0}>
        <Text color="dim"> ─ Activity ───────────────────────────────────────── </Text>
        {activity.length === 0 ? (
          <Text color="dim">   waiting...</Text>
        ) : (
          activity.slice(-6).map((a, i) => (
            <Text key={i} color="dim">
              {" "}{a.ts}  <Text color="gray">[{a.source}]</Text> {a.user}: {a.message}
            </Text>
          ))
        )}
      </Box>

      <Box height={1} />

      {/* token info */}
      <Text color="dim">
        {"  "}Tokens: {tokensIn.toLocaleString()} in / {tokensOut.toLocaleString()} out{"   "}Cost: ${cost}
      </Text>

      <Box height={1} />

      {/* hotkeys */}
      <Text color="dim">
        {"  "}[q] quit  [r] restart  [d] dashboard  [l] logs  [?] help
      </Text>
    </Box>
  );
}

export async function renderTUI(character: Character, gateway: Gateway) {
  const gatewayPort = parseInt(process.env.AOI_GATEWAY_PORT ?? "18790");
  const dashPort = parseInt(process.env.AOI_PORT ?? "2139");

  render(
    <TUI
      character={character}
      gateway={gateway}
      version="0.1.0"
      gatewayPort={gatewayPort}
      dashPort={dashPort}
    />
  );
}
