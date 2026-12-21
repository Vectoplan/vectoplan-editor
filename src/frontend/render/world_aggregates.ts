import type * as THREE from 'three';
import type { ChunkMeshRecord } from '../scene/chunk_geometry';
import { ByteLruCache, type RenderBudgetController } from './render_budget';
import { renderArtifactForRecord, renderGeometryBytes, restoreRenderArtifact } from './render_artifact_scene';
import { decodeRenderArtifact, type RenderMesh } from './render_artifact';
import { createRenderAggregateClient } from './render_aggregate_client';

export type AggregateCandidate = { key: string; record: ChunkMeshRecord };
type Cluster = { signature: string; members: AggregateCandidate[]; meshes: RenderMesh[]; since: number };
type Compiled = { record: ChunkMeshRecord; signature: string };
export function releaseRenderRecord(record: ChunkMeshRecord): void {
  record.group.removeFromParent();
  for (const geometry of record.geometries) geometry.dispose();
  for (const material of record.materials) { material.userData.vectoplanDisposed = true; material.dispose(); }
  record.group.clear();
}

/** Stable 4×4×4 storage regions form a second spatial rendering level. At most
 * one bounded background job runs; near/edit geometry always remains available.
 * Changed membership immediately falls back to the ready per-chunk visuals. */
