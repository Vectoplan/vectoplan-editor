import type { RuntimeChunkContent } from '../runtime/world/chunk_content';
import type { ChunkMeshBoundaryMasks } from './chunk_mesh_worker_models';
import { appendLod2WallCaps, appendSemanticObjectMeshes, chunkWithoutSemanticObjectCells,
  coalesceSemanticObjectRefs, createChunkMeshRecord, type SemanticChunkObjectRef } from '../scene/chunk_geometry';
import { trimLod2WallCaps, type Lod2RoofSurfaceSource } from '../scene/lod2_wall_caps';
import { trimTerrainSurfaceCells } from '../scene/terrain_surface_geometry';
import { prepareConstructionMeshGroups } from '../scene/construction_mesh_worker_bridge';
import { buildConstructionMeshBuffers } from './construction_mesh_worker_geometry';
import { createBlockMaterial } from './block_material';
import { RENDER_COMPILER_VERSION, type RenderArtifact, type RenderMesh, type RenderGeometry } from './render_artifact';
import * as THREE from 'three';

export interface ChunkRenderInput {
  /** A plain snapshot; cells and palette Maps are reconstructed in the compiler. */
  snapshot: Omit<RuntimeChunkContent, 'cells' | 'paletteByCellValue' | 'paletteByBlockTypeId'>;
  refs: readonly SemanticChunkObjectRef[];
  roofs: readonly Lod2RoofSurfaceSource[];
  revision: string;
  preferLocal?: boolean;
}

export function serializeGeometry(geometry: THREE.BufferGeometry): RenderGeometry {
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  const attributes: RenderGeometry['attributes'] = {};
  for (const [name, attribute] of Object.entries(geometry.attributes) as [string, any][]) {
    if (attribute.isInterleavedBufferAttribute) throw new Error('Interleaved geometry must be normalized by its compiler.');
    attributes[name] = { array: attribute.array, itemSize: attribute.itemSize, normalized: attribute.normalized };
  }
  return { attributes, index: geometry.index?.array ?? null, groups: geometry.groups,
    bounds: [...geometry.boundingBox.min.toArray(), ...geometry.boundingBox.max.toArray()],
    sphere: [...geometry.boundingSphere.center.toArray(), geometry.boundingSphere.radius], userData: geometry.userData };
}

/** All topology, roof clipping, semantic construction and normals run off the UI thread. */
export function compileChunkRender(input: ChunkRenderInput, cells: Int32Array, boundaries: ChunkMeshBoundaryMasks): RenderArtifact {
  const start = performance.now(), timings: Record<string, number> = {};
  const snapshot = input.snapshot;
  const chunk: RuntimeChunkContent = { ...snapshot, cells: cells as unknown as readonly number[],
    paletteByCellValue: new Map(snapshot.palette.map(entry => [entry.cellValue, entry])),
    paletteByBlockTypeId: new Map(snapshot.palette.map(entry => [entry.blockTypeId, entry])) };
  const size = chunk.chunkSize;
  const sample = (x: number, y: number, z: number): boolean => {
    x -= chunk.chunkX * size; y -= chunk.chunkY * size; z -= chunk.chunkZ * size;
    if (x >= 0 && x < size && y >= 0 && y < size && z >= 0 && z < size) return cells[x + size * (y + size * z)] > 0;
    if (x < 0) return !!boundaries.negativeX[y + z * size];
    if (x >= size) return !!boundaries.positiveX[y + z * size];
    if (y < 0) return !!boundaries.negativeY[x + z * size];
    if (y >= size) return !!boundaries.positiveY[x + z * size];
    if (z < 0) return !!boundaries.negativeZ[x + y * size];
    return !!boundaries.positiveZ[x + y * size];
  };
  const caps = trimLod2WallCaps(chunkWithoutSemanticObjectCells(chunk, input.refs), input.roofs, sample);
  timings.wallCapsMs = performance.now() - start;
  const terrainStart = performance.now(), terrain = trimTerrainSurfaceCells(caps.chunk, sample);
  timings.terrainMs = performance.now() - terrainStart;
  const constructionStart = performance.now();
  const groups = prepareConstructionMeshGroups(chunk, coalesceSemanticObjectRefs(input.refs));
  const construction = buildConstructionMeshBuffers(groups.map(group => group.request));
  let record = createChunkMeshRecord(terrain.chunk, sample);
  record = appendLod2WallCaps(appendSemanticObjectMeshes(record, chunk, input.refs, { groups, buffers: construction }), caps);
  const meshes = [...record.meshes];
  for (const surface of terrain.surfaces) {
    const mesh = new THREE.Mesh(surface.geometry, createBlockMaterial(chunk.paletteByCellValue.get(surface.cellValue) ?? null));
    mesh.name = `chunk:${chunk.chunkKey}:terrain-cut:${surface.cellValue}`;
    mesh.userData = { chunkKey: chunk.chunkKey, cellValue: surface.cellValue, terrainSurface: true };
    mesh.receiveShadow = true; meshes.push(mesh);
  }
  timings.geometryMs = performance.now() - constructionStart;
  const serialized: RenderMesh[] = meshes.map(mesh => {
    mesh.updateMatrix();
    return { name: mesh.name, geometry: serializeGeometry(mesh.geometry), matrix: mesh.matrix.toArray(),
      material: Array.isArray(mesh.material) ? mesh.material.map(material => material.toJSON()) : mesh.material.toJSON(),
      ...(mesh.isInstancedMesh ? { instances: mesh.instanceMatrix.array, instanceCount: mesh.count } : {}),
      userData: mesh.userData, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow, renderOrder: mesh.renderOrder };
  });
  for (const mesh of meshes) {
    mesh.geometry.dispose();
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) material.dispose();
  }
  timings.totalMs = performance.now() - start;
  return { version: RENDER_COMPILER_VERSION, chunkKey: chunk.chunkKey, revision: input.revision,
    meshes: serialized, quadCount: record.quadCount,
    triangleCount: serialized.reduce((sum, mesh) => sum + (mesh.geometry.index?.length ?? mesh.geometry.attributes.position.array.length / 3) / 3 * (mesh.instanceCount ?? 1), 0), timings };
}
