# App Setup

Detailed setup for running Aoi from source or for development.

## Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Node.js | >= 22 | `node --version` |
| pnpm | >= 10 | `pnpm --version` |
| bun | latest (optional) | `bun --version` |

## Quick start (npx)

```bash
npx aoi
```

First run triggers the setup wizard automatically.

## Global install

```bash
npm install -g aoi
aoi
```

## From source

```bash
git clone https://github.com/aoi-ai/aoi.git
cd aoi
pnpm install
pnpm build
pnpm run aoi start
```

Dev mode (hot reload):

```bash
pnpm dev
```

## Config file

Lives at `~/.aoi/aoi.json`. Edit manually or use `aoi configure`.

```json
{
  "agent": {
    "name": "aoi",
    "model": "anthropic/claude-opus-4-6",
    "vibe": "calm"
  },
  "gateway": {
    "port": 18790,
    "dashboardPort": 2139
  },
  "dataDir": "~/.aoi",
  "firstRun": false
}
```

## Environment variables

Store secrets in `~/.aoi/.env` (created by `aoi setup`):

```env
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
OPENROUTER_API_KEY=sk-or-...
GROQ_API_KEY=gsk_...
XAI_API_KEY=...
DEEPSEEK_API_KEY=...

# Optional overrides
AOI_GATEWAY_PORT=18790
AOI_PORT=2139
AOI_API_TOKEN=your-secret-token
AOI_API_BIND=127.0.0.1
```

## Securing the API

By default the server binds to `127.0.0.1` — local access only.

If you expose to the network (e.g. for remote access or containers):

```bash
AOI_API_BIND=0.0.0.0 AOI_API_TOKEN=$(openssl rand -hex 32) aoi start
```

Without a token on a public bind, anyone on the network can access the API.

## Troubleshooting

Run `aoi doctor` to diagnose common issues.

### Common fixes

**Port already in use:**
```bash
AOI_GATEWAY_PORT=18791 AOI_PORT=2140 aoi start
```

**Node version too old:**
```bash
# using nvm
nvm install 22
nvm use 22
```

**Permission denied on install:**
```bash
npm install -g aoi --prefix ~/.local
export PATH="$HOME/.local/bin:$PATH"
```
