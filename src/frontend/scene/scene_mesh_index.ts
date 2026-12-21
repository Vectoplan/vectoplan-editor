import type * as THREE from 'three';
import { createMeshBoundsIndex } from './mesh_bounds_index';

interface MeshRecord { readonly group: THREE.Group; readonly meshes: readonly THREE.Mesh[]; readonly chunkKey: string }
interface Cell { readonly x: number; readonly y: number; readonly z: number }
type PreparedRecord = {
  record: MeshRecord;
  meshes: THREE.Mesh[];
  cells: unknown[];
  addresses: Set<string>;
  bounds: ReturnType<typeof createMeshBoundsIndex>;
};

/** Prepared meshes are immutable between installs/visibility changes. Index
 * their mining cells once, instead of allocating a city-wide Set every pick. */
export function createSceneMeshIndex() {
  let revision = -1;
  let constructionMeshes: THREE.Mesh[] = [];
  let constructionAddresses = new Set<string>();
  let terrainMeshes: THREE.Mesh[] = [];
  const prepared = new Map<string, PreparedRecord>();
  const addressOwners = new Map<string, number>();
  function remove(entry: PreparedRecord) {
    for (const address of entry.addresses) {
      const remaining = (addressOwners.get(address) ?? 1) - 1;
      if (remaining) addressOwners.set(address, remaining);
      else { addressOwners.delete(address); constructionAddresses.delete(address); }
    }
  }
  const queryConstruction = (ray: THREE.Ray, distance: number): THREE.Mesh[] => {
    // Each immutable chunk owns a small tree. Updating a single chunk never
    // rereads the construction-cell lists or bounds of the rest of the world.
    const result: THREE.Mesh[] = [];
    for (const entry of prepared.values()) result.push(...entry.bounds.query(ray, distance));
    return result;
  };
  return {
    read(nextRevision: number, records: Iterable<MeshRecord>, isTerrain: (key: string, mesh: THREE.Mesh) => boolean) {
      if (revision !== nextRevision) {
        revision = nextRevision;
        constructionMeshes = [];
        terrainMeshes = [];
        const seen = new Set<string>();
        for (const record of records) {
          seen.add(record.chunkKey);
          const meshes: THREE.Mesh[] = [];
          for (const mesh of record.meshes) {
            if (isTerrain(record.chunkKey, mesh)) terrainMeshes.push(mesh);
            if (record.group.visible && mesh.visible && mesh.userData.constructionGrid === true) meshes.push(mesh);
          }
          constructionMeshes.push(...meshes);
          const previous = prepared.get(record.chunkKey);
          if (previous?.record === record && previous.meshes.length === meshes.length
            && meshes.every((mesh, index) => mesh === previous.meshes[index]
              && mesh.userData.constructionCells === previous.cells[index])) continue;
          if (previous) { remove(previous); prepared.delete(record.chunkKey); }
          if (!meshes.length) continue;
          const addresses = new Set<string>();
          for (const mesh of meshes) for (const cell of (mesh.userData.constructionCells ?? []) as readonly Cell[])
            addresses.add(`${cell.x}:${cell.y}:${cell.z}`);
          for (const address of addresses) {
            addressOwners.set(address, (addressOwners.get(address) ?? 0) + 1);
            constructionAddresses.add(address);
          }
          prepared.set(record.chunkKey, { record, meshes, addresses,
            cells: meshes.map(mesh => mesh.userData.constructionCells), bounds: createMeshBoundsIndex(meshes) });
        }
        for (const [key, entry] of prepared) if (!seen.has(key)) { remove(entry); prepared.delete(key); }
      }
      return { constructionMeshes, constructionAddresses, terrainMeshes, queryConstruction };
    },
  };
}