export function createWorldAggregates(budget: RenderBudgetController,
  client = createRenderAggregateClient()) {
  const ids = new WeakMap<ChunkMeshRecord, number>(), payloads = new WeakMap<ChunkMeshRecord, { meshes: RenderMesh[]; bytes: number }>();
  const cachedSignatures = new Set<string>(), capacityBlocked = new Set<string>();
  const cache = new ByteLruCache<Compiled>(budget.budgets.aggregateBytes, value => {
    cachedSignatures.delete(value.signature);
    // Evicting a displayed aggregate must restore its ready members in the
    // same task; waiting for the next frame would briefly remove the region.
    const cluster = [...clusters.values()].find(item => item.signature === value.signature);
    if (root && active.has(value.signature) && cluster) for (const member of cluster.members) root.add(member.record.group);
    active.delete(value.signature); releaseRenderRecord(value.record);
  });
  const unsupported = new Set<string>();
  let nextId = 1, generation = 0, pending = false, active = new Set<string>(), backoffUntil = 0;
  let clusters = new Map<string, Cluster>(), batches = 0, combinedTiles = 0, root: THREE.Group | null = null;
  let handoffPending = false;
  const payload = (record: ChunkMeshRecord) => {
    let cached = payloads.get(record); if (cached) return cached;
    const artifact = renderArtifactForRecord(record); if (!artifact) return null;
    const meshes = artifact.meshes.map(mesh => ({ ...mesh, userData: { renderOnly: true },
      geometry: { ...mesh.geometry, userData: {} } }));
    const bytes = meshes.reduce((sum, mesh) => sum + (mesh.instances?.byteLength ?? 0)
      + (mesh.geometry.index?.byteLength ?? 0) + Object.values(mesh.geometry.attributes).reduce((n, attr) => n + attr.array.byteLength, 0), 0);
    cached = { meshes, bytes }; payloads.set(record, cached); return cached;
  };
  function apply(now: number) {
    handoffPending = false;
    const next = new Set<string>(); batches = 0; combinedTiles = 0;
    for (const cluster of clusters.values()) {
      const value = cache.get(cluster.signature); if (!value || !root) continue;
      if (!active.has(cluster.signature) && !budget.admitPresentation(now, renderGeometryBytes(value.record))) {
        handoffPending = true; continue;
      }
      next.add(cluster.signature); root.add(value.record.group);
      for (const member of cluster.members) {
        member.record.group.removeFromParent();
        // Retain member buffers while this bounded aggregate is active. Its
        // immediate fallback must not upload an entire region again at once.
      }
      batches++; combinedTiles += cluster.members.length;
    }
    for (const key of active) if (!next.has(key)) cache.get(key)?.record.group.removeFromParent();
    active = next;
  }
  return {
    update(now: number, parent: THREE.Group, candidates: AggregateCandidate[], urgent = false) {
      root = parent;
      const regions = new Map<string, AggregateCandidate[]>();
      for (const candidate of candidates) {
        const coordinates = candidate.key.split(':').map(Number);
        if (coordinates.length !== 3 || !coordinates.every(Number.isFinite)) continue;
        const key = coordinates.map(value => Math.floor(value / 4)).join(':');
        const group = regions.get(key) ?? []; group.push(candidate); regions.set(key, group);
      }
      const next = new Map<string, Cluster>();
      for (const [region, members] of regions) {
        members.sort((a, b) => a.key.localeCompare(b.key));
        // Large groups are divided deterministically, bounding both structured
        // clone and simplifier allocation without excluding dense cities.
        let selected: AggregateCandidate[] = [], meshes: RenderMesh[] = [], bytes = 0, part = 0;
        const flush = () => {
          if (selected.length >= 2) {
            const key = `${region}/${part++}`;
            const signature = selected.map(member => {
              let id = ids.get(member.record); if (!id) { id = nextId++; ids.set(member.record, id); }
              return `${member.key}@${id}`;
            }).join('|');
            next.set(key, { signature, members: selected, meshes, since: clusters.get(key)?.signature === signature ? clusters.get(key)!.since : now });
          }
          selected = []; meshes = []; bytes = 0;
        };
        for (const member of members) {
          const source = payload(member.record); if (!source || source.bytes > budget.budgets.aggregateJobBytes) continue;
          if (bytes + source.bytes > budget.budgets.aggregateJobBytes || selected.length >= budget.budgets.aggregateMembers) flush();
          selected.push(member); meshes.push(...source.meshes); bytes += source.bytes;
        }
        flush();
      }
      clusters = next;
      const wanted = new Set([...clusters.values()].map(cluster => cluster.signature));
      let freed = false;
      for (const signature of cachedSignatures) if (!wanted.has(signature)) { cache.delete(signature); freed = true; }
      if (freed) capacityBlocked.clear();
      else for (const signature of capacityBlocked) if (!wanted.has(signature)) capacityBlocked.delete(signature);
      apply(now);
      if (pending || urgent || now < backoffUntil) return;
      const ready = [...clusters.values()].find(cluster => now - cluster.since >= 500
        && !cache.get(cluster.signature) && !unsupported.has(cluster.signature) && !capacityBlocked.has(cluster.signature));
      if (!ready) return;
      pending = true; const token = generation;
      const current = () => token === generation && [...clusters.values()].some(value => value.signature === ready.signature);
      void client.build(ready.signature, ready.meshes).then(async buffer => {
        if (!current()) return;
        if (!buffer) {
          if (unsupported.size >= 256) unsupported.clear(); unsupported.add(ready.signature); return;
        }
        // A full visible working set must settle, not evict a still-requested
        // region and recompile it on the next pass. Retry after membership frees
        // capacity; until then the existing per-chunk visuals remain available.
        if (cache.bytes + buffer.byteLength > budget.budgets.aggregateBytes) {
          capacityBlocked.add(ready.signature); return;
        }
        const record = await restoreRenderArtifact(decodeRenderArtifact(buffer), budget, 1, current);
        if (!current()) { releaseRenderRecord(record); return; }
        record.group.userData.renderAggregate = true;
        await budget.admitInstall(buffer.byteLength);
        if (!current()) { releaseRenderRecord(record); return; }
        if (!cache.set(ready.signature, { record, signature: ready.signature }, buffer.byteLength)) releaseRenderRecord(record);
        else cachedSignatures.add(ready.signature);
        // Handoff occurs on the next presentation update, never in the middle
        // of a render or while stale membership might leave a hole.
      }).catch(() => { if (token === generation) backoffUntil = performance.now() + 5000; })
        .finally(() => { if (token === generation) pending = false; });
    },
    clear() { generation++; client.destroy(); pending = false; root = null; clusters.clear(); cache.clear(); cachedSignatures.clear(); capacityBlocked.clear(); active.clear(); unsupported.clear(); batches = 0; combinedTiles = 0; backoffUntil = 0; handoffPending = false; },
    snapshot() { return { aggregateBatches: batches, aggregatedTiles: combinedTiles, aggregateResidentBytes: cache.bytes, aggregatePending: pending, aggregateHandoffPending: handoffPending, aggregateCapacityDeferred: capacityBlocked.size }; },
  };
}
