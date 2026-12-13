import type { ContentDB, UltimateDef, UpgradeChoice } from '@tks/game-core';
import { h } from './dom';
import { injectStyles } from './styles';

export interface HudState {
  hp: number;
  maxHp: number;
  xp: number;
  xpNext: number;
  level: number;
  timeLeft: number;
  kills: number;
  bossActive: boolean;
  ultimateCooldown: number;
  itemCooldown: number;
}

/** Visual for a weapon, passive or upgrade: an image URL, else a one-character glyph. */
export interface IconRef {
  icon?: string;
  glyph: string;
}

export interface LoadoutItem extends IconRef {
  id: string;
  name: string;
  kind: 'weapon' | 'passive';
  level?: number;
  description?: string;
}

export type Avatar = { sheet: string; index: number } | { still?: string };

function avatar(art: Avatar): HTMLElement | null {
  if (!('sheet' in art)) return art.still ? h('img', { src: art.still, alt: '' }) : null;
  const face = h('div', { className: 'tks-avatar', ariaHidden: 'true' });
  face.style.backgroundImage = `url("${art.sheet}")`;
  face.style.backgroundPosition = `${((art.index % 4) * 100) / 3}% ${Math.floor(art.index / 4) * 100}%`;
  return face;
}

export interface MenuCharacter {
  id: string;
  name: string;
  title: string;
  description: string;
  selectable: boolean;
  avatar: Avatar;
  still?: string;
  weapon?: IconRef & { name: string };
  ultimate?: IconRef & { name: string };
  preview?: () => HTMLCanvasElement | undefined;
  /** e.g. "Warrior". */
  role?: string;
  /** Base stats normalised to 0..1 against the cast. */
  bars?: { label: string; display: string; value: number }[];
  /** Why it can't be picked, e.g. "Defeat Zhang Jiao". */
  note?: string;
}

export interface MenuModel {
  backdrop?: string;
  stageName: string;
  characters: MenuCharacter[];
  stats: string;
}

export interface EndModel {
  victory: boolean;
  icon?: string;
  timeSec: number;
  kills: number;
  level: number;
  unlocked: string[];
}

