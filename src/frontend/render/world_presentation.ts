import { createMaterialPresentation } from './material_presentation';
import { createWorldAggregates, type AggregateCandidate } from './world_aggregates';
import { requiresExactPresentation } from '../scene/query_scene';
import * as THREE from 'three';
import type { ChunkMeshRecord } from '../scene/chunk_geometry';
import type { RenderBudgetController } from './render_budget';
import { renderGeometryBytes } from './render_artifact_scene';

type Level = { error: number; record: ChunkMeshRecord };
type Entry = { source: ChunkMeshRecord; bounds: THREE.Box3; levels: Level[]; active: number; touched: number };

export function screenSpaceError(error: number, distance: number, height: number, fovRadians: number): number {
  return error * height / (2 * Math.max(.001, distance) * Math.tan(fovRadians / 2));
}

/** Exact objects are the query representation. Only the chosen visual group is
 * attached to Three's scene, so cached/invisible objects do not cost traversals. */
export function createWorldPresentation(budget: RenderBudgetController) {
  const aggregates = createWorldAggregates(budget);
  const materials = createMaterialPresentation();
  const entries = new Map<string, Entry>(), frustum = new THREE.Frustum(), matrix = new THREE.Matrix4();
  const retired = new Map<string, THREE.Box3>();
  let lastUpdate = -Infinity, visibleTiles = 0, proxyTiles = 0;
  let residentBytes = 0, evictions = 0, qualityError = 0;
  let pendingTransitions = 0;
  const cameraPosition = new THREE.Vector3();
  function shouldPrepare(key: string): boolean {
    const box = retired.get(key);
    return !box || frustum.intersectsBox(box) || box.distanceToPoint(cameraPosition) < budget.budgets.protectedRadius;
  }
  function detach(entry: Entry) {
    entry.source.group.removeFromParent();
    for (const level of entry.levels) level.record.group.removeFromParent();
  }
  function bounds(record: ChunkMeshRecord): THREE.Box3 {
    const box = new THREE.Box3();
    for (const mesh of record.meshes) {
      mesh.updateMatrix();
      if (mesh.isInstancedMesh) {
        mesh.computeBoundingBox();
        if (mesh.boundingBox) box.union(mesh.boundingBox.clone().applyMatrix4(mesh.matrix));
      } else if (mesh.geometry.boundingBox) box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
    }
    return box;
  }
  return {
    update(now: number, camera: THREE.PerspectiveCamera, height: number, root: THREE.Group,
      records: ReadonlyMap<string, ChunkMeshRecord>, wanted: ReadonlySet<string>,
      evict: (key: string) => void, pinned: ReadonlySet<string> = new Set(), request: (key: string) => void = () => {}) {
      camera.updateWorldMatrix(true, false);
      if (now - lastUpdate < 100 && entries.size === records.size && !pendingTransitions && !aggregates.snapshot().aggregateHandoffPending) return;
      lastUpdate = now;
      cameraPosition.copy(camera.position);
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(matrix);
      for (const [key, box] of retired) {
        if (!wanted.has(key)) { retired.delete(key); continue; }
        if (frustum.intersectsBox(box) || box.distanceToPoint(camera.position) < budget.budgets.protectedRadius) request(key);
      }
      for (const [key, entry] of entries) if (records.get(key) !== entry.source) { materials.release(entry.source); detach(entry); entries.delete(key); }
      visibleTiles = 0; proxyTiles = 0; residentBytes = 0; pendingTransitions = 0; qualityError = budget.screenError();
      const aggregateCandidates: AggregateCandidate[] = [];
      const evictionCandidates: { key: string; distance: number; bytes: number }[] = [];
      for (const [key, source] of records) {
        let entry = entries.get(key);
        if (!entry) {
          retired.delete(key);
          entry = { source, bounds: bounds(source), levels: source.group.userData.renderLevels ?? [], active: -2, touched: now };
          entries.set(key, entry);
        }
      }
      // Nearby representations receive the first upload opportunities after a
      // camera jump. Existing visuals stay ready until their replacement wins.
      const ordered = [...entries].sort((a, b) => a[1].bounds.distanceToPoint(camera.position) - b[1].bounds.distanceToPoint(camera.position));
      for (const [key, entry] of ordered) {
        const source = entry.source;
        const bytes = Number(source.group.userData.renderBytes ?? 0); residentBytes += bytes;
        const distance = entry.bounds.distanceToPoint(camera.position);
        const editing = pinned.has(key) || source.meshes.some(requiresExactPresentation);
        const protectedTile = distance < budget.budgets.protectedRadius || editing;
        const inView = wanted.has(key) && !entry.bounds.isEmpty() && frustum.intersectsBox(entry.bounds);
        if (!inView && !protectedTile) evictionCandidates.push({ key, distance, bytes });
        // Keep the nearby shadow casters in the scene even just outside the camera frustum.
        if (!wanted.has(key) || (!inView && !protectedTile)) {
          if (entry.active !== -2) {
            const previous = entry.active < 0 ? source : entry.levels[entry.active]?.record;
            if (previous) for (const geometry of previous.geometries) geometry.dispose();
          }
          detach(entry); entry.active = -2; continue;
        }
        let active = -1;
        if (!protectedTile) for (let i = 0; i < entry.levels.length; i++) {
          const level = entry.levels[i];
          const threshold = qualityError * (entry.active === i ? 1.2 : .85);
          if (screenSpaceError(level.error, distance, height, THREE.MathUtils.degToRad(camera.fov)) <= threshold) active = i;
        }
        let appearance = active >= 0 ? materials.sync(source, entry.levels[active].record) : { compatible: true, styled: false };
        if (!appearance.compatible) active = -1;
        if (active !== entry.active) {
          const replacement = active < 0 ? source : entry.levels[active].record;
          if (!budget.admitPresentation(now, renderGeometryBytes(replacement), editing || !appearance.compatible)) {
            pendingTransitions++;
            if (entry.active === -2) { detach(entry); continue; }
            active = entry.active;
            appearance = active >= 0 ? materials.sync(source, entry.levels[active].record) : { compatible: true, styled: false };
            if (!appearance.compatible) {
              active = -1;
              budget.admitPresentation(now, renderGeometryBytes(source), true);
            }
          }
        }
        if (active !== entry.active) {
          const previous = entry.active < 0 ? source : entry.levels[entry.active]?.record;
          detach(entry);
          // Keep CPU query data, release the previous GPU representation. Re-entry
          // reuses geometry buffers; it never recompiles the model.
          if (previous) for (const geometry of previous.geometries) geometry.dispose();
          entry.active = active;
        }
        const selected = active < 0 ? source : entry.levels[active].record;
        selected.group.visible = true; if (selected.group.parent !== root) root.add(selected.group);
        if (active >= 0 && !protectedTile && !appearance.styled) aggregateCandidates.push({ key, record: selected });
        entry.touched = now; visibleTiles++; if (active >= 0) proxyTiles++;
      }
      evictionCandidates.sort((a, b) => b.distance - a.distance);
      for (const candidate of evictionCandidates) {
        if (residentBytes <= budget.budgets.geometryBytes) break;
        const entry = entries.get(candidate.key); if (!entry) continue;
        retired.set(candidate.key, entry.bounds.clone());
        materials.release(entry.source); detach(entry); entries.delete(candidate.key); evict(candidate.key);
        residentBytes -= candidate.bytes; evictions++;
      }
      aggregates.update(now, root, aggregateCandidates, pinned.size > 0);
    },
    invalidate() { lastUpdate = -Infinity; },
    contentChanged(keys: Iterable<string>) { for (const key of keys) retired.delete(key); },
    shouldPrepare,
    clear() { aggregates.clear(); materials.clear(); for (const entry of entries.values()) detach(entry); entries.clear(); retired.clear(); pendingTransitions = 0; lastUpdate = -Infinity; },
    snapshot() { return { ...aggregates.snapshot(), visibleTiles, proxyTiles, pendingTransitions, residentBytes, evictions, screenErrorPixels: qualityError,
      memoryPressure: residentBytes > budget.budgets.geometryBytes }; },
  };
}
