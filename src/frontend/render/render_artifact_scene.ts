import * as THREE from 'three';
import type { RenderArtifact, RenderGeometry } from './render_artifact';
import type { ChunkMeshRecord, SemanticChunkObjectRef } from '../scene/chunk_geometry';
import { createSemanticRoomLabel } from '../scene/chunk_geometry';
import { applyMaterialAppearance, getMaterialAppearance, fallbackMaterialAppearance } from './material_appearance_registry';
import type { RenderBudgetController } from './render_budget';
import { constructionCellKey } from '../scene/construction_cell_rendering';
import { StaticWorldGroup } from './static_world_group';

const recordArtifacts = new WeakMap<ChunkMeshRecord, RenderArtifact>();
export const renderArtifactForRecord = (record: ChunkMeshRecord) => recordArtifacts.get(record);
const geometrySizes = new WeakMap<ChunkMeshRecord, number>();
/** Immutable compiler buffers only, excluding semantic metadata and materials. */
export function renderGeometryBytes(record: ChunkMeshRecord): number {
  const cached = geometrySizes.get(record); if (cached !== undefined) return cached;
  const arrays = new Set<ArrayBufferView>();
  for (const geometry of record.geometries) {
    if (geometry.index) arrays.add(geometry.index.array);
    for (const attribute of Object.values(geometry.attributes) as (THREE.BufferAttribute | THREE.InterleavedBufferAttribute)[]) {
      arrays.add(attribute instanceof THREE.InterleavedBufferAttribute ? attribute.data.array : attribute.array);
    }
  }
  for (const mesh of record.meshes) if (mesh instanceof THREE.InstancedMesh) arrays.add(mesh.instanceMatrix.array);
  const bytes = [...arrays].reduce((sum, array) => sum + array.byteLength, 0);
  geometrySizes.set(record, bytes); return bytes;
}

export function restoreGeometry(data: RenderGeometry): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(data.attributes))
    geometry.setAttribute(name, new THREE.BufferAttribute(attribute.array, attribute.itemSize, attribute.normalized));
  if (data.index) geometry.setIndex(new THREE.BufferAttribute(data.index, 1));
  geometry.groups = data.groups.map(group => ({ ...group }));
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(...data.bounds.slice(0, 3)), new THREE.Vector3(...data.bounds.slice(3)));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(...data.sphere.slice(0, 3)), data.sphere[3]);
  geometry.userData = data.userData;
  return geometry;
}

export async function restoreRenderArtifact(artifact: RenderArtifact, budget: RenderBudgetController,
  cellSize: number, stillCurrent: () => boolean = () => true,
  reportWork: (duration: number, name: string) => void = () => {}): Promise<ChunkMeshRecord> {
  const group = new StaticWorldGroup(), meshes: THREE.Mesh[] = [], materials: THREE.Material[] = [], geometries: THREE.BufferGeometry[] = [];
  const materialLoader = new THREE.MaterialLoader(), labels = new Set<string>();
  group.name = `chunk:${artifact.chunkKey}`;
  group.userData = { chunkKey: artifact.chunkKey, renderArtifactRevision: artifact.revision };
  const material = (data: Record<string, any>) => {
    const value = materialLoader.parse(data), blockTypeId = value.userData.vectoplanBlockTypeId;
    if (blockTypeId && blockTypeId !== 'lod2_exterior_wall' && !value.userData.vectoplanExplicitAppearance)
      applyMaterialAppearance(value, getMaterialAppearance(blockTypeId) ?? fallbackMaterialAppearance(blockTypeId));
    materials.push(value); return value;
  };
  try {
    for (const data of artifact.meshes) {
      await budget.checkpoint();
      if (!stillCurrent()) throw new Error('Render artifact superseded.');
      const startedAt = performance.now();
      const geometry = restoreGeometry(data.geometry); geometries.push(geometry);
      const appearance = Array.isArray(data.material) ? data.material.map(material) : material(data.material);
      const mesh = data.instances ? new THREE.InstancedMesh(geometry, appearance, data.instanceCount) : new THREE.Mesh(geometry, appearance);
      if (data.instances) { mesh.instanceMatrix = new THREE.InstancedBufferAttribute(data.instances, 16); mesh.instanceMatrix.needsUpdate = true; }
      mesh.name = data.name; mesh.matrix.fromArray(data.matrix);
      mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale); mesh.matrixAutoUpdate = false;
      mesh.userData = { ...data.userData, compilationThread: 'worker' };
      if (Array.isArray(mesh.userData.constructionCells) && Array.isArray(mesh.userData.constructionCellRanges)) {
        const cells = new Map(mesh.userData.constructionCells.map(cell => [constructionCellKey(cell), cell]));
        mesh.userData.constructionCellRanges = mesh.userData.constructionCellRanges.map(range => ({
          ...range, cell: cells.get(constructionCellKey(range.cell)) ?? range.cell,
        }));
      }
      mesh.castShadow = data.castShadow; mesh.receiveShadow = data.receiveShadow; mesh.renderOrder = data.renderOrder;
      meshes.push(mesh); group.add(mesh);
      if (mesh.userData.semanticRoom || mesh.userData.semanticPlanningBuildArea) {
        const ref = mesh.userData.semanticObjectRef as SemanticChunkObjectRef;
        if (ref && !labels.has(ref.objectInstanceId)) {
          labels.add(ref.objectInstanceId); const label = createSemanticRoomLabel(ref, cellSize);
          if (label) { group.add(label); materials.push(label.material); }
        }
      }
      reportWork(performance.now() - startedAt, data.name);
    }
    const record = { chunkKey: artifact.chunkKey, group, meshes, materials, geometries,
      quadCount: artifact.quadCount, triangleCount: artifact.triangleCount };
    recordArtifacts.set(record, artifact);
    const levels = [];
    group.userData.renderLevels = levels;
    for (const level of artifact.levels ?? []) {
      const proxy = await restoreRenderArtifact({ ...artifact, levels: undefined, meshes: level.meshes,
        triangleCount: level.triangleCount }, budget, cellSize, stillCurrent, reportWork);
      proxy.group.name = `render-level:${artifact.chunkKey}:${level.error}`;
      levels.push({ error: level.error, record: proxy });
    }
    group.updateMatrixWorld(true);
    return record;
  } catch (error) {
    for (const level of group.userData.renderLevels ?? []) {
      for (const geometry of level.record.geometries) geometry.dispose();
      for (const material of level.record.materials) { material.userData.vectoplanDisposed = true; material.dispose(); }
      level.record.group.clear();
    }
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) { material.userData.vectoplanDisposed = true; material.dispose(); }
    group.clear();
    throw error;
  }
}
