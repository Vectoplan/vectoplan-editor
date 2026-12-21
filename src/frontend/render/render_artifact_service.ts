import type { ChunkMeshWorkerChunk } from './chunk_mesh_worker_models';
import { writeRenderArtifact } from './render_artifact_cache';

let backoffUntil = 0;
let inFlight = false;
/** All requests keep the editor's signed same-origin project context. A busy
 * backend yields to local compilation; it cannot stall the camera/commands. */
export async function loadOrCompileRemoteArtifact(key: string, chunk: ChunkMeshWorkerChunk): Promise<ArrayBuffer | undefined> {
  if (inFlight) return;
  inFlight = true;
  let localStarted = false;
  const remote = fetchArtifact(key, chunk).then(data => {
    if (data && localStarted) void writeRenderArtifact(key, data);
    return data;
  }).finally(() => { inFlight = false; });
  // Cold server preparation continues for subsequent visits, but never makes
  // every visible chunk wait for a network round trip before local cooking.
  let timer: number | ReturnType<typeof setTimeout> | undefined;
  try { return await Promise.race([remote, new Promise<undefined>(resolve => {
    timer = setTimeout(() => { localStarted = true; resolve(undefined); }, 50);
  })]); }
  finally { clearTimeout(timer!); }
}

async function fetchArtifact(key: string, chunk: ChunkMeshWorkerChunk): Promise<ArrayBuffer | undefined> {
  const snapshot = chunk.compilation!.snapshot;
  if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol) || Date.now() < backoffUntil
    || chunk.compilation!.preferLocal) return;
  const url = `/editor/api/render/projects/${encodeURIComponent(snapshot.projectId)}/worlds/${encodeURIComponent(snapshot.worldId)}/artifacts/${key}`;
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 3000);
  try {
    let response = await fetch(url, { credentials: 'same-origin', signal: controller.signal });
    if (response.status === 404) {
      const body = JSON.stringify({ chunk: { ...chunk, cells: Array.from(chunk.cells),
        boundaries: Object.fromEntries(Object.entries(chunk.boundaries).map(([key, mask]) => [key, Array.from(mask)])) } });
      if (body.length > 4 * 1024 * 1024) return;
      response = await fetch(url, { method: 'POST', credentials: 'same-origin', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' }, body });
    }
    if (response.ok && response.headers.get('Content-Type')?.includes('application/vnd.vectoplan.render-artifact'))
      return await response.arrayBuffer();
    backoffUntil = Date.now() + 30_000;
  } catch { backoffUntil = Date.now() + 30_000; }
  finally { clearTimeout(timer); }
  return undefined;
}
