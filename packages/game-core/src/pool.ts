export interface Pooled {
  /** Stable index in the pool; renderers key sprites by it. */
  readonly slot: number;
  alive: boolean;
}

/**
 * Fixed-capacity object pool. All objects are allocated up front; `list` holds the live
 * ones densely so iteration is cache-friendly and allocation-free.
 * Mark dead objects with `alive = false` during a tick and call `compact()` once at the end,
 * so indices stay valid while systems run.
 */
export class Pool<T extends Pooled> {
  readonly list: T[] = [];
  private readonly free: T[];

  constructor(
    readonly capacity: number,
    create: (slot: number) => T,
  ) {
    this.free = Array.from({ length: capacity }, (_, i) => create(capacity - 1 - i));
  }

  get size(): number {
    return this.list.length;
  }

  /** Returns a recycled object, or undefined when the pool is exhausted. */
  acquire(): T | undefined {
    const item = this.free.pop();
    if (!item) return undefined;
    item.alive = true;
    this.list.push(item);
    return item;
  }

  compact(): void {
    const list = this.list;
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i]!;
      if (item.alive) continue;
      list[i] = list[list.length - 1]!;
      list.pop();
      this.free.push(item);
    }
  }

  clear(): void {
    for (const item of this.list) item.alive = false;
    this.compact();
  }
}
