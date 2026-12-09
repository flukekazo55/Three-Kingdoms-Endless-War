# 0005: Toolchain pins (Node 24, pnpm 10, TypeScript 6.0)

**Status:** Accepted (2026-12-09)

## Context

As of December 2026, the latest releases are TypeScript 7.0, pnpm 12, Vitest 5, Vite 8 and ESLint 10.
`typescript-eslint` 8.75 supports TypeScript `<6.1` only. Vitest 5 requires Node `^22.12 || ^24 || >=26`.

## Decision

- Node 24 LTS (`.nvmrc`, `engines >=22.12`).
- pnpm 10.34 via the `packageManager` field (corepack). pnpm 10 is mature; move to 12 deliberately later.
- TypeScript `~6.0.3` until typescript-eslint supports 7.x.
- Vite 8, Vitest 5, ESLint 10 (flat config), Playwright 1.65, Prettier 3.

## Consequences

Install has no peer warnings. Revisit when typescript-eslint ships TS 7 support. TS 7's native compiler
would speed up typecheck noticeably.
