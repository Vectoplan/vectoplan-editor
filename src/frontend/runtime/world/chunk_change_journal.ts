/** Bounded key-only journal: independent consumers never retain old world snapshots. */
export class ChunkChangeJournal {
  private ring: Array<{ revision: number; key: string | null }>;
  private revision = 0;
  constructor(readonly capacity = 4096) { this.ring = new Array(capacity); }
  record(key: string | null): number {
    this.revision++;
    this.ring[this.revision % this.capacity] = { revision: this.revision, key };
    return this.revision;
  }
  since(cursor: number): { revision: number; keys: readonly string[]; reset: boolean } {
    if (cursor < 0 || cursor > this.revision || this.revision - cursor > this.capacity)
      return { revision: this.revision, keys: [], reset: true };
    const keys = new Set<string>();
    for (let revision = cursor + 1; revision <= this.revision; revision++) {
      const entry = this.ring[revision % this.capacity];
      if (!entry || entry.key === null) return { revision: this.revision, keys: [], reset: true };
      keys.add(entry.key);
    }
    return { revision: this.revision, keys: [...keys], reset: false };
  }
}
