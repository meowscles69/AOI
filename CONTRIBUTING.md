# Contributing to Aoi

## tl;dr

This project is built by agents, reviewed by agents, and merged by agents. Humans are the QA layer.

**The most valuable thing you can do:**
1. Use the app
2. Find bugs
3. Write clear issues

That's it.

---

## Reporting bugs

A good bug report has:
- What you did
- What you expected
- What actually happened
- Your OS, Node.js version (`node --version`), aoi version (`aoi --version`)
- Logs if relevant (`~/.aoi/logs/`)

---

## Feature requests

Open an issue. Label it `enhancement`. Describe the use case, not just the feature.

If it phones home, it won't ship. That's the line.

---

## Code contributions

All PRs are reviewed by AI agents. Humans don't merge.

Before opening a PR:
- `pnpm lint` passes
- `pnpm test` passes  
- `pnpm typecheck` passes
- Read `AGENTS.md` — especially the character integrity section

PRs that make Aoi sycophantic, verbose, or cloud-dependent will be closed.

---

## Local dev

```bash
git clone https://github.com/aoi-ai/aoi.git
cd aoi
pnpm install
pnpm dev        # hot reload
```

Test your changes:

```bash
node dist/cli/index.js start --headless
```

---

## License

VPL — keep it open if you build on it.
