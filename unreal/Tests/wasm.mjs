import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const binary = readFileSync(new URL('../Preview/game.wasm', import.meta.url));
for (const hero of [0, 4]) {
  const noop = () => 0;
  const profiles = [];
  let ticks = 0;
  const {
    instance: { exports: g },
  } = await WebAssembly.instantiate(binary, {
    game: {
      box: noop,
      image: noop,
      line: noop,
      text: noop,
      actor: noop,
      world: noop,
      inn: noop,
      render: noop,
      save: (...p) => profiles.push(p),
    },
    wasi_snapshot_preview1: { fd_close: noop, fd_write: noop, fd_seek: noop },
  });
  g._initialize();
  g.init(3, 40, 1, 355, 6, 8, 7);
  g.action(20 + hero);
  g.action(1);
  while (ticks < 54000 && g.state() === 1) {
    const a = (ticks / 60) * (ticks < 36000 ? 0.8 : 0.55);
    g.frame(1 / 60, hero ? Math.cos(a) : 0, hero ? Math.sin(a) : 0);
    ticks++;
    while (g.state() === 2) g.action(10);
  }
  console.log({ hero, ticks, kills: g.kills(), state: g.state(), level: g.level() });
  assert.equal(g.state(), hero ? 4 : 5);
  assert.equal(ticks, hero ? 38985 : 36698);
  assert.equal(g.kills(), hero ? 4115 : 4113);
  for (let i = 0; i < 5; i++) g.frame(0.01, 0, 0);
  assert.deepEqual(profiles, [[4, 40 + g.kills(), hero ? 2 : 1, Math.floor(ticks / 60), 6, 8]]);
  g.action(2);
  assert.equal(g.state(), 0);
}
