import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const binary = readFileSync(new URL('../Preview/game.wasm', import.meta.url));
for (const hero of [0, 2, 'cross', 1, 3]) {
  const noop = () => 0;
  const profiles = [];
  const images = new Set();
  let heroSize = 0;
  let ticks = 0;
  const {
    instance: { exports: g },
  } = await WebAssembly.instantiate(binary, {
    game: {
      box: noop,
      image: (_x, _y, _w, _h, key) => images.add(key),
      line: noop,
      text: noop,
      actor: (_key, slot, _x, _z, _yaw, _hit, _age, _spin, size) => {
        if (slot === 600) heroSize = size;
        else assert.equal(size, 1);
      },
      world: noop,
      inn: noop,
      render: noop,
      save: (...p) => profiles.push(p),
    },
    wasi_snapshot_preview1: { fd_close: noop, fd_write: noop, fd_seek: noop },
  });
  g._initialize();
  g.init(3, 40, 1, 355, 6, 8, 7);
  const drawn = () => {
    const memory = Buffer.from(g.memory.buffer);
    return Array.from(images, (key) => memory.toString('utf8', key, memory.indexOf(0, key)));
  };
  if (hero === 1) {
    g.action(21);
    g.action(4);
    g.frame(0.48, 0, 0);
    assert.ok(drawn().includes('ui-imugi-3') && drawn().includes('ui-imugi-coil'));
    assert.ok(!drawn().includes('ui-jade-coil'));
    g.action(1);
    images.clear();
    for (let i = 0; i < 54; i++) g.frame(1 / 60, 1, 0);
    assert.ok(drawn().includes('ui-imugi-0') && drawn().includes('ui-imugi-coil'));
    assert.ok(!drawn().includes('ui-jade-coil'));
    console.log('Zhang Fei Imugi in garden and battle passed');
    continue;
  }
  if (hero === 3) {
    g.action(23);
    g.action(1);
    g.frame(1 / 60, 0, 0);
    assert.equal(g.hero(), 3);
    assert.equal(heroSize, 0.62);
    assert.ok(drawn().includes('ui-face-zhao-yun'));
    assert.ok(drawn().includes('icon-ultimate-zhao-yun'));
    continue;
  }
  if (hero === 'cross') {
    const cross = 'ui-phoenix-cross';
    g.action(22);
    g.action(4);
    g.frame(0.405, 0, 0);
    assert.ok(drawn().includes(cross));
    g.action(1);
    images.clear();
    for (let i = 0; i < 45; i++) g.frame(1 / 60, 0, 0);
    assert.ok(!drawn().includes(cross));
    for (let i = 0; i < 3; i++) g.frame(1 / 60, 0, 0);
    assert.ok(drawn().includes(cross));
    console.log('Liu Bei crossed swords and delayed wave passed');
    continue;
  }
  if (hero === 0) {
    const active = ['guan-yu', 'zhang-fei', 'liu-bei', 'zhao-yun'];
    for (let i = 0; i < active.length; ++i) {
      g.frame(0, 0, 0);
      assert.equal(g.tap(224 + i * 94, 648), 1);
      assert.equal(g.hero(), i);
      for (let tab = 0; tab < 3; tab++) {
        g.frame(0, 0, 0);
        assert.equal(g.tap(825 + tab * 156, 275), 1);
        assert.equal(g.tab(), tab);
        images.clear();
        g.frame(0, 0, 0);
        const art = drawn();
        const general = art.find((key) => key.startsWith('char-')).slice(5);
        assert.equal(general, active[i]);
        assert.deepEqual(art.filter((key) => key.startsWith('ui-face-')).sort(), active.map((id) => 'ui-face-' + id).sort());
        assert.equal(art.includes('icon-ultimate-' + general), tab === 0);
        assert.equal(art.includes('ui-action'), true);
      }
    }
    g.action(6);
    assert.equal(g.hero(), 0);
    g.action(24);
    g.action(25);
    g.action(26);
    assert.equal(g.hero(), 0);
    g.action(30);
    g.action(20);
    g.action(4);
    images.clear();
    g.frame(0.48, 0, 0);
    assert.ok(drawn().includes('ui-jade-3') && drawn().includes('ui-jade-coil'));
  }
  images.clear();
  g.action(20 + hero);
  g.action(1);
  const axis = (value) => (hero ? Math.round(value * 511) / 512 : 0);
  while (ticks < 54000 && g.state() === 1) {
    const a = (ticks / 60) * (ticks < 36000 ? 0.8 : 0.55);
    g.frame(1 / 60, axis(Math.cos(a)), axis(Math.sin(a)));
    ticks++;
    while (g.state() === 2) g.action(10);
  }
  console.log({ hero, ticks, kills: g.kills(), state: g.state(), level: g.level() });
  assert.equal(g.state(), hero ? 4 : 5);
  assert.equal(ticks, hero ? 41920 : 5459);
  assert.equal(g.kills(), hero ? 4115 : 186);
  if (hero === 0) {
    assert.ok(drawn().includes('ui-jade-coil'));
    assert.ok(drawn().some((key) => /^ui-jade-[0-7]$/.test(key)));
  }
  const art = drawn();
  for (const removed of ['white-lion-spear', 'white-lion-fang', 'falcon-bow', 'sunpiercer-bow', 'feather-fan', 'eight-gates-fan'])
    assert.ok(!art.includes('icon-' + removed));
  assert.ok(art.includes('ui-blessing'));
  assert.ok(drawn().includes(hero ? 'icon-victory' : 'icon-defeat'));
  for (let i = 0; i < 5; i++) g.frame(0.01, 0, 0);
  assert.deepEqual(profiles, [[4, 40 + g.kills(), hero ? 2 : 1, Math.max(355, Math.floor(ticks / 60)), 6, 8]]);
  g.action(2);
  assert.equal(g.state(), 0);
}
