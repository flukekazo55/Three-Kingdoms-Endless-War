# tools

Developer scripts that aren't part of the game bundle.

- `sprites/process-art.mjs`: source art → game sprites. Run with `pnpm art`; see docs/ASSET_PIPELINE.md.

Planned:

- `atlas/`: pack rendered sprite frames into texture atlases (see docs/ASSET_PIPELINE.md).
- `balance/`: run headless `Simulation`s with scripted input to chart difficulty curves.
