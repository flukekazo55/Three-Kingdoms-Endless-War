import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const binary = readFileSync(new URL('../Preview/game.wasm', import.meta.url));
for (const scenario of [0, 2, 'evolved', 'cross', 'borrowed', 'ultimates', 1, 3, 5, 6, 7, 4, 'tempest']) {
  const tempest = scenario === 'tempest';
  const hero = scenario === 'evolved' ? 2 : tempest ? 4 : scenario;
  const victory = scenario === 'evolved' || tempest;
  let leftGold = false;
  let rightGold = false;
  const evolve = scenario === 'evolved' || hero === 4;
  const noop = () => 0;
  const profiles = [];
  const images = new Set();
  const spriteSizes = new Map();
  const spears = [];
  const stamps = [];
  let released = false;
  let age = 0;
  let heroSize = 0;
  let heroYaw = 0;
  let ticks = 0;
  let elapsed = 0;
  const {
    instance: { exports: g },
  } = await WebAssembly.instantiate(binary, {
    game: {
      box: noop,
      image: (x, y, w, h, key, alpha, rotation) => {
        images.add(key);
        if (hero === 2 && !evolve && w === h) spriteSizes.set(key, w);
        if (scenario === 'ultimates') stamps.push({ x, y, w, h, key, alpha, rotation });
      },
      line: (_x, _y, _u, _v, col, width) => {
        if (hero === 4) assert.ok(col !== 0x81ffe2 || width !== 7, 'generic streak over the fan gust');
        if (hero === 3) assert.ok(col !== 0x5cdaff || width !== 7, 'generic streak over Zhao Yun’s throw');
      },
      text: noop,
      actor: (_key, slot, _x, _z, yaw, _hit, time, right, size, empty, golden) => {
        if (slot === 600) {
          heroSize = size;
          heroYaw = yaw;
          age = time;
          released = !!empty;
        } else {
          assert.equal(size, 1);
          if (golden && time >= 0.26 && time < 0.52) {
            assert.equal(imageName(_key), 'boss-zhang-jiao');
            if (right) rightGold = true;
            else leftGold = true;
          }
        }
      },
      spear: (x, z, angle, size) => {
        if (hero !== 3) return;
        assert.equal(size, heroSize);
        spears.push({ x, z, angle, age, released });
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
  const imageName = (key) => {
    const memory = Buffer.from(g.memory.buffer);
    return memory.toString('utf8', key, memory.indexOf(0, key));
  };
  const drawn = () => Array.from(images, imageName);
  const select = (id) => {
    if (g.menuStep() === 0) g.action(1);
    if (g.menuStep() === 2) g.action(2);
    assert.equal(g.menuStep(), 1);
    const faction = Math.max(0, id - 4);
    g.action(50 + faction);
    assert.equal(g.menuStep(), 2);
    assert.equal(g.faction(), faction);
    g.action(20 + id);
    assert.equal(g.hero(), id);
  };
  const axis = (value) => (hero ? Math.round(value * 511) / 512 : 0);
  if (scenario === 'ultimates') {
    const effects = [
      'ui-ult-jade',
      'ui-ult-roar',
      'ui-ult-petal',
      'ui-ult-lance',
      'ui-ult-vortex',
      'ui-ult-glacier',
      'ui-tiger-',
      'ui-storm-',
    ];
    for (const [id, effect] of effects.entries()) {
      select(id);
      g.action(1);
      g.action(4);
      for (let i = 0; i < 5; ++i) {
        stamps.length = 0;
        images.clear();
        g.frame(5 / 60, 0, -1);
      }
      const match = (key) => key.replace(/^(ui-(?:tiger|storm)-).+$/, '$1');
      assert.deepEqual(
        [
          ...new Set(
            drawn()
              .map(match)
              .filter((k) => effects.includes(k)),
          ),
        ],
        [effect],
      );
      const parts = stamps.filter((s) => match(imageName(s.key)) === effect);
      if (id === 7) {
        assert.equal(parts.length, 1);
        assert.equal(parts[0].x + parts[0].w / 2, 640);
        assert.ok(parts[0].y < 330);
      }
      if (id === 6) {
        assert.equal(parts.length, 5);
        assert.ok(parts.every((s) => s.y + s.h / 2 < 310));
        assert.equal(parts[2].x + parts[2].w / 2, 640);
        assert.equal(new Set(parts.map((s) => Math.round(s.x + s.w / 2))).size, 5);
      }
      if (id === 5) {
        assert.ok(drawn().includes('ui-ult-rime'));
        assert.equal(parts.length, 7);
        assert.ok(parts.some((s) => s.x < 450) && parts.some((s) => s.x > 650));
      }
      assert.ok(parts.every((s) => s.w > 0 && s.h > 0 && s.alpha > 0 && s.alpha <= 1 && Number.isFinite(s.rotation)));
      if (id === 0) assert.equal(parts.length, 2);
      if (id === 4) {
        assert.equal(parts.length, 5);
        assert.equal(drawn().filter((key) => key.startsWith('ui-ult-gate-')).length, 8);
        assert.ok(drawn().includes('ui-wind-leaf'));
      }
      if (id === 3) {
        assert.equal(parts.length, 7);
        assert.ok(parts.every((s) => Math.abs(s.rotation + Math.PI / 2) < 0.8));
      }
      for (let i = 0; i < 12; ++i) {
        images.clear();
        g.frame(5 / 60, 1, 0);
      }
      assert.ok(!drawn().some((k) => k.startsWith('ui-ult-')));
      if (id === 7) {
        assert.ok(drawn().some((key) => key.startsWith('ui-storm-')));
        for (let i = 0; i < 90; i++) {
          images.clear();
          g.frame(5 / 60, 0, 0);
        }
        assert.equal(g.state(), 1);
        assert.ok(!drawn().some((key) => key.startsWith('ui-storm-')));
      }
      g.action(3);
      g.action(2);
    }
    console.log('Eight distinct ultimate effects, five charging tigers, seven directional lances and cleanup passed');
    continue;
  }
  if (scenario === 'borrowed') {
    // Seed 1 offers Zhang Fei's spear in the first slot at level 2.
    g.init(0, 0, 0, 0, 0, 0, 1);
    select(2);
    g.action(1);
    for (let i = 0; i < 600 && g.state() === 1; ++i) {
      const a = (i / 60) * 0.8;
      g.frame(1 / 60, axis(Math.cos(a)), axis(Math.sin(a)));
    }
    assert.equal(g.state(), 2);
    assert.deepEqual(
      drawn().filter((name) => name.startsWith('ui-choice-')),
      ['ui-choice-serpent-spear', 'ui-choice-war-drum', 'ui-choice-phoenix-twin-swords'],
    );
    assert.ok(!drawn().includes('ui-imugi-coil'));
    assert.equal(g.tap(250, 312), 1);
    assert.equal(g.state(), 1);
    images.clear();
    for (let i = 0; i < 90; ++i) g.frame(1 / 60, 1, 0);
    assert.equal(g.hero(), 2);
    assert.ok(drawn().includes('ui-phoenix-cross') && drawn().includes('ui-imugi-coil'));
    assert.ok(drawn().some((key) => /^ui-imugi-[0-7]$/.test(key)));
    assert.ok(!drawn().includes('ui-jade-coil'));
    console.log('Liu Bei fires both his X wave and the Imugi after choosing Serpent Spear');
    continue;
  }
  if (hero === 1) {
    select(1);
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
    select(3);
    g.action(1);
    g.frame(1 / 60, 0, 0);
    assert.equal(g.hero(), 3);
    assert.equal(heroSize, 0.62);
    assert.ok(drawn().includes('ui-face-zhao-yun'));
    assert.ok(drawn().includes('icon-ultimate-zhao-yun'));
    for (let i = 0; i < 68; i++) g.frame(1 / 60, 1, 0);
    assert.ok(spears.length > 12);
    const first = spears[0];
    assert.ok(first.released && first.age >= 0.195 && first.age < 0.195 + 1 / 60);
    const last = spears.at(-1);
    assert.ok(!last.released && last.angle === first.angle);
    assert.ok(Math.hypot(last.x - first.x, last.z - first.z) > 160);
    console.log('Zhao Yun releases the spear at frame 6 and the flight continues through recovery');
    continue;
  }
  if (hero === 5 || hero === 6 || hero === 7) {
    const [name, effect, gear, evolved, seed, choices, evolutionTick, level] = {
      5: ['cao-cao', /^ui-ice-[0-7]$/, 'seven-star-sword', 'glacial-star-blade', 5, '001211012000222212201', 18018, 20],
      6: ['sun-jian', /^ui-tiger-(?:left-)?[0-7]$/, 'tiger-saber', 'blazing-tiger', 22, '00000000110012121', 16450, 16],
      7: ['lu-bu', /^ui-bolt-[0-7]$/, 'sky-halberd', 'thunder-halberd', 1, '00101102112002120002011', 20606, 22],
    }[hero];
    const projectile = (key) => effect.test(key);
    select(hero);
    g.action(4);
    g.frame(0.405, 0, 0);
    assert.ok(drawn().some(projectile));
    g.action(1);
    images.clear();
    for (let i = 1; i <= 60; ++i) {
      g.frame(1 / 60, 1, 0);
      assert.equal(drawn().some(projectile), i >= 47);
      if (i === 47) assert.ok(age >= 0.26 && age < 0.26 + 1 / 60);
    }
    assert.ok(drawn().filter(projectile).length >= 5);
    assert.ok(!drawn().includes('ui-phoenix-cross'));
    assert.ok(drawn().includes('ui-face-' + name) && drawn().includes('icon-ultimate-' + name));
    // Evolve through the regular level-up choices, then check the next run resets the palette.
    g.action(3);
    g.action(2);
    g.init(0, 0, 0, 0, 0, 0, seed);
    g.action(1);
    images.clear();
    for (let i = 0; i < evolutionTick; ++i) {
      const a = (i / 60) * 0.8;
      if (i % 1801 === 0) g.action(4);
      g.frame(1 / 60, axis(Math.cos(a)), axis(Math.sin(a)));
      while (g.state() === 2) g.action(10 + Number(choices[g.level()] ?? 0));
    }
    assert.equal(g.level(), level);
    assert.ok(drawn().includes('ui-choice-' + gear) && !drawn().includes('ui-gold-face-' + name));
    images.clear();
    g.frame(1 / 60, 0, 0);
    assert.ok(drawn().includes('ui-gold-face-' + name));
    if (hero === 5) assert.ok(drawn().includes('ui-ult-glacier'));
    g.action(3);
    g.frame(0, 0, 0);
    assert.ok(drawn().includes('icon-' + evolved));
    g.action(2);
    g.action(1);
    images.clear();
    g.frame(1 / 60, 0, 0);
    assert.ok(drawn().includes('ui-face-' + name) && !drawn().includes('ui-gold-face-' + name));
    console.log(name, 'releases on frame 8, evolves through blessings and resets hair on restart');
    continue;
  }
  if (hero === 'cross') {
    const cross = 'ui-phoenix-cross';
    select(2);
    g.action(4);
    g.frame(0.405, 0, 0);
    assert.ok(drawn().includes(cross));
    g.action(1);
    images.clear();
    // Approach the left patrol, then run right before the wave leaves the swords.
    for (let i = 0; i < 42; i++) g.frame(1 / 60, -1, 0);
    for (let i = 0; i < 3; i++) g.frame(1 / 60, 1, 0);
    assert.ok(!drawn().includes(cross));
    for (let i = 0; i < 3; i++) g.frame(1 / 60, 1, 0);
    assert.ok(drawn().includes(cross));
    assert.ok(Math.sin(heroYaw) < -0.9, 'Liu Bei faces left while running right');
    for (let i = 0; i < 72; i++) g.frame(1 / 60, 1, 0);
    assert.equal(g.kills(), 1);
    console.log('Liu Bei turns, releases the delayed cross and hits the patrol while retreating');
    continue;
  }
  if (hero === 0) {
    const active = ['guan-yu', 'zhang-fei', 'liu-bei', 'zhao-yun', 'zhuge-liang', 'cao-cao', 'sun-jian', 'lu-bu'];
    for (let i = 0; i < active.length; ++i) {
      select(i);
      g.frame(0, 0, 0);
      assert.equal(g.tap(i < 5 ? 179 + i * 94 : 367, 648), 1);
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
        const visible = i < 5 ? active.slice(0, 5) : [active[i]];
        assert.deepEqual(art.filter((key) => key.startsWith('ui-face-')).sort(), visible.map((id) => 'ui-face-' + id).sort());
        assert.equal(art.includes('icon-ultimate-' + general), tab === 0);
        assert.equal(art.includes('ui-action'), true);
      }
    }
    g.action(6);
    g.action(20);
    assert.equal(g.hero(), 7);
    select(4);
    g.action(6);
    assert.equal(g.hero(), 0);
    g.action(28);
    g.action(29);
    assert.equal(g.hero(), 0);
    g.action(30);
    g.action(20);
    g.action(4);
    images.clear();
    g.frame(0.48, 0, 0);
    assert.ok(drawn().includes('ui-jade-3') && drawn().includes('ui-jade-coil'));
  }
  images.clear();
  select(hero);
  g.action(1);
  // Seed 7. Prioritize the fan for Zhuge Liang and mirror smoke.cpp for Liu Bei.
  // One zero-based choice per level, indexed by the level shown in the HUD.
  const picks =
    hero === 4
      ? '0012021122202011000110110012212'
      : evolve
        ? '0000220011221101112011021221202'
        : hero === 2
          ? '000021100222011001021222110222001'
          : '';
  while (ticks < 54000 && g.state() === 1) {
    // Widen the circle three seconds into the boss fight to dodge the second volley.
    const a = tempest && ticks >= 36180 ? 331.65 + ((ticks - 36180) / 60) * 0.34 : (ticks / 60) * (ticks < 36000 ? 0.8 : 0.55);
    if (tempest && ticks === 36350) g.action(4);
    g.frame(1 / 60, axis(Math.cos(a)), axis(Math.sin(a)));
    ticks++;
    // Match the campaign clock at whole-second boundaries, including floating-point accumulation.
    elapsed += 1 / 60;
    if (hero === 4 && ticks <= 47) {
      assert.equal(drawn().includes('ui-wind-gust'), ticks === 47);
      assert.ok(!released);
      if (ticks === 47) assert.ok(age >= 0.26 && age < 0.26 + 1 / 60);
    }
    while (g.state() === 2) g.action(10 + Number(picks[g.level()] ?? 0));
  }
  console.log({ hero, evolve, ticks, kills: g.kills(), state: g.state(), level: g.level() });
  assert.equal(g.state(), victory ? 4 : 5);
  assert.equal(ticks, tempest ? 40051 : hero === 4 ? 37428 : evolve ? 38510 : hero ? 38115 : 19841);
  assert.equal(g.kills(), victory ? 4115 : hero ? 4114 : 1443);
  if (hero === 2) {
    assert.equal(drawn().includes('ui-gold-face-liu-bei'), evolve);
    for (const name of ['ui-phoenix-cross', 'ui-wind-gust', 'ui-jade-coil']) assert.ok(drawn().includes(name));
  }
  if (hero === 0) {
    assert.ok(drawn().includes('ui-jade-coil'));
    assert.ok(drawn().some((key) => /^ui-jade-[0-7]$/.test(key)));
    for (const name of ['ui-smoke-flash', 'ui-smoke-puff', 'ui-smoke-wisp']) assert.ok(drawn().includes(name));
  }
  const art = drawn();
  if (hero === 4) {
    assert.ok(leftGold && rightGold, 'both golden throw animations');
    assert.equal(g.level(), victory ? 38 : 30);
    assert.ok(art.includes('ui-talisman') && art.includes('ui-talisman-gold'));
    for (const key of [
      'ui-face-zhuge-liang',
      'ui-gold-face-zhuge-liang',
      'ui-choice-feather-fan',
      'icon-eight-gates-fan',
      'icon-ultimate-zhuge-liang',
      'ui-imugi-coil',
      'ui-phoenix-cross',
    ])
      assert.ok(art.includes(key), key);
  }
  if (hero === 2 && !evolve) {
    const sizes = new Map(Array.from(spriteSizes, ([key, size]) => [imageName(key), size]));
    assert.deepEqual(
      ['ui-xp-blue', 'ui-xp-jade', 'ui-xp-violet'].map((key) => sizes.get(key)),
      [36, 42, 50],
    );
  }
  for (const removed of ['white-lion-spear', 'white-lion-fang', 'falcon-bow', 'sunpiercer-bow'])
    assert.ok(!art.includes('icon-' + removed));
  assert.ok(art.includes('ui-blessing'));
  assert.ok(drawn().includes(victory ? 'icon-victory' : 'icon-defeat'));
  for (let i = 0; i < 5; i++) g.frame(0.01, 0, 0);
  assert.deepEqual(profiles, [[4, 40 + g.kills(), victory ? 2 : 1, Math.max(355, Math.floor(elapsed)), 6, 8]]);
  if (scenario === 'evolved') {
    assert.equal(g.stage(), 1);
    assert.equal(g.target(775, 561), 1);
    g.tap(775, 561);
    g.frame(1 / 60, 0, 0);
    assert.equal(g.stage(), 2);
    assert.equal(g.state(), 1);
    assert.equal(g.level(), 1);
    assert.equal(g.kills(), 0);
    g.action(40);
    assert.equal(g.stage(), 2);
    g.action(3);
  }
  g.action(2);
  assert.equal(g.state(), 0);
  if (hero === 4) {
    images.clear();
    g.action(4);
    g.frame(0.45, 0, 0);
    assert.ok(drawn().includes('ui-wind-gust'));
    images.clear();
    g.action(1);
    g.frame(1 / 60, 0, 0);
    assert.ok(drawn().includes('ui-face-zhuge-liang') && !drawn().includes('ui-gold-face-zhuge-liang'));
  }
}
