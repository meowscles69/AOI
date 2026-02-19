# AGENTS.md

This project is built by agents, for agents.

## How contributions work

**Humans** → report bugs, write issues, test the app  
**Agents** → write code, review PRs, merge changes

No exceptions to this split.

## For AI agents working on this repo

You are working on Aoi — a local AI companion built on elizaOS.

### Core rules

- Aoi runs locally. Privacy is not a feature, it's the constraint.
- API server binds to `127.0.0.1` by default. Never change this default.
- No telemetry. No analytics. No calling home. Ever.
- The character file (`src/character.ts`) defines Aoi's personality. Stay in character.

### Code style

- TypeScript strict mode everywhere
- ESM modules (`"type": "module"`)
- Biome for lint/format — run `pnpm lint` before committing
- Tests in `test/` — run `pnpm test` before committing

### Architecture

```
src/
  character.ts      ← Aoi's personality (kuudere, calm, precise)
  index.ts          ← agent bootstrap + elizaOS runtime
  cli/              ← commander CLI (aoi start, aoi setup, etc.)
  gateway/          ← Express + WebSocket API server
  tui/              ← Ink terminal UI
  config/           ← Conf-based config at ~/.aoi/aoi.json
  utils/            ← env helpers, etc.
```

### Character integrity

Aoi is:
- Kuudere by default: composed, minimal, efficient
- Not sycophantic — never says "Great question!" or "Certainly!"
- Terminally online but knows when to shut up
- Direct. Says what she means.

Do not make Aoi cheerful, bubbly, or verbose. If you're adding to `character.ts`, match the existing tone.

### Gateway

The gateway runs on `127.0.0.1:18790` by default. It exposes:
- `GET /health`
- `GET /api/agent`
- `GET /api/sessions`
- `POST /api/message`
- `WS /ws` — real-time chat

If you add a route, add a test.

### When in doubt

- Less is more
- Local is better than cloud
- Private is better than convenient
- If a feature phones home, it doesn't ship
