import type { ChunkRegistryHandle } from '../runtime/world/chunk_registry';
import type { RuntimeChunkContent } from '../runtime/world/chunk_content';
import { semanticObjectRefs } from './chunk_geometry';
import { lod2ReferencePlanBounds } from './lod2_roof_index';

type Bounds = { minX: number; minZ: number; maxX: number; maxZ: number };
/** Dependencies contain source identities/bounds, never a second mutable model. */
export function createRenderDependencyTracker() {
  let cursor = -1;
  const roofBounds = new Map<string, Bounds[]>();
  const neighbours = [[0,0,0],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
  function roofs(chunk: RuntimeChunkContent | null): Bounds[] {
    return chunk ? semanticObjectRefs(chunk).filter(ref => ref.objectTypeId === 'building_roof' || ref.objectTypeId === 'building_facade_source').map(lod2ReferencePlanBounds) : [];
  }
  return {
    changed(registry: ChunkRegistryHandle, wanted: ReadonlySet<string>, force = false): Set<string> {
      const changes = registry.getContentChangesSince?.(cursor);
      cursor = registry.getContentRevision();
      if (force || !changes || changes.reset) {
        roofBounds.clear();
        for (const key of registry.getChunkKeys()) {
          const bounds = roofs(registry.getChunk(key)); if (bounds.length) roofBounds.set(key, bounds);
        }
        return new Set(wanted);
      }
      const dirty = new Set<string>(), affectedBounds: Bounds[] = [];
      for (const key of changes.keys) {
        const [x,y,z] = key.split(':').map(Number);
        for (const [dx,dy,dz] of neighbours) dirty.add(`${x+dx}:${y+dy}:${z+dz}`);
        affectedBounds.push(...(roofBounds.get(key) ?? []));
        const next = roofs(registry.getChunk(key)); affectedBounds.push(...next);
        if (next.length) roofBounds.set(key, next); else roofBounds.delete(key);
      }
      if (affectedBounds.length) for (const key of wanted) {
        const chunk = registry.getChunk(key); if (!chunk) continue;
        const minX = chunk.chunkX * chunk.chunkSize, minZ = chunk.chunkZ * chunk.chunkSize;
        if (affectedBounds.some(b => minX <= b.maxX && minX + chunk.chunkSize >= b.minX
          && minZ <= b.maxZ && minZ + chunk.chunkSize >= b.minZ)) dirty.add(key);
      }
      return dirty;
    },
    clear() { cursor = -1; roofBounds.clear(); },
  };
}
