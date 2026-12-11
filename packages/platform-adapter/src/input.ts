import { clampUnit, type Vec2 } from '@tks/shared';

/** Any device that produces a movement vector. Read once per frame. */
export interface InputSource {
  /** Adds this source's movement (each axis -1..1) into `out`. */
  accumulate(out: Vec2): void;
  reset(): void;
  dispose(): void;
}

const KEY_DIRS: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export class KeyboardInput implements InputSource {
  private readonly down = new Set<string>();
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code in KEY_DIRS) {
      this.down.add(e.code);
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => this.down.delete(e.code);
  reset = () => this.down.clear();

  constructor(private readonly target: Window = window) {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.reset);
  }

  accumulate(out: Vec2): void {
    for (const code of this.down) {
      const d = KEY_DIRS[code]!;
      out.x += d[0];
      out.y += d[1];
    }
  }

  dispose(): void {
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.reset);
  }
}

/**
 * Floating virtual joystick: touching anywhere inside `zone` places the stick under the finger.
 * Pure DOM + Pointer Events, so it works the same in mobile browsers and a Capacitor WebView.
 */
export class VirtualJoystick implements InputSource {
  private readonly base: HTMLDivElement;
  private readonly knob: HTMLDivElement;
  private pointerId: number | null = null;
  private ox = 0;
  private oy = 0;
  private vx = 0;
  private vy = 0;

  constructor(
    private readonly zone: HTMLElement,
    private readonly radius = 56,
  ) {
    this.base = document.createElement('div');
    this.base.className = 'tks-joystick';
    this.knob = document.createElement('div');
    this.knob.className = 'tks-joystick-knob';
    this.base.appendChild(this.knob);
    zone.appendChild(this.base);
    zone.addEventListener('pointerdown', this.onDown);
    zone.addEventListener('lostpointercapture', this.onUp);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
  }

  private onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || this.pointerId !== null) return;
    if (e.target !== this.zone) return; // ignore taps on buttons inside the zone
    this.zone.setPointerCapture(e.pointerId);
    this.pointerId = e.pointerId;
    this.ox = e.clientX;
    this.oy = e.clientY;
    this.base.style.transform = `translate(${this.ox - this.radius}px, ${this.oy - this.radius}px)`;
    this.base.classList.add('active');
    this.setKnob(0, 0);
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    const v = clampUnit({ x: 0, y: 0 }, (e.clientX - this.ox) / this.radius, (e.clientY - this.oy) / this.radius);
    this.vx = v.x;
    this.vy = v.y;
    this.setKnob(v.x * this.radius, v.y * this.radius);
  };

  private onUp = (e: PointerEvent) => {
    if (e.pointerId === this.pointerId) this.reset();
  };

  reset(): void {
    const pointerId = this.pointerId;
    this.pointerId = null;
    this.vx = this.vy = 0;
    this.base.classList.remove('active');
    if (pointerId !== null && this.zone.hasPointerCapture(pointerId)) this.zone.releasePointerCapture(pointerId);
  }

  private setKnob(x: number, y: number) {
    this.knob.style.transform = `translate(${x}px, ${y}px)`;
  }

  accumulate(out: Vec2): void {
    out.x += this.vx;
    out.y += this.vy;
  }

  dispose(): void {
    this.reset();
    this.zone.removeEventListener('pointerdown', this.onDown);
    this.zone.removeEventListener('lostpointercapture', this.onUp);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    this.base.remove();
  }
}

/** Sums all sources and clamps to unit length so diagonals aren't faster. */
export class CombinedInput {
  constructor(readonly sources: InputSource[]) {}

  read(out: Vec2): Vec2 {
    out.x = 0;
    out.y = 0;
    for (const s of this.sources) s.accumulate(out);
    return clampUnit(out, out.x, out.y);
  }

  reset(): void {
    for (const s of this.sources) s.reset();
  }

  dispose(): void {
    for (const s of this.sources) s.dispose();
  }
}
