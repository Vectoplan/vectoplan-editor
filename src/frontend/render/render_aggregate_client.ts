import type { RenderMesh } from './render_artifact';

export function createRenderAggregateClient() {
  let worker: Worker | null = null, rejectPending: ((error: Error) => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  function stop(error: Error) {
    if (timer) clearTimeout(timer); timer = null;
    worker?.terminate(); worker = null; rejectPending?.(error); rejectPending = null;
  }
  return {
    build(key: string, meshes: RenderMesh[]): Promise<ArrayBuffer | null> {
      if (rejectPending) return Promise.reject(new Error('Aggregate worker is busy.'));
      return new Promise((resolve, reject) => {
        rejectPending = reject;
        worker ??= new Worker(new URL('./render_aggregate_worker.ts', import.meta.url),
          { type: 'module', name: 'vectoplan-far-aggregates' });
        worker.onmessage = event => {
          if (timer) clearTimeout(timer); timer = null; rejectPending = null;
          if (event.data.error) reject(new Error(event.data.error)); else resolve(event.data.buffer);
        };
        worker.onerror = () => stop(new Error('Aggregate worker failed.'));
        worker.onmessageerror = () => stop(new Error('Invalid aggregate worker message.'));
        timer = setTimeout(() => stop(new Error('Aggregate worker deadline exceeded.')), 10000);
        // Bounded visual buffers only. Transferring the originals would detach
        // geometry still used by exact queries and the current presentation.
        try { worker.postMessage({ key, meshes }); } catch (error) { stop(error as Error); }
      });
    },
    destroy() { stop(new Error('Aggregate worker was destroyed.')); },
  };
}
