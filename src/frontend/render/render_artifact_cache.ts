import { ByteLruCache, DEFAULT_RENDER_BUDGETS } from './render_budget';
import { RENDER_COMPILER_VERSION } from './render_artifact';
import type { ChunkMeshWorkerChunk } from './chunk_mesh_worker_models';

const memory = new ByteLruCache<ArrayBuffer>(DEFAULT_RENDER_BUDGETS.artifactBytes);
const DISK_LIMIT = 256 * 1024 * 1024;
let database: Promise<IDBDatabase | null> | undefined;
const stats = { hits: 0, misses: 0, diskHits: 0, writes: 0 };

function db(): Promise<IDBDatabase | null> {
  if (database) return database;
  return database = new Promise(resolve => {
    if (typeof indexedDB === 'undefined') { resolve(null); return; }
    const request = indexedDB.open('vectoplan-render-artifacts', 2);
    request.onupgradeneeded = () => {
      const store = request.result.objectStoreNames.contains('artifacts')
        ? request.transaction!.objectStore('artifacts') : request.result.createObjectStore('artifacts', { keyPath: 'key' });
      if (!store.indexNames.contains('budget')) store.createIndex('budget', ['touched', 'bytes']);
    };
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
    request.onsuccess = () => { request.result.onversionchange = () => request.result.close(); resolve(request.result); };
  });
}

/** Content identity includes project, geometry, palette, seams and compiler version.
 * Load timestamps and transport revisions cannot defeat reuse after reloading. */
export async function renderContentKey(chunk: ChunkMeshWorkerChunk): Promise<string> {
  const input = chunk.compilation!;
  const { loadedAt: _loadedAt, raw, ...snapshot } = input.snapshot;
  const bytes = new TextEncoder().encode(JSON.stringify({ version: RENDER_COMPILER_VERSION, snapshot,
    metadata: raw.metadata, refs: input.refs, roofs: input.roofs, cells: Array.from(chunk.cells),
    boundaries: Object.fromEntries(Object.entries(chunk.boundaries).map(([key, value]) => [key, Array.from(value)])) }));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function readRenderArtifact(key: string): Promise<ArrayBuffer | undefined> {
  const value = memory.get(key);
  if (value) { stats.hits++; return value.slice(0); }
  try {
    const database = await db();
    if (database) {
      const value = await new Promise<ArrayBuffer | undefined>(resolve => {
        const transaction = database.transaction('artifacts', 'readonly'), request = transaction.objectStore('artifacts').get(key);
        request.onsuccess = () => resolve(request.result?.data); request.onerror = () => resolve(undefined);
      });
      if (value) { stats.hits++; stats.diskHits++; memory.set(key, value.slice(0), value.byteLength); return value; }
    }
  } catch { /* Storage pressure/private browsing never prevents rendering. */ }
  stats.misses++; return undefined;
}

export async function writeRenderArtifact(key: string, data: ArrayBuffer): Promise<void> {
  if (data.byteLength > DEFAULT_RENDER_BUDGETS.artifactBytes) return;
  memory.set(key, data.slice(0), data.byteLength);
  try {
    const database = await db(); if (!database) return;
    await new Promise<void>(resolve => {
      const tx = database.transaction('artifacts', 'readwrite'), store = tx.objectStore('artifacts');
      store.put({ key, data, bytes: data.byteLength, touched: Date.now() });
      // Newest first. Delete older records after the byte cap is reached.
      // Key-only cursor: never deserialize every cached geometry buffer merely
      // to account for its size. A value cursor made each write copy the cache.
      const cursor = store.index('budget').openKeyCursor(null, 'prev'); let bytes = 0;
      cursor.onsuccess = () => {
        const entry = cursor.result; if (!entry) return;
        bytes += Number((entry.key as number[])[1]);
        if (bytes > DISK_LIMIT) store.delete(entry.primaryKey);
        entry.continue();
      };
      tx.oncomplete = () => { stats.writes++; resolve(); };
      tx.onerror = tx.onabort = () => resolve();
    });
  } catch { /* Cache is disposable derived data. */ }
}

export function renderArtifactCacheSnapshot() { return { ...stats, memoryBytes: memory.bytes, entries: memory.size }; }
