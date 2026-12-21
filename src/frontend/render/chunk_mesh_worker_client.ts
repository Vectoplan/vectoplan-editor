import type {
  ChunkMeshWorkerChunk,
  ChunkMeshWorkerRequest,
  ChunkMeshWorkerResponse,
  ChunkMeshWorkerResult,
} from "./chunk_mesh_worker_models";

export interface ChunkMeshWorkerClient {
  readonly build: (chunk: ChunkMeshWorkerChunk) => Promise<ChunkMeshWorkerResult>;
  readonly destroy: () => void;
}

interface PendingBuild {
  readonly resolve: (result: ChunkMeshWorkerResult) => void;
  readonly reject: (error: Error) => void;
  readonly postedAtMs: number;
  readonly postedAtEpochMs: number;
  readonly timeout: ReturnType<typeof setTimeout>;
}

export function createChunkMeshWorkerClient(): ChunkMeshWorkerClient {
  let worker: Worker | null = null;
  const pending = new Map<number, PendingBuild>();
  let nextId = 1;
  let destroyed = false;

  function fail(error: Error): void {
    worker?.terminate(); worker = null;
    for (const build of pending.values()) { clearTimeout(build.timeout); build.reject(error); }
    pending.clear();
  }
  function ensureWorker(): Worker {
    if (worker) return worker;
    worker = new Worker(new URL("./chunk_mesh_worker.ts", import.meta.url), {
      type: "module", name: "vectoplan-chunk-mesher",
    });
    worker.onmessage = (event: MessageEvent<ChunkMeshWorkerResponse>) => {
    const response = event.data;
    const build = pending.get(response.id);
    if (!build) return;
    pending.delete(response.id);
    clearTimeout(build.timeout);
    if (response.ok && response.result) {
      const result = response.result, receivedAtMs = performance.now();
      build.resolve({ ...result, roundTripMs: Math.max(0, receivedAtMs - build.postedAtMs),
        workerQueueMs: Number.isFinite(result.workerStartedAtEpochMs)
          ? Math.max(0, result.workerStartedAtEpochMs! - build.postedAtEpochMs) : undefined,
        mainDeliveryDelayMs: Number.isFinite(result.workerFinishedAtEpochMs)
          ? Math.max(0, performance.timeOrigin + receivedAtMs - result.workerFinishedAtEpochMs!) : undefined,
      });
    }
    else build.reject(new Error(response.error ?? "Chunk mesh worker failed."));
  };
    worker.onerror = event => fail(new Error(event.message || "Chunk mesh worker crashed."));
    worker.onmessageerror = () => fail(new Error('Chunk mesh worker returned an invalid message.'));
    return worker;
  }

  return {
    build(chunk): Promise<ChunkMeshWorkerResult> {
      if (destroyed) return Promise.reject(new Error("Chunk mesh worker is destroyed."));
      if (pending.size >= 4) return Promise.reject(new Error('Chunk mesh worker queue is full.'));
      const activeWorker = ensureWorker();
      const id = nextId;
      nextId += 1;
      return new Promise((resolve, reject) => {
        const request: ChunkMeshWorkerRequest = { id, chunk };
        const transfers: Transferable[] = [chunk.cells.buffer];
        for (const mask of Object.values(chunk.boundaries)) transfers.push(mask.buffer);
        const postedAtMs = performance.now();
        const timeout = setTimeout(() => fail(new Error('Chunk mesh worker exceeded its 20 second deadline.')), 20_000);
        pending.set(id, { resolve, reject, postedAtMs, postedAtEpochMs: performance.timeOrigin + postedAtMs, timeout });
        try { activeWorker.postMessage(request, transfers); }
        catch (error) { clearTimeout(timeout); pending.delete(id); reject(error); }
      });
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      fail(new Error("Chunk mesh worker was destroyed."));
    },
  };
}
