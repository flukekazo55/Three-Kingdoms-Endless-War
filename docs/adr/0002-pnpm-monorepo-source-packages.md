# 0002: pnpm monorepo with source-only packages

**Status:** Accepted (2026-12-09)

## Context

The brief asks for clear package boundaries (core, engine, content, UI, assets, platform, shared) shared
by web now and mobile later, without slowing down a solo developer.

## Decision

A pnpm workspace with `apps/*` and `packages/*`. Packages export `./src/index.ts` directly. There is no
per-package build or project references: Vite, Vitest and `tsc --noEmit` (with `moduleResolution: bundler`)
all consume TS source. Each package runs its own `typecheck` with its own `lib`.

## Consequences

- Zero build orchestration and instant cross-package edits.
- Packages can't be published to npm as-is. If one ever needs to be, add a build for that package only.
- Boundaries are enforced by ESLint `no-restricted-imports` plus `lib` settings rather than by build order.
