# Aoi

> *your terminally online AI companion that actually stays offline*

**Aoi** is a personal AI assistant that runs on YOUR machine. Not some glowie datacenter. Not the cloud. YOUR computer. Built on [elizaOS](https://github.com/elizaOS)

manages your sessions, tools, and vibes through a Gateway control plane. Connects to Telegram, Discord, whatever normie platform you use. Has a cute WebChat UI too.

tl;dr: local AI gf that's actually fast and doesn't phone home

---

## Downloads

### Desktop App (recommended for normies)

Grab from **[Releases](https://github.com/aoi-ai/aoi/releases/latest)**:

| Platform | File |  |
| --- | --- | --- |
| macOS (Apple Silicon) | [`Aoi-arm64.dmg`](https://github.com/aoi-ai/aoi/releases/latest) | for your overpriced rectangle |
| macOS (Intel) | [`Aoi-x64.dmg`](https://github.com/aoi-ai/aoi/releases/latest) | boomer mac |
| Windows | [`Aoi-Setup.exe`](https://github.com/aoi-ai/aoi/releases/latest) | for the gamer anons |
| Linux | [`Aoi.AppImage`](https://github.com/aoi-ai/aoi/releases/latest) / [`.deb`](https://github.com/aoi-ai/aoi/releases/latest) | I use arch btw |

Signed and notarized. No Gatekeeper FUD. We're legit.

### Verify (for the paranoid kings)

```bash
cd ~/Downloads
curl -fsSLO https://github.com/aoi-ai/aoi/releases/latest/download/SHA256SUMS.txt
shasum -a 256 --check --ignore-missing SHA256SUMS.txt
```

---

## Getting Started

### One command. That's it.

```bash
npx aoi
```

First run she walks you through setup:

```
┌  aoi
│
◇  What should I call your agent?
│  aoi
│
◇  Pick a vibe
│  ● Calm & collected
│  ○ Kuudere
│  ○ Unhinged
│  ○ Custom...
│
◇  Connect a brain
│  ● Anthropic (Claude) ← recommended, actually smart
│  ○ OpenAI (GPT)
│  ○ Ollama (local, free, full schizo mode)
│  ○ Skip for now
│
◇  API key?
│  sk-ant-•••••••••••••••••
│
└  Starting agent...

   Dashboard: http://localhost:2139
   Gateway:   ws://localhost:18790/ws

   she's alive. go say hi.
```

### Install globally (optional)

macOS / Linux / WSL:

```bash
curl -fsSL https://aoi-ai.github.io/aoi/install.sh | bash
```

Windows:

```powershell
irm https://aoi-ai.github.io/aoi/install.ps1 | iex
```

Or just:

```bash
npm install -g aoi
```

### Security: API token

The API server binds to `127.0.0.1` (loopback) by default — only you can reach it. If you expose it to the network (e.g. `AOI_API_BIND=0.0.0.0` for container/cloud deployments), **set a token**:

```bash
echo "AOI_API_TOKEN=$(openssl rand -hex 32)" >> .env
```

Without a token on a public bind, anyone who can reach the server gets full access to the dashboard, agent, and wallet endpoints.

---

## Terminal Commands

```bash
aoi                    # start (default)
aoi start              # same thing
aoi start --headless   # no browser popup
aoi start --verbose    # debug mode for when things break
```

### Setup & Config

```bash
aoi setup              # first-time setup / refresh workspace after update
aoi configure          # interactive config wizard
aoi config get <key>   # read a config value
aoi config set <k> <v> # set a config value
```

### Dashboard & UI

```bash
aoi dashboard          # open web UI in browser
aoi dashboard --port 3000  # custom port
```

### Models

```bash
aoi models             # list configured model providers
aoi models add         # add a new provider
aoi models test        # test if your API keys work
```

### Plugins

```bash
aoi plugins list       # what's installed
aoi plugins add <n>    # install a plugin
aoi plugins remove <n>
```

### Misc

```bash
aoi --version          # version check
aoi --help             # help
aoi doctor             # diagnose issues
```

---

## TUI (Terminal UI)

When running, aoi shows a live terminal interface:

```
╭─────────────────────────────────────────────────────────────╮
│  aoi v0.1.0                                 ▲ running      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Agent: aoi                                                 │
│  Model: anthropic/claude-opus-4-6                           │
│  Sessions: 2 active                                         │
│                                                             │
│  ┌─ Activity ──────────────────────────────────────────┐    │
│  │ 12:34:02  [web] user: hey aoi                       │    │
│  │ 12:34:05  [web] aoi: ...what do you need            │    │
│  │ 12:35:11  [telegram] user joined                    │    │
│  │ 12:35:15  [telegram] user: gm                       │    │
│  │ 12:35:17  [telegram] aoi: gm.                       │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  Tokens: 12,847 in / 3,291 out   Cost: $0.42                │
│                                                             │
╰─────────────────────────────────────────────────────────────╯
  [q] quit  [r] restart  [d] dashboard  [l] logs  [?] help
```

### TUI Hotkeys

| Key | Action |
| --- | --- |
| `q` | quit gracefully |
| `r` | restart gateway |
| `d` | open dashboard in browser |
| `l` | toggle log view |
| `c` | compact/clear activity |
| `?` | show help |
| `↑/↓` | scroll activity |

### Headless mode

Don't want the TUI? Run headless:

```bash
aoi start --headless
```

Logs go to `~/.aoi/logs/`. Daemonize with your favorite process manager.

---

## Chat Commands (in any chat session)

| Command | What it do |
| --- | --- |
| `/status` | session status, tokens, cost |
| `/new` `/reset` | memory wipe, fresh start |
| `/compact` | compress context (she summarizes) |
| `/think <level>` | reasoning: off\|minimal\|low\|medium\|high\|max |
| `/verbose on\|off` | toggle verbose responses |
| `/usage off\|tokens\|full` | per-message token display |
| `/model <id>` | switch model mid-session |
| `/restart` | restart the gateway |
| `/help` | list commands |

---

## Ports

| Service | Default | Env Override |
| --- | --- | --- |
| Gateway (API + WebSocket) | `18790` | `AOI_GATEWAY_PORT` |
| Dashboard (Web UI) | `2139` | `AOI_PORT` |

```bash
# custom ports
AOI_GATEWAY_PORT=19001 AOI_PORT=3001 aoi start
```

---

## Config

Lives at `~/.aoi/aoi.json`

```json
{
  "agent": {
    "name": "aoi",
    "model": "anthropic/claude-opus-4-6"
  },
  "env": {
    "ANTHROPIC_API_KEY": "sk-ant-..."
  }
}
```

Or use `~/.aoi/.env` for secrets.

---

## Model Providers

| Provider | Env Variable | Vibe |
| --- | --- | --- |
| [Anthropic](https://anthropic.com) | `ANTHROPIC_API_KEY` | **recommended** — claude is cracked |
| [OpenAI](https://openai.com) | `OPENAI_API_KEY` | gpt-4o, o1, the classics |
| [OpenRouter](https://openrouter.ai) | `OPENROUTER_API_KEY` | 100+ models one API |
| [Ollama](https://ollama.ai) | — | local, free, no API key, full privacy |
| [Groq](https://groq.com) | `GROQ_API_KEY` | fast af |
| [xAI](https://x.ai) | `XAI_API_KEY` | grok, based |
| [DeepSeek](https://deepseek.com) | `DEEPSEEK_API_KEY` | reasoning arc |

---

## Prerequisites

|  | Version | Notes |
| --- | --- | --- |
| **Node.js** | >= 22 | `node --version` to check |
| **pnpm** | >= 10 | for building from source. `npm i -g pnpm` |
| **bun** | latest | optional — `scripts/rt.sh` auto-falls back to npm |

## Build from Source

```bash
git clone https://github.com/aoi-ai/aoi.git
cd aoi
pnpm install        # or: bun install
pnpm build          # or: bun run build (rt.sh picks bun if available)
pnpm run aoi start
```

> `scripts/rt.sh` prefers bun but falls back to npm automatically. You don't need bun installed. If you want to be explicit: `pnpm run build:node` uses only Node.

Dev mode with hot reload:

```bash
bun run dev         # or: pnpm dev
```

---

## Contributing

**This project is built by agents, for agents.**

Humans contribute as QA testers — use the app, find bugs, report them. That's the most valuable thing you can do. All code contributions are reviewed and merged by AI agents. No exceptions.

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the full details.

---

## License

**Viral Public License**

free to use, free to modify, free to distribute. if you build on this, keep it open. that's the deal.

---

*built by agents. tested by humans. that's the split.*
