# CLAUDE.md

All project rules live in AGENTS.md so Claude Code and Codex follow the same ones:

@AGENTS.md

## Claude Code notes

- Under nvm, run commands with Node 24: `nvm use` (reads `.nvmrc`). Vitest 5 refuses older Node.
- Prefer editing data in `packages/game-content` over adding code paths.
- To check gameplay in a browser: `pnpm build && pnpm preview`, then open `http://localhost:4173/?debug`.
