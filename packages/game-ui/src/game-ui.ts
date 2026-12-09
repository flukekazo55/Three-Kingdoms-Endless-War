import type { UpgradeChoice } from '@tks/game-core';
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
}

export interface MenuCharacter {
  id: string;
  name: string;
  title: string;
  description: string;
  selectable: boolean;
  /** Image URL shown on the card. */
  portrait?: string;
  /** Why it can't be picked, e.g. "Defeat Zhang Jiao". */
  note?: string;
}

export interface MenuModel {
  stageName: string;
  characters: MenuCharacter[];
  stats: string;
}

export interface EndModel {
  victory: boolean;
  timeSec: number;
  kills: number;
  level: number;
  unlocked: string[];
}

const fmtTime = (sec: number) => {
  const s = Math.ceil(sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * All DOM UI for the game. Phaser draws the world; this draws menus and HUD on top.
 * DOM is accessible, crisp at any DPI and easy to style; it is also reusable in a native shell.
 */
export class GameUI {
  readonly root: HTMLDivElement;
  /** Fullscreen layer under the HUD that receives joystick touches. */
  readonly touchZone: HTMLDivElement;
  private readonly layer: HTMLDivElement;
  private hud?: { el: HTMLElement; xp: HTMLElement; hp: HTMLElement; timer: HTMLElement; info: HTMLElement; last: string };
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

  private overlay(panel: HTMLElement, keys?: Record<string, () => void>): void {
    this.closeOverlay();
    const el = h('div', { className: 'tks-overlay', role: 'dialog' }, panel);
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
    panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }

  closeOverlay(): void {
    this.layer.querySelector('[data-overlay]')?.remove();
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    this.keyHandler = undefined;
  }

  showMenu(model: MenuModel, onStart: (characterId: string) => void): void {
    this.hideHud();
    let selected = model.characters.find((c) => c.selectable)?.id;
    const start = h('button', { textContent: 'Enter Battle', onclick: () => selected && onStart(selected) });
    start.dataset.testid = 'start';
    const cards = model.characters.map((c) => {
      const card = h(
        'button',
        { className: 'tks-card', disabled: !c.selectable },
        c.portrait ? h('img', { className: 'tks-portrait', src: c.portrait, alt: '' }) : null,
        h('strong', { textContent: c.name }),
        h('small', { textContent: c.title }),
        h('small', { className: 'tks-desc', textContent: c.description }),
        c.note ? h('em', { textContent: c.note }) : null,
      );
      card.dataset.testid = `char-${c.id}`;
      card.onclick = () => {
        selected = c.id;
        for (const other of cards) other.classList.toggle('selected', other === card);
      };
      if (c.id === selected) card.classList.add('selected');
      return card;
    });
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h1', { textContent: 'Three Kingdoms Survivors' }),
        h('p', { textContent: `Battlefield: ${model.stageName}` }),
        h('div', { className: 'tks-cards' }, ...cards),
        h('p', { textContent: model.stats }),
        h('div', { className: 'tks-actions' }, start),
      ),
      { Enter: () => start.click() },
    );
  }

  showLevelUp(level: number, choices: UpgradeChoice[], onPick: (index: number) => void): void {
    const keys: Record<string, () => void> = {};
    const buttons = choices.map((c, i) => {
      const b = h(
        'button',
        { className: 'tks-card', onclick: () => onPick(i) },
        h('strong', { textContent: `${i + 1}. ${c.title}` }),
        h('small', { textContent: c.description }),
      );
      b.dataset.testid = `choice-${i}`;
      keys[String(i + 1)] = () => onPick(i);
      return b;
    });
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h2', { textContent: `Level ${level}! Choose an upgrade` }),
        h('div', { className: 'tks-cards' }, ...buttons),
      ),
      keys,
    );
  }

  showPause(actions: { onResume: () => void; onRestart: () => void; onMenu: () => void }): void {
    const resume = h('button', { textContent: 'Resume', onclick: actions.onResume });
    const restart = h('button', { textContent: 'Restart', onclick: actions.onRestart });
    restart.dataset.testid = 'restart';
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h2', { textContent: 'Paused' }),
        h('div', { className: 'tks-actions' }, resume, restart, h('button', { textContent: 'Main Menu', onclick: actions.onMenu })),
      ),
      { Escape: actions.onResume, p: actions.onResume },
    );
    this.layer.querySelector('[data-overlay]')?.setAttribute('data-testid', 'pause-menu');
  }

  showEnd(model: EndModel, actions: { onRetry: () => void; onMenu: () => void }): void {
    this.hideHud();
    this.overlay(
      h(
        'div',
        { className: 'tks-panel' },
        h('h1', { textContent: model.victory ? 'Victory!' : 'Defeated' }),
        h('p', { textContent: `Survived ${fmtTime(model.timeSec)} · Level ${model.level} · ${model.kills} defeated` }),
        ...model.unlocked.map((name) => h('p', { textContent: `New general unlocked: ${name}` })),
        h(
          'div',
          { className: 'tks-actions' },
          h('button', { textContent: 'Fight Again', onclick: actions.onRetry }),
          h('button', { textContent: 'Main Menu', onclick: actions.onMenu }),
        ),
      ),
      { Enter: actions.onRetry },
    );
  }

  // ------------------------------------------------------------- HUD

  showHud(onPause: () => void, touch: boolean): void {
    this.hideHud();
    const xp = h('i');
    const hp = h('i');
    const timer = h('div', { className: 'tks-timer' });
    const info = h('div');
    const pauseBtn = h('button', { className: 'tks-pause-btn', textContent: 'II', ariaLabel: 'Pause', onclick: onPause });
    const el = h(
      'div',
      { className: 'tks-hud' },
      h('div', { className: 'tks-xp' }, xp),
      h('div', { className: 'tks-hud-row' }, h('div', {}, info, h('div', { className: 'tks-hp' }, hp)), timer),
      pauseBtn,
    );
    this.layer.prepend(el);
    this.hud = { el, xp, hp, timer, info, last: '' };
    this.touchZone.style.display = touch ? 'block' : 'none';
  }

  /** Called every frame; only touches the DOM when something visible changed. */
  updateHud(s: HudState): void {
    const hud = this.hud;
    if (!hud) return;
    const key = `${Math.ceil(s.hp)}|${s.maxHp}|${s.xp}|${s.xpNext}|${s.level}|${Math.ceil(s.timeLeft)}|${s.kills}|${s.bossActive}`;
    if (key === hud.last) return;
    hud.last = key;
    hud.xp.style.width = `${Math.min(100, (s.xp / s.xpNext) * 100)}%`;
    hud.hp.style.width = `${Math.max(0, (s.hp / s.maxHp) * 100)}%`;
    hud.timer.textContent = s.bossActive ? 'BOSS' : fmtTime(s.timeLeft);
    hud.info.textContent = `Lv ${s.level} · ${s.kills} defeated`;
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