const fmtTime = (s: number) => {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

const MAX_SLOTS = 6;

function statusIcon(src?: string): HTMLImageElement | null {
  return src ? h('img', { className: 'tks-status-icon', src, alt: '' }) : null;
}

function slot(
  item: (IconRef & { name?: string; level?: number; kind?: string; description?: string }) | undefined,
  big = false,
): HTMLElement {
  const el = h('div', { className: `tks-slot${big ? ' big' : ''}${item ? ` ${item.kind ?? ''}` : ' empty'}` });
  if (!item) return el;
  el.title = item.description ? `${item.name} · ${item.description}` : (item.name ?? '');
  el.setAttribute('aria-label', item.level ? `${item.name} level ${item.level}` : (item.name ?? ''));
  el.append(item.icon ? h('img', { src: item.icon, alt: '' }) : item.glyph);
  if (item.level) el.append(h('small', { textContent: String(item.level) }));
  return el;
}

/** "+10% damage" → "+<b>10%</b> damage": numbers in gold. */
function effectText(text: string): HTMLElement {
  const el = h('small');
  for (const part of text.split(/([+-]?\d+(?:\.\d+)?%?)/)) {
    if (part) el.append(/\d/.test(part) ? h('b', { textContent: part }) : part);
  }
  return el;
}

/**
 * All DOM UI for the game. Phaser draws the world; this draws menus and HUD on top.
 * DOM is accessible, crisp at any DPI and easy to style; it is also reusable in a native shell.
 */
export class GameUI {
  readonly root: HTMLDivElement;
  /** Fullscreen layer under the HUD that receives joystick touches. */
  readonly touchZone: HTMLDivElement;
  private readonly layer: HTMLDivElement;
  private hud?: {
    el: HTMLElement;
    xp: HTMLElement;
    lv: HTMLElement;
    hp: HTMLElement;
    hpGhost: HTMLElement;
    hpText: HTMLElement;
    face: HTMLElement;
    skills: HTMLElement;
    timer: HTMLElement;
    kills: HTMLElement;
    ultimate?: HTMLButtonElement;
    ultimateLabel: HTMLElement;
    itemLabel: HTMLElement;
    ultimateName?: string;
    itemName?: string;
    last: string;
    lastHp: number;
  };
  private loadout: LoadoutItem[] = [];
  private debugEl?: HTMLElement;
  private keyHandler?: (e: KeyboardEvent) => void;

  constructor(parent: HTMLElement) {
    injectStyles();
    this.root = h('div', { className: 'tks-ui' });
    this.touchZone = h('div', { className: 'tks-joystick-zone' });
    this.layer = h('div');
    this.root.append(this.touchZone, this.layer);
    parent.appendChild(this.root);
    this.touchZone.style.display = 'none';
  }

  // ------------------------------------------------------------- overlays

  private overlay(panel: HTMLElement, keys?: Record<string, () => void>, seeThrough = false): void {
    this.closeOverlay();
    const el = h('div', { className: `tks-overlay${seeThrough ? ' see-through' : ''}`, role: 'dialog' }, panel);
    el.dataset.overlay = '1';
    this.layer.appendChild(el);
    if (keys) {
      this.keyHandler = (e) => {
        const fn = keys[e.key];
        if (fn) {
          e.preventDefault();
          fn();
        }
      };
      window.addEventListener('keydown', this.keyHandler);
    }
    panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
  }

  closeOverlay(): void {
    this.layer.querySelector('[data-overlay]')?.remove();
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    this.keyHandler = undefined;
  }

  private titleScreen(cover: string | undefined, ...actions: HTMLElement[]): HTMLElement {
    const wordmark = h(
      'h1',
      { className: 'tks-wordmark', ariaLabel: 'Three Kingdoms: Endless War' },
      h('span', {}, 'Three'),
      h('i', { ariaHidden: 'true' }, '三國'),
      h('span', {}, 'Kingdoms'),
      h('small', {}, 'Endless War'),
    );
    const sparks = h('div', { className: 'tks-sparks', ariaHidden: 'true' });
    for (let i = 0; i < 22; i++) {
      const ember = h('i');
      ember.style.left = `${(i * 31) % 100}%`;
      ember.style.animationDelay = `-${i * 1.7}s`;
      ember.style.animationDuration = `${9 + (i % 8)}s`;
      sparks.append(ember);
    }
    return h(
      'div',
      { className: 'tks-title' },
      cover && h('img', { className: 'tks-art', src: cover, alt: '' }),
      sparks,
      h('div', { className: 'tks-title-content' }, wordmark, ...actions),
    );
  }

  showLoading(cover?: string): (progress: number) => void {
    this.closeOverlay();
    const fill = h('i');
    const el = this.titleScreen(cover, h('div', { className: 'tks-loadbar' }, fill));
    el.dataset.overlay = '1';
    el.dataset.testid = 'loading';
    this.layer.appendChild(el);
    return (p) => {
      fill.style.width = `${Math.round(p * 100)}%`;
    };
  }

  showTitle(onBegin: () => void, cover?: string): void {
    this.hideHud();
    const begin = h('button', { className: 'primary', textContent: 'Begin Journey', onclick: onBegin });
    begin.dataset.testid = 'begin';
    const help = h('button', { className: 'tks-help', textContent: 'How to play' });
    help.onclick = () => {
      const close = () => this.showTitle(onBegin, cover);
      const guide = h(
        'div',
        { className: 'tks-panel tks-guide' },
        h('h2', { className: 'tks-ribbon' }, 'How to play'),
        h('p', {}, h('b', {}, 'Move'), 'Drag anywhere or use WASD or the arrow keys. Your general attacks automatically.'),
        h(
          'p',
          {},
          h('b', {}, 'Grow stronger'),
          'Gather gems and pick an upgrade with a tap or the number keys. Stand in the green circle by an inn to recover.',
        ),
        h(
          'p',
          {},
          h('b', {}, 'Survive'),
          'Tap your ultimate or press Space when surrounded. Hold out until the boss appears and defeat him.',
        ),
        h('button', { className: 'primary', onclick: close }, 'Back to Title'),
      );
      this.overlay(h('div', { className: 'tks-manual' }, this.titleScreen(cover), guide), { Escape: close }, true);
    };
    this.overlay(
      this.titleScreen(cover, begin, help),
      {
        Enter: () => (document.activeElement === help ? help : begin).click(),
        ' ': () => (document.activeElement === help ? help : begin).click(),
      },
      true,
    );
  }

  showMenu(model: MenuModel, onStart: (characterId: string) => void, onBack: () => void): void {
    this.hideHud();
    let selected = model.characters.findIndex((c) => c.selectable);
    const start = h('button', {
      className: 'primary',
      textContent: 'Enter Battle',
      disabled: selected < 0,
      onclick: () => onStart(model.characters[selected]!.id),
    });
    start.dataset.testid = 'start';
    const back = h('button', { className: 'tks-back', onclick: onBack }, 'Back');
    const stage = h('div', { className: 'tks-stage' });
    const detail = h('div', { className: 'tks-detail', ariaLive: 'polite' });
    const cards = model.characters.map((c, i) => {
      const card = h(
        'button',
        { className: 'tks-general', disabled: !c.selectable, title: c.note ?? c.name, ariaLabel: c.name, onclick: () => select(i) },
        avatar(c.avatar),
        h('span', {}, c.name),
      );
      card.dataset.testid = `char-${c.id}`;
      return card;
    });

    function select(index: number): void {
      const c = model.characters[index];
      if (!c?.selectable) return;
      selected = index;
      cards.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      const preview = c.preview?.() ?? (c.still && h('img', { src: c.still, alt: '' }));
      stage.replaceChildren();
      if (preview) {
        preview.className = 'tks-portrait';
        stage.append(preview);
      }
      const bars = h('div', { className: 'tks-bars' });
      for (const b of c.bars ?? []) {
        const fill = h('i');
        fill.style.width = `${Math.round(b.value * 100)}%`;
        bars.append(h('div', {}, b.label, h('span', {}, fill), h('b', {}, b.display)));
      }
      const ability = (label: string, item: IconRef & { name: string }) =>
        h('div', {}, slot(item, true), h('div', {}, h('small', {}, label), item.name));
      detail.replaceChildren(
        h('small', { className: 'tks-role' }, c.role, '   /   ', c.title),
        h('h2', {}, c.name),
        bars,
        h('p', {}, c.description),
        h('div', { className: 'tks-kit' }, c.weapon && ability('Weapon', c.weapon), c.ultimate && ability('Ultimate', c.ultimate)),
      );
    }
    const cycle = (delta: number) => {
      if (selected < 0) return;
      let next = selected;
      do {
        next = (next + delta + cards.length) % cards.length;
      } while (cards[next]!.disabled);
      select(next);
      cards[next]!.focus();
    };
    select(selected);
    this.overlay(
      h(
        'div',
        { className: 'tks-roster' },
        model.backdrop && h('img', { className: 'tks-art', src: model.backdrop, alt: '' }),
        h('header', {}, back, h('h1', {}, 'Choose Your General'), h('small', {}, model.stats)),
        stage,
        h('section', {}, detail, h('div', { className: 'tks-deploy' }, start, h('small', {}, model.stageName))),
        h('div', { className: 'tks-lineup' }, ...cards),
      ),
      {
        ArrowLeft: () => cycle(-1),
        ArrowRight: () => cycle(1),
        Escape: onBack,
        Enter: () => (document.activeElement === back ? back : start).click(),
      },
      true,
    );
    cards[selected]?.focus();
  }

  showLevelUp(level: number, choices: UpgradeChoice[], onPick: (index: number) => void, iconFor?: (c: UpgradeChoice) => IconRef): void {
    const keys: Record<string, () => void> = {};
    const buttons = choices.map((c, i) => {
      const kind = c.kind === 'passive' ? 'passive' : c.kind === 'heal' ? '' : 'weapon';
      const isNew = c.kind === 'weapon-new' || (c.kind === 'passive' && c.nextLevel === 1);
      const tag = isNew ? 'NEW' : c.kind === 'heal' ? 'HEAL' : `Lv ${c.nextLevel - 1} → ${c.nextLevel}`;
      const b = h(
        'button',
        { className: `tks-card tks-choice ${kind}`, onclick: () => onPick(i) },
        slot(iconFor?.(c) ?? { glyph: String(i + 1) }, true),
        h(
          'div',
          {},
          h('span', { className: `tks-tag${isNew ? ' new' : ''}`, textContent: tag }),
          h('strong', { textContent: ` ${i + 1}. ${c.title.replace(/^New: | Lv \d+$/g, '')}` }),
          h('br'),
          effectText(c.description),
        ),
      );
      b.dataset.testid = `choice-${i}`;
      keys[String(i + 1)] = () => onPick(i);
      return b;
    });
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h2', { className: 'tks-ribbon', textContent: `Level ${level}!` }),
        h('p', { textContent: 'Choose an upgrade' }),
        h('div', { className: 'tks-cards' }, ...buttons),
      ),
      keys,
    );
  }

  showPause(
    actions: { onResume: () => void; onRestart: () => void; onMenu: () => void },
    stats?: { label: string; value: string }[],
    volumes: VolumeControl[] = [],
  ): void {
    const resume = h('button', { className: 'primary', textContent: 'Resume', onclick: actions.onResume });
    const restart = h('button', { className: 'plain', textContent: 'Restart', onclick: actions.onRestart });
    restart.dataset.testid = 'restart';
    const weapons = this.loadout.filter((i) => i.kind === 'weapon');
    const passives = this.loadout.filter((i) => i.kind === 'passive');
    const row = (items: LoadoutItem[]) => Array.from({ length: MAX_SLOTS }, (_, i) => slot(items[i], true));
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h2', { className: 'tks-ribbon', textContent: 'Paused' }),
        h('div', { className: 'tks-inventory' }, ...row(weapons), ...row(passives)),
        stats ? this.statBlock(stats) : null,
        ...volumes.map(volumeSlider),
        h(
          'div',
          { className: 'tks-actions' },
          resume,
          restart,
          h('button', { className: 'plain', textContent: 'Main Menu', onclick: actions.onMenu }),
        ),
      ),
      { Escape: actions.onResume, p: actions.onResume },
    );
    this.layer.querySelector('[data-overlay]')?.setAttribute('data-testid', 'pause-menu');
  }

  /** Run-end reward popup. */
  showEnd(model: EndModel, actions: { onRetry: () => void; onMenu: () => void }): void {
    this.hideHud();
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h2', { className: 'tks-ribbon', textContent: model.victory ? 'Victory!' : 'Defeated' }),
        model.icon ? h('div', { className: 'tks-reward-icon' }, statusIcon(model.icon)) : null,
        this.statBlock([
          { label: 'Survived', value: fmtTime(Math.floor(model.timeSec)) },
          { label: 'Level', value: String(model.level) },
          { label: 'Defeated', value: String(model.kills) },
        ]),
        ...model.unlocked.map((name) => h('p', { textContent: `New general unlocked: ${name}` })),
        h(
          'div',
          { className: 'tks-actions' },
          h('button', { className: 'primary', textContent: 'Fight Again', onclick: actions.onRetry }),
          h('button', { className: 'plain', textContent: 'Main Menu', onclick: actions.onMenu }),
        ),
      ),
    );
  }

  private statBlock(stats: { label: string; value: string }[]): HTMLElement {
    return h(
      'div',
      { className: 'tks-stats' },
      ...stats.map((s) => h('div', {}, h('b', { textContent: s.value }), h('small', { textContent: s.label }))),
    );
  }

  // ------------------------------------------------------------- HUD

  showHud(
    onPause: () => void,
    touch: boolean,
    portrait: Avatar,
    abilities: {
      name: string;
      ultimate?: UltimateDef;
      item?: ContentDB['emergencyItem'];
      icons: { ultimate?: string; item?: string; pause?: string; kills?: string; xp?: string };
      onUltimate: () => void;
    },
  ): void {
    this.hideHud();
    const xp = h('div', { className: 'tks-xp', ariaLabel: 'Experience', role: 'progressbar' }, h('i'), statusIcon(abilities.icons.xp));
    const lv = h('div', { className: 'tks-lv' });
    const hp = h('i');
    const hpGhost = h('b');
    const hpText = h('span');
    const face = h('div', { className: 'tks-face' }, avatar(portrait));
    const skills = h('div', { className: 'tks-skills' });
    const timer = h('div', { className: 'tks-timer' });
    const kills = h('span');
    const pauseBtn = h(
      'button',
      { className: 'tks-pause-btn', ariaLabel: 'Pause', onclick: onPause },
      statusIcon(abilities.icons.pause) ?? 'II',
    );
    const ultimateLabel = h('span');
    const ultimate =
      abilities.ultimate &&
      h(
        'button',
        { className: 'tks-ultimate', title: abilities.ultimate.description, onclick: abilities.onUltimate },
        statusIcon(abilities.icons.ultimate),
        ultimateLabel,
      );
    if (ultimate) {
      ultimate.dataset.testid = 'ultimate';
      ultimate.dataset.ready = touch ? 'Ready' : 'Space';
    }
    const itemLabel = h('span');
    const item =
      abilities.item &&
      h(
        'span',
        { className: 'tks-emergency-item', title: `Auto-triggers when ${abilities.item.nearbyEnemies} enemies are nearby.` },
        statusIcon(abilities.icons.item),
        itemLabel,
      );
    const el = h(
      'div',
      { className: 'tks-hud' },
      h(
        'div',
        { className: 'tks-hud-left' },
        h('div', { className: 'tks-face-wrap' }, face, lv),
        h('div', { className: 'tks-vitals' }, h('strong', {}, abilities.name), h('div', { className: 'tks-hp' }, hpGhost, hp, hpText), xp),
        skills,
      ),
      timer,
      h(
        'div',
        { className: 'tks-hud-right' },
        h('div', { className: 'tks-kills', title: 'Defeated enemies' }, statusIcon(abilities.icons.kills), kills),
        pauseBtn,
      ),
      h('div', { className: 'tks-abilities' }, item ?? null, ultimate ?? null),
    );
    this.layer.prepend(el);
    this.hud = {
      el,
      xp,
      lv,
      hp,
      hpGhost,
      hpText,
      face,
      skills,
      timer,
      kills,
      ultimate,
      ultimateLabel,
      itemLabel,
      ultimateName: abilities.ultimate?.name,
      itemName: abilities.item?.name,
      last: '',
      lastHp: Infinity,
    };
    this.renderSkills();
    this.touchZone.style.display = touch ? 'block' : 'none';
  }

  /** Owned weapons and passives; call when they change (start of run, after each upgrade). */
  setLoadout(items: LoadoutItem[]): void {
    this.loadout = items;
    this.renderSkills();
  }

  private renderSkills(): void {
    this.hud?.skills.replaceChildren(...this.loadout.map((i) => slot(i)));
  }

  /** Called every frame; only touches the DOM when something visible changed. */
  updateHud(s: HudState): void {
    const hud = this.hud;
    if (!hud) return;
    const hp = Math.ceil(s.hp);
    const ultimateSec = Math.ceil(s.ultimateCooldown);
    const itemSec = Math.ceil(s.itemCooldown);
    const key = `${ultimateSec}|${itemSec}|${hp}|${s.maxHp}|${s.xp}|${s.xpNext}|${s.level}|${Math.ceil(s.timeLeft)}|${s.kills}|${s.bossActive}`;
    if (key === hud.last) return;
    hud.last = key;
    if (hud.ultimate) {
      hud.ultimate.disabled = ultimateSec > 0;
      hud.ultimateLabel.textContent = `${hud.ultimateName} · ${ultimateSec > 0 ? `${ultimateSec}s` : hud.ultimate.dataset.ready}`;
    }
    if (hud.itemName) hud.itemLabel.textContent = `${hud.itemName} · ${itemSec > 0 ? `${itemSec}s` : 'Auto ready'}`;
    const hpPct = `${Math.max(0, (s.hp / s.maxHp) * 100)}%`;
    hud.xp.style.setProperty('--progress', `${Math.min(100, (s.xp / s.xpNext) * 100)}%`);
    hud.xp.setAttribute('aria-valuenow', String(s.xp));
    hud.xp.setAttribute('aria-valuemax', String(s.xpNext));
    hud.hp.style.width = hpPct;
    hud.hpGhost.style.width = hpPct; // transitions later than the bar, leaving a white trail
    hud.hpText.textContent = `${Math.max(0, hp)}/${Math.round(s.maxHp)}`;
    if (hp < hud.lastHp) {
      hud.face.classList.remove('hurt');
      void hud.face.offsetWidth; // restart the flash animation
      hud.face.classList.add('hurt');
    }
    hud.lastHp = hp;
    hud.lv.textContent = `Lv ${s.level}`;
    hud.timer.textContent = s.bossActive ? 'BOSS' : fmtTime(Math.ceil(s.timeLeft));
    hud.timer.classList.toggle('urgent', s.bossActive || s.timeLeft <= 60);
    hud.kills.textContent = String(s.kills);
  }

  hideHud(): void {
    this.hud?.el.remove();
    this.hud = undefined;
    this.touchZone.style.display = 'none';
  }

  // ------------------------------------------------------------- debug

  setDebug(text: string | null): void {
    if (text === null) {
      this.debugEl?.remove();
      this.debugEl = undefined;
      return;
    }
    if (!this.debugEl) this.root.appendChild((this.debugEl = h('div', { className: 'tks-debug' })));
    this.debugEl.textContent = text;
  }
}

/** A 0–100 % slider in the pause menu. `onChange` fires live while dragging, `onCommit` on release (to persist once). */
export interface VolumeControl {
  /** Test id prefix: `<id>-volume`. */
  id: string;
  icon?: string;
  label: string;
  volume: number;
  onChange: (volume: number) => void;
  onCommit: () => void;
}

function volumeSlider(control: VolumeControl): HTMLElement {
  const value = h('output', { textContent: `${Math.round(control.volume * 100)}%` });
  const input = h('input', {
    type: 'range',
    min: '0',
    max: '100',
    step: '5',
    value: String(Math.round(control.volume * 100)),
    oninput: () => {
      value.textContent = `${input.value}%`;
      control.onChange(Number(input.value) / 100);
    },
    onchange: () => control.onCommit(),
  });
  input.setAttribute('aria-label', `${control.label} volume`);
  input.dataset.testid = `${control.id}-volume`;
  return h('label', { className: 'tks-volume' }, h('span', {}, statusIcon(control.icon), control.label), input, value);
}
