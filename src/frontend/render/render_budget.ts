export interface RenderBudgets {
  targetFrameMs: number;
  mainSliceMs: number;
  installBytesPerFrame: number;
  presentationBytesPerFrame: number;
  presentationTransitionsPerFrame: number;
  geometryBytes: number;
  artifactBytes: number;
  aggregateBytes: number;
  aggregateJobBytes: number;
  aggregateMembers: number;
  planningModelBytes: number;
  maxPendingBuilds: number;
  maxDownloads: number;
  screenErrorPixels: number;
  protectedRadius: number;
}

/** Shared limits: quality is allowed to yield; commands and exact model data are not. */
export const DEFAULT_RENDER_BUDGETS: Readonly<RenderBudgets> = Object.freeze({
  targetFrameMs: 1000 / 60, mainSliceMs: 2, installBytesPerFrame: 1024 * 1024,
  presentationBytesPerFrame: 4 * 1024 * 1024, presentationTransitionsPerFrame: 8,
  geometryBytes: 256 * 1024 * 1024, artifactBytes: 96 * 1024 * 1024,
  aggregateBytes: 32 * 1024 * 1024, aggregateJobBytes: 4 * 1024 * 1024, aggregateMembers: 16,
  planningModelBytes: 64 * 1024 * 1024,
  maxPendingBuilds: 256, maxDownloads: 2, screenErrorPixels: 2, protectedRadius: 48,
});

export interface RenderBudgetClock {
  now(): number;
  wait(milliseconds: number): Promise<void>;
}

const browserClock: RenderBudgetClock = {
  now: () => performance.now(),
  wait: milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds)),
};

function requireBytes(bytes: number): void {
  if (!Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError('Render bytes must be a non-negative safe integer.');
}

export function createRenderBudgetController(settings: Readonly<RenderBudgets> = DEFAULT_RENDER_BUDGETS,
  clock: RenderBudgetClock = browserClock) {
  const budgets = Object.freeze({ ...settings });
  for (const name of Object.keys(DEFAULT_RENDER_BUDGETS) as (keyof RenderBudgets)[]) {
    if (!Number.isFinite(budgets[name]) || budgets[name] <= 0) throw new RangeError(`Invalid render budget: ${name}`);
    if (!['targetFrameMs', 'mainSliceMs', 'screenErrorPixels', 'protectedRadius'].includes(name)
      && !Number.isSafeInteger(budgets[name])) throw new RangeError(`Render budget must be an integer: ${name}`);
  }
  let sliceStart = clock.now(), frameStart = -Infinity, installedBytes = 0;
  let installTail = Promise.resolve(), pendingInstalls = 0;
  let qualityPressure = 1, fastWindows = 0;
  const qualitySamples: number[] = [];
  let yieldCount = 0, oversizedInstalls = 0;
  let presentationFrame = -Infinity, presentationBytes = 0, presentationTransitions = 0;
  let deferredPresentations = 0, oversizedPresentations = 0, urgentPresentations = 0;
  return {
    budgets,
    admitPresentation(frame: number, bytes: number, urgent = false): boolean {
      requireBytes(bytes);
      if (!Number.isFinite(frame)) throw new RangeError('Presentation frame must be finite.');
      if (frame !== presentationFrame) { presentationFrame = frame; presentationBytes = 0; presentationTransitions = 0; }
      if (!urgent && presentationTransitions > 0 && (presentationTransitions >= budgets.presentationTransitionsPerFrame
        || presentationBytes + bytes > budgets.presentationBytesPerFrame)) { deferredPresentations++; return false; }
      if (bytes > budgets.presentationBytesPerFrame) oversizedPresentations++;
      if (urgent) urgentPresentations++;
      presentationTransitions++; presentationBytes += bytes; return true;
    },
    async checkpoint(force = false) {
      if (!force && clock.now() - sliceStart < budgets.mainSliceMs) return;
      yieldCount++; await clock.wait(0); sliceStart = clock.now();
    },
    async admitInstall(bytes: number) {
      requireBytes(bytes);
      if (pendingInstalls >= budgets.maxPendingBuilds) throw new Error('Render installation queue is full.');
      pendingInstalls++;
      // Reserve in FIFO order. Concurrent chunk/aggregate completions must not
      // all wake in one window and independently reset the same byte counter.
      const admission = installTail.then(async () => {
        for (;;) {
          const now = clock.now();
          if (now - frameStart >= budgets.targetFrameMs) { frameStart = now; installedBytes = 0; }
          if (!installedBytes || installedBytes + bytes <= budgets.installBytesPerFrame) break;
          await clock.wait(Math.max(1, budgets.targetFrameMs - (now - frameStart)));
        }
        if (bytes > budgets.installBytesPerFrame) oversizedInstalls++;
        installedBytes += bytes;
      });
      installTail = admission.catch(() => {});
      try { await admission; } finally { pendingInstalls--; }
    },
    observeFrame(frameMs: number, _streaming = false) {
      // Streaming can last minutes: it must not disable feedback for that whole
      // time. A median window rejects isolated load/GC spikes; four fast windows
      // restore detail slowly once sustained pressure has passed.
      if (!Number.isFinite(frameMs) || frameMs <= 0) return;
      qualitySamples.push(Math.min(frameMs, 250));
      if (qualitySamples.length < 60) return;
      qualitySamples.sort((a, b) => a - b);
      const median = (qualitySamples[29] + qualitySamples[30]) / 2;
      qualitySamples.length = 0;
      if (median > budgets.targetFrameMs * 1.3) { qualityPressure = Math.min(8, qualityPressure * 1.25); fastWindows = 0; }
      else if (median < budgets.targetFrameMs * 1.08) {
        if (++fastWindows >= 4) { qualityPressure = Math.max(1, qualityPressure / 1.15); fastWindows = 0; }
      } else fastWindows = 0;
    },
    screenError() { return budgets.screenErrorPixels * qualityPressure; },
    snapshot() { return { ...budgets, qualityPressure, yieldCount, oversizedInstalls,
      presentationBytes, presentationTransitions, deferredPresentations, oversizedPresentations, urgentPresentations,
      pendingInstalls, installedBytes }; },
  };
}
export type RenderBudgetController = ReturnType<typeof createRenderBudgetController>;

export class ByteLruCache<T> {
  private entries = new Map<string, { value: T; bytes: number }>();
  private usedBytes = 0;
  get bytes(): number { return this.usedBytes; }
  constructor(readonly maxBytes: number, private release: (value: T) => void = () => {}) { requireBytes(maxBytes); }
  get(key: string): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.entries.delete(key); this.entries.set(key, entry); return entry.value;
  }
  set(key: string, value: T, bytes: number): boolean {
    if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > this.maxBytes) return false;
    this.delete(key);
    this.entries.set(key, { value, bytes }); this.usedBytes += bytes;
    while (this.bytes > this.maxBytes) this.delete(this.entries.keys().next().value!);
    return true;
  }
  delete(key: string): void {
    const entry = this.entries.get(key); if (!entry) return;
    this.entries.delete(key); this.usedBytes -= entry.bytes; this.release(entry.value);
  }
  clear(): void { for (const key of this.entries.keys()) this.delete(key); }
  get size(): number { return this.entries.size; }
}
