# 0004: DOM UI over the canvas

**Status:** Accepted (2026-12-09)

## Context

Menus, HUD, upgrade cards and pause screens need crisp text at any DPI, accessibility (focus, keyboard),
safe-area handling on phones, and to be cheap to build. The brief rules out Angular unless it is clearly needed.

## Decision

`@tks/game-ui` renders plain DOM with a ~10-line `h()` helper and injected CSS. There is no framework. The HUD
updates the DOM only when its displayed values change.

## Consequences

- Native text rendering, focus management, `env(safe-area-inset-*)`, and works unchanged in a Capacitor WebView.
- If UI complexity grows (inventory, talent trees), adopt a small view library (e.g. Preact or Solid) in this
  package only, with a new ADR.
