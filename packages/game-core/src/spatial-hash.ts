/**
 * Spatial hash for an unbounded world, rebuilt every tick with a counting sort into flat typed
 * arrays (no per-tick allocation). Stores item indices; positions are read through accessors.
 */
export class SpatialHash {
  private readonly mask: number;
  private readonly cellStart: Int32Array;
  private readonly cellCount: Int32Array;
  private readonly itemCell: Int32Array;
  private readonly entries: Int32Array;
  private readonly seen: Int32Array;
  private stamp = 0;

  constructor(
    readonly cellSize: number,
    readonly maxItems: number,
    tableBits = 12,
  ) {
    const table = 1 << tableBits;
    this.mask = table - 1;
    this.cellStart = new Int32Array(table + 1);
    this.cellCount = new Int32Array(table);
    this.itemCell = new Int32Array(maxItems);
    this.entries = new Int32Array(maxItems);
    this.seen = new Int32Array(maxItems);
  }

  private bucket(cx: number, cy: number): number {
    return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & this.mask;
  }

  build(count: number, xs: (i: number) => number, ys: (i: number) => number): void {
    const n = Math.min(count, this.maxItems);
    const inv = 1 / this.cellSize;
    this.cellCount.fill(0);
    for (let i = 0; i < n; i++) {
      const b = this.bucket(Math.floor(xs(i) * inv), Math.floor(ys(i) * inv));
      this.itemCell[i] = b;
      this.cellCount[b]!++;
    }
    let acc = 0;
    for (let b = 0; b <= this.mask; b++) {
      this.cellStart[b] = acc;
      acc += this.cellCount[b]!;
    }
    this.cellStart[this.mask + 1] = acc;
    this.cellCount.fill(0);
    for (let i = 0; i < n; i++) {
      const b = this.itemCell[i]!;
      this.entries[this.cellStart[b]! + this.cellCount[b]!++] = i;
    }
  }

  /**
   * Writes candidate indices whose cell overlaps the circle into `out` (cleared first).
   * Candidates still need an exact distance check. Duplicates from hash collisions are removed.
   */
  query(x: number, y: number, r: number, out: number[]): number[] {
    out.length = 0;
    const inv = 1 / this.cellSize;
    const x0 = Math.floor((x - r) * inv);
    const x1 = Math.floor((x + r) * inv);
    const y0 = Math.floor((y - r) * inv);
    const y1 = Math.floor((y + r) * inv);
    if (this.stamp > 0x7ffffff0) {
      this.seen.fill(0);
      this.stamp = 0;
    }
    const stamp = ++this.stamp;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const b = this.bucket(cx, cy);
        const end = this.cellStart[b + 1]!;
        for (let k = this.cellStart[b]!; k < end; k++) {
          const i = this.entries[k]!;
          if (this.seen[i] === stamp) continue;
          this.seen[i] = stamp;
          out.push(i);
        }
      }
    }
    return out;
  }
}
