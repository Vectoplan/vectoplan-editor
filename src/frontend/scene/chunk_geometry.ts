// Shared geometry compiler. No scene lifecycle, network calls or persistent mutations.
import * as THREE from "three";
import { createConstructionCellMesh, survivingConstructionCells, constructionCellForIntersection, constructionCellMaterialGroups, removeConstructionMeshInterfaces } from "./construction_cell_rendering";
import { prepareConstructionMeshGroups, createConstructionMeshFromWorker, type PreparedConstructionMeshGroup } from './construction_mesh_worker_bridge';
import type { ConstructionMeshWorkerBuffer } from '../render/construction_mesh_worker_models';
import type {
  ChunkMeshBoundaryMasks,
  ChunkMeshWorkerResult,
} from "@render/chunk_mesh_worker_models";
import {
  isVplibParametricObjectRef,
  shouldRenderSemanticFootprint,
  shouldAdaptSemanticObjectToParcelGrid,
  shouldAdaptBlockToParcelGrid,
} from "./semantic_object_rendering";
import {
  raycastLod2WallCaps,
  trimLod2WallCaps,
  type Lod2WallCaps,
} from "./lod2_wall_caps";
import { createBlockMaterial as createMaterial } from "@render/block_material";
import { createRoofCalculationMeshes } from "./roof_calculation_rendering";
import { buildSolarLayout, createSolarMesh, normalizeSolarSettings } from "../world_edit/systems/solar/layout";
import {
  isRenderedRoofCalculationCurrent,
  roofCalculationForScene,
} from "../world_edit/systems/roof/optimistic_calculations";
import type {
  ChunkApiClient,
  ChunkApiCommandPayload,
  ChunkApiCommandResult,
  ChunkApiFailedResult,
  ChunkApiWorldPosition,
} from "@api/chunk_api_models";
import {
  normalizeUnknownError,
  safeBoolean,
  safeInteger,
  safeNumber,
  safeString,
} from "@utils/safe";
import type {
  RuntimeChunkContent,
  RuntimeChunkPaletteEntry,
} from "@runtime/world/chunk_content";
import {
  ALLOW_CHUNK_PLACEABLE_FALLBACK,
  BROWSER_CALLS_VECTOPLAN_LIBRARY_DIRECTLY,
  DEBUG_GRASS_DIRT_ALLOWED,
  DEFAULT_EDITOR_INVENTORY_SLOT_COUNT,
  FORBIDDEN_DEBUG_BLOCK_TYPE_IDS,
  ONLY_LIBRARY_ITEMS_PLACEABLE,
  PRODUCTIVE_EDITOR_INVENTORY_ROUTE,
  asEditorInventoryContractRecord,
  editorInventoryContractDiagnostics,
  editorInventoryContractRules,
  getEditorInventoryContractMetadata,
  hasLibraryIdentity as contractHasLibraryIdentity,
  isForbiddenDebugBlockTypeId as contractIsForbiddenDebugBlockTypeId,
  normalizeOptionalContractText,
  normalizeRuntimeBlockTypeId as normalizeContractRuntimeBlockTypeId,
} from "../contracts/editor_inventory_contract";


export interface ChunkMeshRecord {
  readonly chunkKey: string;
  readonly group: THREE.Group;
  readonly meshes: readonly THREE.Mesh[];
  readonly materials: readonly THREE.Material[];
  readonly geometries: readonly THREE.BufferGeometry[];
  readonly quadCount: number;
  readonly triangleCount: number;
}


export type MeshAxis = 0 | 1 | 2;


export interface GreedyFaceDirection {
  readonly axis: MeshAxis;
  readonly sign: -1 | 1;
  readonly uAxis: MeshAxis;
  readonly vAxis: MeshAxis;
  readonly normal: readonly [number, number, number];
}


export interface GreedyMaterialBuffers {
  readonly positions: number[];
  readonly normals: number[];
  readonly uvs: number[];
  readonly indices: number[];
  quadCount: number;
}

export const DEFAULT_MAX_MESH_CELLS_PER_CHUNK = 4096;


export function asRecord(value: unknown): Record<string, unknown> {
  return asEditorInventoryContractRecord(value);
}


export function materialKeyForCellValue(cellValue: number): string {
  return `cell_${cellValue}`;
}



export function isNonAirOccluder(value: unknown): boolean {
  try {
    const normalized = safeInteger(value, 0, {
      min: -1,
      max: Number.MAX_SAFE_INTEGER,
    });
    return normalized !== 0;
  } catch {
    return false;
  }
}


export const GREEDY_FACE_DIRECTIONS: readonly GreedyFaceDirection[] = [
  { axis: 0, sign: 1, uAxis: 1, vAxis: 2, normal: [1, 0, 0] },
  { axis: 0, sign: -1, uAxis: 2, vAxis: 1, normal: [-1, 0, 0] },
  { axis: 1, sign: 1, uAxis: 2, vAxis: 0, normal: [0, 1, 0] },
  { axis: 1, sign: -1, uAxis: 0, vAxis: 2, normal: [0, -1, 0] },
  { axis: 2, sign: 1, uAxis: 0, vAxis: 1, normal: [0, 0, 1] },
  { axis: 2, sign: -1, uAxis: 1, vAxis: 0, normal: [0, 0, -1] },
] as const;


export function localCellIndex(x: number, y: number, z: number, chunkSize: number): number {
  return x + (chunkSize * (y + (chunkSize * z)));
}


export function createGreedyMaterialBuffers(): GreedyMaterialBuffers {
  return {
    positions: [],
    normals: [],
    uvs: [],
    indices: [],
    quadCount: 0,
  };
}


export function appendGreedyQuad(
  buffers: GreedyMaterialBuffers,
  chunk: RuntimeChunkContent,
  direction: GreedyFaceDirection,
  slice: number,
  u: number,
  v: number,
  width: number,
  height: number,
  cellSize: number,
): void {
  const origin = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];
  origin[direction.axis] = slice + (direction.sign > 0 ? 1 : 0);
  origin[direction.uAxis] = u;
  origin[direction.vAxis] = v;
  du[direction.uAxis] = width;
  dv[direction.vAxis] = height;

  const worldOffset = [
    chunk.chunkX * chunk.chunkSize,
    chunk.chunkY * chunk.chunkSize,
    chunk.chunkZ * chunk.chunkSize,
  ];
  const corners = [
    origin,
    origin.map((value, axis) => value + du[axis]),
    origin.map((value, axis) => value + du[axis] + dv[axis]),
    origin.map((value, axis) => value + dv[axis]),
  ];
  const vertexOffset = buffers.positions.length / 3;

  for (const corner of corners) {
    buffers.positions.push(
      (worldOffset[0] + corner[0]) * cellSize,
      (worldOffset[1] + corner[1]) * cellSize,
      (worldOffset[2] + corner[2]) * cellSize,
    );
    buffers.normals.push(...direction.normal);
  }
  // Textures use RepeatWrapping, so a merged rectangle still shows one tile
  // per voxel instead of stretching a single block texture over the surface.
  buffers.uvs.push(0, 0, width, 0, width, height, 0, height);
  buffers.indices.push(
    vertexOffset,
    vertexOffset + 1,
    vertexOffset + 2,
    vertexOffset,
    vertexOffset + 2,
    vertexOffset + 3,
  );
  buffers.quadCount += 1;
}


export function createChunkMeshRecord(
  chunk: RuntimeChunkContent,
  isWorldCellOccluder?: (worldX: number, worldY: number, worldZ: number) => boolean,
): ChunkMeshRecord {
  const group = new THREE.Group();
  group.name = `chunk:${chunk.chunkKey}`;
  group.userData.chunkKey = chunk.chunkKey;

  const cellSize = safeNumber(chunk.cellSize, 1, {
    min: 0.000001,
    max: 1_000,
  });
  const maxCells = Math.min(chunk.cells.length, DEFAULT_MAX_MESH_CELLS_PER_CHUNK);
  const chunkSize = chunk.chunkSize;
  const byCellValue = new Map<number, GreedyMaterialBuffers>();

  function cellValueAt(x: number, y: number, z: number): number {
    if (
      x >= 0 && x < chunkSize
      && y >= 0 && y < chunkSize
      && z >= 0 && z < chunkSize
    ) {
      const index = localCellIndex(x, y, z, chunkSize);
      if (index >= maxCells) return 0;
      return safeInteger(chunk.cells[index], 0, {
        min: 0,
        max: Number.MAX_SAFE_INTEGER,
      });
    }

    if (!isWorldCellOccluder) return 0;
    const worldX = (chunk.chunkX * chunkSize) + x;
    const worldY = (chunk.chunkY * chunkSize) + y;
    const worldZ = (chunk.chunkZ * chunkSize) + z;
    return isWorldCellOccluder(worldX, worldY, worldZ) ? 1 : 0;
  }

  for (const direction of GREEDY_FACE_DIRECTIONS) {
    for (let slice = 0; slice < chunkSize; slice += 1) {
      const mask = new Int32Array(chunkSize * chunkSize);

      for (let v = 0; v < chunkSize; v += 1) {
        for (let u = 0; u < chunkSize; u += 1) {
          const local = [0, 0, 0];
          local[direction.axis] = slice;
          local[direction.uAxis] = u;
          local[direction.vAxis] = v;
          const cellValue = cellValueAt(local[0], local[1], local[2]);
          if (!isNonAirOccluder(cellValue)) continue;

          const neighbor = [...local];
          neighbor[direction.axis] += direction.sign;
          if (isNonAirOccluder(cellValueAt(neighbor[0], neighbor[1], neighbor[2]))) continue;
          mask[u + (v * chunkSize)] = cellValue;
        }
      }

      for (let v = 0; v < chunkSize; v += 1) {
        for (let u = 0; u < chunkSize;) {
          const cellValue = mask[u + (v * chunkSize)];
          if (cellValue <= 0) {
            u += 1;
            continue;
          }

          let width = 1;
          while (
            u + width < chunkSize
            && mask[u + width + (v * chunkSize)] === cellValue
          ) width += 1;

          let height = 1;
          heightLoop: while (v + height < chunkSize) {
            for (let offset = 0; offset < width; offset += 1) {
              if (mask[u + offset + ((v + height) * chunkSize)] !== cellValue) {
                break heightLoop;
              }
            }
            height += 1;
          }

          let buffers = byCellValue.get(cellValue);
          if (!buffers) {
            buffers = createGreedyMaterialBuffers();
            byCellValue.set(cellValue, buffers);
          }
          appendGreedyQuad(
            buffers,
            chunk,
            direction,
            slice,
            u,
            v,
            width,
            height,
            cellSize,
          );

          for (let clearV = 0; clearV < height; clearV += 1) {
            for (let clearU = 0; clearU < width; clearU += 1) {
              mask[u + clearU + ((v + clearV) * chunkSize)] = 0;
            }
          }
          u += width;
        }
      }
    }
  }

  const meshes: THREE.Mesh[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  let quadCount = 0;

  for (const [cellValue, buffers] of byCellValue.entries()) {
    const entry = chunk.paletteByCellValue.get(cellValue) ?? null;
    const material = createMaterial(entry);
    material.name = materialKeyForCellValue(cellValue);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(buffers.normals, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(buffers.uvs, 2));
    geometry.setIndex(buffers.indices);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `chunk:${chunk.chunkKey}:cell:${cellValue}`;
    mesh.frustumCulled = true;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.userData.chunkKey = chunk.chunkKey;
    mesh.userData.cellValue = cellValue;
    mesh.userData.quadCount = buffers.quadCount;
    group.add(mesh);
    meshes.push(mesh);
    materials.push(material);
    geometries.push(geometry);
    quadCount += buffers.quadCount;
  }

  group.userData.quadCount = quadCount;
  group.userData.triangleCount = quadCount * 2;

  return {
    chunkKey: chunk.chunkKey,
    group,
    meshes,
    materials,
    geometries,
    quadCount,
    triangleCount: quadCount * 2,
  };
}


export interface SemanticChunkObjectRef {
  readonly objectInstanceId: string;
  readonly objectTypeId: string;
  readonly objectVariantId: string;
  readonly objectKind: string;
  readonly primaryChunkKey: string;
  readonly fillBlockTypeId: string;
  readonly anchor: ChunkApiWorldPosition;
  readonly dimensions: Readonly<{ x: number; y: number; z: number }>;
  readonly footprint: Readonly<Record<string, unknown>>;
  readonly occupiedCells: readonly ChunkApiWorldPosition[];
  readonly mergeKey: string;
  readonly metadata: Readonly<Record<string, unknown>>;
}


export const semanticRefCache = new WeakMap<RuntimeChunkContent, readonly SemanticChunkObjectRef[]>();

export function semanticObjectRefs(chunk: RuntimeChunkContent): readonly SemanticChunkObjectRef[] {
  const cached = semanticRefCache.get(chunk);
  if (cached) return cached;
  const rawChunk = asRecord(chunk.raw.raw);
  const normalizedRefs = chunk.raw.objectRefs;
  const rawRefs = Array.isArray(normalizedRefs)
    ? normalizedRefs
    : Array.isArray(rawChunk.objectRefs)
      ? rawChunk.objectRefs
    : Array.isArray(asRecord(rawChunk.content).objectRefs)
      ? asRecord(rawChunk.content).objectRefs as unknown[]
      : [];
  const result = rawRefs.map((value): SemanticChunkObjectRef | null => {
    const ref = asRecord(value);
    const footprint = asRecord(ref.footprint);
    const metadata = asRecord(ref.metadata);
    const objectKind = safeString(ref.objectKind, "");
    if (objectKind !== "semantic_footprint" && metadata.renderProfile !== "construction-grid"
      && !isVplibParametricObjectRef({ objectKind, metadata })) return null;
    if (objectKind === "semantic_footprint"
      && safeString(footprint.coordinateSpace, "") !== "world-cell-xz") return null;
    const occupiedCells = (Array.isArray(ref.occupiedCells) ? ref.occupiedCells : [])
      .map((entry): ChunkApiWorldPosition | null => {
        const cell = asRecord(entry);
        const x = Number(cell.x);
        const y = Number(cell.y);
        const z = Number(cell.z);
        return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)
          ? { x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) }
          : null;
      })
      .filter((cell): cell is ChunkApiWorldPosition => cell !== null);
    if (occupiedCells.length === 0) return null;
    const rawAnchor = asRecord(ref.anchor);
    const anchor = {
      x: safeInteger(rawAnchor.x, occupiedCells[0]!.x, { min: -1_000_000, max: 1_000_000 }),
      y: safeInteger(rawAnchor.y, occupiedCells[0]!.y, { min: -1_000_000, max: 1_000_000 }),
      z: safeInteger(rawAnchor.z, occupiedCells[0]!.z, { min: -1_000_000, max: 1_000_000 }),
    };
    const rawDimensions = asRecord(ref.dimensions);
    return {
      objectInstanceId: safeString(ref.objectInstanceId, "semantic-object"),
      objectTypeId: safeString(ref.objectTypeId, "semantic_footprint"),
      objectVariantId: safeString(ref.objectVariantId, "default"),
      objectKind,
      primaryChunkKey: safeString(ref.primaryChunkKey, chunk.chunkKey),
      fillBlockTypeId: safeString(ref.fillBlockTypeId, ""),
      anchor,
      dimensions: {
        x: safeInteger(rawDimensions.x, 1, { min: 1, max: 256 }),
        y: safeInteger(rawDimensions.y, 1, { min: 1, max: 256 }),
        z: safeInteger(rawDimensions.z, 1, { min: 1, max: 256 }),
      },
      footprint,
      occupiedCells,
      mergeKey: safeString(metadata.mergeKey, ""),
      metadata,
    };
  }).filter((value): value is SemanticChunkObjectRef => value !== null);
  semanticRefCache.set(chunk, result);
  return result;
}


export function appendLod2WallCaps(record: ChunkMeshRecord, caps: Lod2WallCaps): ChunkMeshRecord {
  if (!caps.geometry) return record;
  const material = createMaterial(caps.chunk.paletteByBlockTypeId.get("lod2_exterior_wall") ?? null);
  material.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(caps.geometry, material);
  mesh.name = `lod2-wall-caps:${caps.chunk.chunkKey}`;
  mesh.receiveShadow = true;
  mesh.userData.chunkKey = caps.chunk.chunkKey;
  mesh.userData.lod2WallCaps = true;
  mesh.userData.cappedCellIndices = caps.cappedCellIndices;
  mesh.userData.alignedCellIndices = caps.alignedCellIndices;
  record.group.add(mesh);
  return {...record, meshes:[...record.meshes,mesh], materials:[...record.materials,material], geometries:[...record.geometries,caps.geometry]};
}


export function semanticPlacementFingerprint(value: Readonly<{
  footprint: Readonly<Record<string, unknown>>;
  occupiedCells: readonly ChunkApiWorldPosition[];
  mergeKey: string;
}>): string {
  const normalizeCoordinates = (coordinate: unknown): unknown => {
    if (Array.isArray(coordinate)) return coordinate.map(normalizeCoordinates);
    const numeric = Number(coordinate);
    return Number.isFinite(numeric) ? Number(numeric.toFixed(6)) : null;
  };
  const occupiedCells = value.occupiedCells
    .map((cell) => [Math.floor(cell.x), Math.floor(cell.y), Math.floor(cell.z)])
    .sort((first, second) => first[0] - second[0] || first[1] - second[1] || first[2] - second[2]);
  return JSON.stringify({
    type: safeString(value.footprint.type, "Polygon"),
    coordinates: normalizeCoordinates(value.footprint.coordinates),
    baseY: Number(Number(value.footprint.baseY ?? 0).toFixed(6)),
    height: Number(Number(value.footprint.height ?? 1).toFixed(6)),
    occupiedCells,
    mergeKey: value.mergeKey,
  });
}


export function semanticFootprintRing(value: unknown): Array<readonly [number, number]> {
  const outer = Array.isArray(value) ? value : [];
  const result = outer.map((value): readonly [number, number] | null => {
    if (!Array.isArray(value) || value.length < 2) return null;
    const x = Number(value[0]);
    const z = Number(value[1]);
    return Number.isFinite(x) && Number.isFinite(z) ? [x, z] : null;
  }).filter((value): value is readonly [number, number] => value !== null);
  if (result.length > 1
    && Math.hypot(result[0]![0] - result[result.length - 1]![0], result[0]![1] - result[result.length - 1]![1]) < 1e-6) result.pop();
  return result;
}


export function semanticFootprintPolygonsFromFootprint(
  footprint: Readonly<Record<string, unknown>>,
): Array<Array<readonly [number, number]>> {
  const coordinates = Array.isArray(footprint.coordinates) ? footprint.coordinates : [];
  const rawPolygons = safeString(footprint.type, "Polygon") === "MultiPolygon"
    ? coordinates
    : [coordinates];
  return rawPolygons.map((polygon) => (
    semanticFootprintRing(Array.isArray(polygon) ? polygon[0] : null)
  )).filter((polygon) => polygon.length >= 3);
}


import {stairGeometry} from "../world_edit/systems/stair/flight";
import {DEFAULT_STAIR_TOOL_PARAMETERS} from "../world_edit/systems/stair/quick_settings";

export function semanticFootprintPolygons(ref: SemanticChunkObjectRef): Array<Array<readonly [number, number]>> {
  return semanticFootprintPolygonsFromFootprint(ref.footprint);
}


export function createSemanticFootprintGeometry(
  footprint: Readonly<Record<string, unknown>>,
  fallbackBaseY: number,
  cellSize: number,
): THREE.ExtrudeGeometry | null {
  const polygons = semanticFootprintPolygonsFromFootprint(footprint);
  if (polygons.length === 0) return null;
  const shapes = polygons.map((points) => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0]![0] * cellSize, -points[0]![1] * cellSize);
    for (const point of points.slice(1)) shape.lineTo(point[0] * cellSize, -point[1] * cellSize);
    shape.closePath();
    return shape;
  });
  const height = safeNumber(footprint.height, 1, { min: 0.01, max: 256 }) * cellSize;
  const baseY = safeNumber(footprint.baseY, fallbackBaseY, {
    min: -1_000_000,
    max: 1_000_000,
  }) * cellSize;
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: height,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, baseY, 0);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}


export function createParametricObjectMeshes(
  ref: SemanticChunkObjectRef,
  chunk: RuntimeChunkContent,
  cellSize: number,
): Readonly<{
  meshes: readonly THREE.Mesh[];
  materials: readonly THREE.Material[];
  geometries: readonly THREE.BufferGeometry[];
}> {
  const profile = asRecord(ref.metadata.geometryProfile);
  const profileId = safeString(profile["geometry.profile_id"], "").toLowerCase().replace(/-/g, "_");
  const primitiveShape = safeString(profile["geometry.primitive_shape"], "box").toLowerCase().replace(/-/g, "_");
  const axis = safeString(profile["geometry.axis"], "x").toLowerCase();
  const interactionState = asRecord(ref.metadata.interactionState);
  const anchor = ref.anchor ?? ref.occupiedCells[0] ?? { x: 0, y: 0, z: 0 };
  const paletteEntry = chunk.paletteByBlockTypeId.get(ref.fillBlockTypeId) ?? null;
  const maxWidth = Math.max(0.1, ref.dimensions.x - 0.04);
  const maxHeight = Math.max(0.1, ref.dimensions.y - 0.04);
  const maxDepth = Math.max(0.1, ref.dimensions.z - 0.04);
  const dimension = (key: string, fallback: number, maximum: number): number => (
    safeNumber(profile[key], fallback * 1000, { min: 1, max: 256_000 }) / 1000
  ) * cellSize > maximum * cellSize
    ? maximum * cellSize
    : Math.max(0.025 * cellSize, safeNumber(profile[key], fallback * 1000, {
        min: 1,
        max: 256_000,
      }) / 1000 * cellSize);
  const width = dimension("dimensions.width_mm", 1, maxWidth);
  const declaredHeight = dimension("dimensions.height_mm", 1, maxHeight);
  const heightMode = safeString(profile["geometry.height_mode"], "dimensions").toLowerCase();
  const heightFraction = safeNumber(profile["geometry.height_fraction"], heightMode === "half" ? 0.5 : 1, {
    min: 0.01,
    max: 32,
  });
  const height = profileId === "half_block" || heightMode === "half"
    ? Math.min(maxHeight * cellSize, heightFraction * cellSize)
    : declaredHeight;
  const depth = dimension("dimensions.depth_mm", 0.12, maxDepth);
  const baseX = anchor.x * cellSize;
  const baseY = anchor.y * cellSize;
  const baseZ = anchor.z * cellSize;
  const meshes: THREE.Mesh[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    part: string,
  ): void => {
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `vplib:${ref.objectInstanceId}:${part}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.objectInstanceId = ref.objectInstanceId;
    mesh.userData.vplibParametric = true;
    mesh.userData.vplibProfileId = profileId;
    mesh.userData.vplibInteractionKind = safeString(interactionState.kind, "none");
    mesh.userData.semanticObjectRef = ref;
    meshes.push(mesh);
    if (!materials.includes(material)) materials.push(material);
    geometries.push(geometry);
  };

  const partMaterial = (color: unknown, opacity: unknown): THREE.Material => {
    const material = createMaterial(paletteEntry);
    material.userData.vectoplanExplicitAppearance = true;
    const colorText = safeString(color, "");
    if (/^#[0-9a-f]{6}$/i.test(colorText)) material.color.set(colorText);
    const resolvedOpacity = safeNumber(opacity, 1, { min: 0, max: 1 });
    if (resolvedOpacity < 0.999) {
      material.transparent = true;
      material.opacity = resolvedOpacity;
      material.depthWrite = false;
    }
    return material;
  };

  const parsedParts = (() => {
    const raw = profile["geometry.parts_json"];
    if (Array.isArray(raw)) return raw;
    if (typeof raw !== "string" || raw.trim().length === 0) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  if (profileId === "composite_parts" && parsedParts.length > 0) {
    for (const [index, rawPart] of parsedParts.slice(0, 64).entries()) {
      const part = asRecord(rawPart);
      const vector = (key: string, fallback: readonly [number, number, number]): readonly [number, number, number] => {
        const value = part[key];
        const array = Array.isArray(value) ? value : [];
        return [
          safeNumber(array[0], fallback[0], { min: -1000, max: 1000 }),
          safeNumber(array[1], fallback[1], { min: -1000, max: 1000 }),
          safeNumber(array[2], fallback[2], { min: -1000, max: 1000 }),
        ];
      };
      const size = vector("size", [1, 1, 1]).map((component) => Math.max(0.001, Math.abs(component))) as [number, number, number];
      const position = vector("position", [0, 0, 0]);
      const rotation = vector("rotation", [0, 0, 0]);
      const shape = safeString(part.shape, "box").toLowerCase();
      let geometry: THREE.BufferGeometry;
      if (["cylinder", "pipe"].includes(shape)) {
        geometry = new THREE.CylinderGeometry(size[0] * cellSize * 0.5, size[0] * cellSize * 0.5, size[1] * cellSize, 20);
      } else if (shape === "wedge") {
        const wedge = new THREE.BoxGeometry(size[0] * cellSize, size[1] * cellSize, size[2] * cellSize);
        const positions = wedge.getAttribute("position");
        for (let vertex = 0; vertex < positions.count; vertex += 1) {
          if (positions.getZ(vertex) < 0) positions.setY(vertex, positions.getY(vertex) - size[1] * cellSize * 0.5);
        }
        positions.needsUpdate = true;
        geometry = wedge;
      } else {
        geometry = new THREE.BoxGeometry(size[0] * cellSize, size[1] * cellSize, size[2] * cellSize);
      }
      geometry.rotateX(rotation[0] * Math.PI / 180);
      geometry.rotateY(rotation[1] * Math.PI / 180);
      geometry.rotateZ(rotation[2] * Math.PI / 180);
      geometry.translate(
        baseX + (position[0] + 0.5) * cellSize,
        baseY + (position[1] + size[1] * 0.5) * cellSize,
        baseZ + (position[2] + 0.5) * cellSize,
      );
      add(geometry, partMaterial(part.color, part.opacity), safeString(part.part_id ?? part.id, `part-${index + 1}`));
    }
    return { meshes, materials, geometries };
  }

  if (profileId === "pipe_segment" || primitiveShape === "pipe") {
    const length = dimension("dimensions.length_mm", 1, axis === "y" ? maxHeight : axis === "z" ? maxDepth : maxWidth);
    const diameter = Math.max(
      0.045 * cellSize,
      Math.min(
        Math.max(0.06 * cellSize, Math.min(height, depth)),
        0.86 * cellSize,
      ),
    );
    const geometry = new THREE.CylinderGeometry(diameter * 0.5, diameter * 0.5, length, 20, 1, false);
    if (axis === "x") geometry.rotateZ(Math.PI / 2);
    if (axis === "z") geometry.rotateX(Math.PI / 2);
    geometry.translate(
      baseX + (axis === "x" ? length * 0.5 : cellSize * 0.5),
      baseY + (axis === "y" ? length * 0.5 : cellSize * 0.5),
      baseZ + (axis === "z" ? length * 0.5 : cellSize * 0.5),
    );
    add(geometry, createMaterial(paletteEntry), "pipe");
    return { meshes, materials, geometries };
  }

  if (profileId === "vertical_cylinder" || primitiveShape === "cylinder") {
    const diameter = Math.max(0.08 * cellSize, Math.min(width, depth, ref.dimensions.x * cellSize * 0.94));
    const geometry = new THREE.CylinderGeometry(diameter * 0.5, diameter * 0.5, height, 24, 1, true);
    geometry.translate(baseX + ref.dimensions.x * cellSize * 0.5, baseY + height * 0.5, baseZ + ref.dimensions.z * cellSize * 0.5);
    add(geometry, createMaterial(paletteEntry), "cylinder");
    return { meshes, materials, geometries };
  }

  if (profileId === "conveyor_segment" || primitiveShape === "conveyor") {
    const bodyWidth = axis === "z" ? Math.min(width, 0.72 * cellSize) : Math.min(depth, 0.72 * cellSize);
    const bodyLength = axis === "z" ? depth : width;
    const beltThickness = Math.max(0.055 * cellSize, Math.min(height, 0.18 * cellSize));
    const centerX = baseX + ref.dimensions.x * cellSize * 0.5;
    const centerZ = baseZ + ref.dimensions.z * cellSize * 0.5;
    const belt = new THREE.BoxGeometry(
      axis === "z" ? bodyWidth : bodyLength,
      beltThickness,
      axis === "z" ? bodyLength : Math.min(depth, 0.72 * cellSize),
    );
    belt.translate(centerX, baseY + beltThickness * 1.6, centerZ);
    const beltMaterial = partMaterial("#334155", 1);
    add(belt, beltMaterial, "belt");
    const rollerMaterial = partMaterial("#94a3b8", 1);
    for (const offset of [-0.34, 0, 0.34]) {
      const roller = new THREE.CylinderGeometry(0.075 * cellSize, 0.075 * cellSize, Math.min(depth, 0.74 * cellSize), 16);
      roller.rotateZ(Math.PI / 2);
      if (axis === "z") roller.rotateY(Math.PI / 2);
      roller.translate(
        centerX + (axis === "z" ? 0 : offset * cellSize),
        baseY + beltThickness * 2.15,
        centerZ + (axis === "z" ? offset * cellSize : 0),
      );
      add(roller, rollerMaterial, `roller-${offset}`);
    }
    return { meshes, materials, geometries };
  }

  if (profileId === "stair_run" || primitiveShape === "stairs") {
    const steps = Math.max(2, Math.min(16, Math.round(Math.max(width, depth) / (0.22 * cellSize))));
    const run = axis === "x" ? width : depth;
    const stairWidth = axis === "x" ? depth : width;
    const material = createMaterial(paletteEntry);
    for (let index = 0; index < steps; index += 1) {
      const stepLength = run / steps;
      const stepHeight = height * (index + 1) / steps;
      const geometry = new THREE.BoxGeometry(
        axis === "x" ? stepLength : stairWidth,
        stepHeight,
        axis === "x" ? stairWidth : stepLength,
      );
      geometry.translate(
        baseX + (axis === "x" ? stepLength * (index + 0.5) : ref.dimensions.x * cellSize * 0.5),
        baseY + stepHeight * 0.5,
        baseZ + (axis === "x" ? ref.dimensions.z * cellSize * 0.5 : stepLength * (index + 0.5)),
      );
      add(geometry, material, `step-${index + 1}`);
    }
    return { meshes, materials, geometries };
  }

  if (["block", "half_block", "slab", "wall_segment", "beam", "column"].includes(profileId)) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    geometry.translate(
      baseX + ref.dimensions.x * cellSize * 0.5,
      baseY + height * 0.5,
      baseZ + ref.dimensions.z * cellSize * 0.5,
    );
    add(geometry, createMaterial(paletteEntry), profileId);
    return { meshes, materials, geometries };
  }

  if (profileId === "thin_window") {
    const centerX = baseX + ref.dimensions.x * cellSize * 0.5;
    const centerY = baseY + height * 0.5;
    const centerZ = baseZ + cellSize * 0.5;
    const frame = Math.max(0.045 * cellSize, Math.min(width, height) * 0.085);
    const frameDepth = Math.max(0.055 * cellSize, Math.min(depth, 0.16 * cellSize));
    const frameMaterial = createMaterial(paletteEntry);
    const paneMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x9bdcf2,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0,
      transmission: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pane = new THREE.BoxGeometry(Math.max(frame, width - frame * 2), Math.max(frame, height - frame * 2), Math.max(0.018 * cellSize, frameDepth * 0.22));
    pane.translate(centerX, centerY, centerZ);
    add(pane, paneMaterial, "glass");
    [
      [width, frame, centerX, baseY + frame * 0.5],
      [width, frame, centerX, baseY + height - frame * 0.5],
      [frame, Math.max(frame, height - frame * 2), baseX + (ref.dimensions.x * cellSize - width) * 0.5 + frame * 0.5, centerY],
      [frame, Math.max(frame, height - frame * 2), baseX + (ref.dimensions.x * cellSize + width) * 0.5 - frame * 0.5, centerY],
    ].forEach((entry, index) => {
      const geometry = new THREE.BoxGeometry(entry[0]!, entry[1]!, frameDepth);
      geometry.translate(entry[2]!, entry[3]!, centerZ);
      add(geometry, frameMaterial, `frame-${index}`);
    });
    return { meshes, materials, geometries };
  }

  if (profileId === "hinged_door") {
    const panelDepth = Math.max(0.055 * cellSize, Math.min(depth, 0.18 * cellSize));
    const frameSize = Math.max(0.045 * cellSize, Math.min(width * 0.07, 0.08 * cellSize));
    const frameMaterial = partMaterial("#334155", 1);
    [
      [frameSize, height, baseX + frameSize * 0.5, baseY + height * 0.5],
      [frameSize, height, baseX + width - frameSize * 0.5, baseY + height * 0.5],
      [width, frameSize, baseX + width * 0.5, baseY + height - frameSize * 0.5],
    ].forEach((entry, index) => {
      const frameGeometry = new THREE.BoxGeometry(entry[0]!, entry[1]!, panelDepth * 1.25);
      frameGeometry.translate(entry[2]!, entry[3]!, baseZ + cellSize * 0.5);
      add(frameGeometry, frameMaterial, `door-frame-${index + 1}`);
    });
    const geometry = new THREE.BoxGeometry(width, height, panelDepth);
    geometry.translate(width * 0.5, height * 0.5, 0);
    const open = safeBoolean(interactionState.open, false);
    if (open) geometry.rotateY(-Math.PI / 2);
    geometry.translate(baseX + 0.035 * cellSize, baseY, baseZ + cellSize * 0.5);
    add(geometry, createMaterial(paletteEntry), "door-panel");
    const handle = new THREE.SphereGeometry(Math.max(0.025 * cellSize, frameSize * 0.42), 14, 10);
    handle.translate(width * 0.82, height * 0.52, -panelDepth * 0.62);
    if (open) handle.rotateY(-Math.PI / 2);
    handle.translate(baseX + 0.035 * cellSize, baseY, baseZ + cellSize * 0.5);
    add(handle, partMaterial("#d4af37", 1), "door-handle");
    return { meshes, materials, geometries };
  }

  return { meshes, materials, geometries };
}


export function createSemanticRoomFloorGeometry(
  footprint: Readonly<Record<string, unknown>>,
  fallbackBaseY: number,
  cellSize: number,
): THREE.ShapeGeometry | null {
  const polygons = semanticFootprintPolygonsFromFootprint(footprint);
  if (polygons.length === 0) return null;
  const shapes = polygons.map((points) => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0]![0] * cellSize, -points[0]![1] * cellSize);
    for (const point of points.slice(1)) shape.lineTo(point[0] * cellSize, -point[1] * cellSize);
    shape.closePath();
    return shape;
  });
  const baseY = safeNumber(footprint.baseY, fallbackBaseY, {
    min: -1_000_000,
    max: 1_000_000,
  }) * cellSize;
  const geometry = new THREE.ShapeGeometry(shapes);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, baseY + Math.max(0.018, cellSize * 0.018), 0);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}


export function createSemanticRoomLabel(
  ref: SemanticChunkObjectRef,
  cellSize: number,
): THREE.Sprite | null {
  if (typeof document === "undefined") return null;
  const polygons = semanticFootprintPolygons(ref);
  const points = polygons.flat();
  if (points.length < 3) return null;
  const minX = Math.min(...points.map((point) => point[0]));
  const maxX = Math.max(...points.map((point) => point[0]));
  const minZ = Math.min(...points.map((point) => point[1]));
  const maxZ = Math.max(...points.map((point) => point[1]));
  const label = safeString(ref.metadata.label, "Raum");
  const fallbackArea = Math.max(0, (maxX - minX) * (maxZ - minZ));
  const area = safeNumber(ref.metadata.areaM2, fallbackArea, { min: 0, max: 10_000_000 });
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 176;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(255,255,255,.92)";
  context.strokeStyle = "rgba(21,128,61,.7)";
  context.lineWidth = 5;
  context.beginPath();
  context.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 24);
  context.fill();
  context.stroke();
  context.fillStyle = "#14532d";
  context.font = "700 54px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(label.slice(0, 32), canvas.width / 2, 74);
  context.fillStyle = "#166534";
  context.font = "600 42px system-ui, sans-serif";
  context.fillText(`${area.toFixed(2)} m²`, canvas.width / 2, 132);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  const baseY = safeNumber(ref.footprint.baseY, ref.occupiedCells[0]?.y ?? 0, {
    min: -1_000_000,
    max: 1_000_000,
  });
  sprite.position.set((minX + maxX) * 0.5 * cellSize, (baseY + 0.08) * cellSize, (minZ + maxZ) * 0.5 * cellSize);
  const width = Math.max(2.8, Math.min(7, (maxX - minX) * 0.65)) * cellSize;
  sprite.scale.set(width, width * (canvas.height / canvas.width), 1);
  sprite.renderOrder = 96;
  sprite.userData.semanticRoomLabel = true;
  sprite.userData.objectInstanceId = ref.objectInstanceId;
  return sprite;
}


export function semanticFootprintWithPolygons(
  footprint: Readonly<Record<string, unknown>>,
  polygons: readonly (readonly (readonly [number, number])[])[],
): Readonly<Record<string, unknown>> {
  const coordinates = polygons.map((polygon) => [[...polygon, polygon[0]!]]);
  return polygons.length === 1
    ? { ...footprint, type: "Polygon", coordinates: coordinates[0] }
    : { ...footprint, type: "MultiPolygon", coordinates };
}


export function semanticFootprintsTouch(first: SemanticChunkObjectRef, second: SemanticChunkObjectRef): boolean {
  const firstPolygons = semanticFootprintPolygons(first);
  const secondPolygons = semanticFootprintPolygons(second);
  if (firstPolygons.length === 0 || secondPolygons.length === 0) return false;
  const bounds = (points: readonly (readonly [number, number])[]) => ({
    minX: Math.min(...points.map((point) => point[0])),
    maxX: Math.max(...points.map((point) => point[0])),
    minZ: Math.min(...points.map((point) => point[1])),
    maxZ: Math.max(...points.map((point) => point[1])),
  });
  const tolerance = 0.03;
  return firstPolygons.some((firstPoints) => secondPolygons.some((secondPoints) => {
    const a = bounds(firstPoints);
    const b = bounds(secondPoints);
    return a.minX <= b.maxX + tolerance && a.maxX + tolerance >= b.minX
      && a.minZ <= b.maxZ + tolerance && a.maxZ + tolerance >= b.minZ;
  }));
}


export function coalesceSemanticObjectRefs(refs: readonly SemanticChunkObjectRef[]): readonly SemanticChunkObjectRef[] {
  const result: SemanticChunkObjectRef[] = [];
  for (const ref of refs) {
    const index = ref.mergeKey
      ? result.findIndex((candidate) => candidate.mergeKey === ref.mergeKey
        && candidate.objectTypeId === ref.objectTypeId
        && ref.objectTypeId !== "space_room"
        && ref.objectTypeId !== "planning_build_area"
        && candidate.fillBlockTypeId === ref.fillBlockTypeId
        && semanticFootprintsTouch(candidate, ref))
      : -1;
    if (index < 0) {
      result.push(ref);
      continue;
    }
    const current = result[index]!;
    const polygons = [...semanticFootprintPolygons(current), ...semanticFootprintPolygons(ref)];
    result[index] = {
      ...current,
      objectInstanceId: `${current.objectInstanceId}+${ref.objectInstanceId}`,
      footprint: semanticFootprintWithPolygons(current.footprint, polygons),
      occupiedCells: [...current.occupiedCells, ...ref.occupiedCells],
    };
  }
  return result;
}


export function chunkWithoutSemanticObjectCells(
  chunk: RuntimeChunkContent,
  refs: readonly SemanticChunkObjectRef[],
): RuntimeChunkContent {
  if (refs.length === 0) return chunk;
  const cells = [...chunk.cells];
  for (const ref of coalesceSemanticObjectRefs(refs)) {
    if (ref.metadata.voxelOccupancy === "none") continue;
    for (const position of ref.occupiedCells) {
      const localX = position.x - chunk.chunkX * chunk.chunkSize;
      const localY = position.y - chunk.chunkY * chunk.chunkSize;
      const localZ = position.z - chunk.chunkZ * chunk.chunkSize;
      if (localX < 0 || localY < 0 || localZ < 0
        || localX >= chunk.chunkSize || localY >= chunk.chunkSize || localZ >= chunk.chunkSize) continue;
      cells[localCellIndex(localX, localY, localZ, chunk.chunkSize)] = 0;
    }
  }
  return { ...chunk, cells };
}


export function appendSemanticObjectMeshes(
  record: ChunkMeshRecord,
  chunk: RuntimeChunkContent,
  refs: readonly SemanticChunkObjectRef[],
  workerConstruction?: { groups: readonly PreparedConstructionMeshGroup[]; buffers: readonly ConstructionMeshWorkerBuffer[] },
): ChunkMeshRecord {
  const semanticMeshes: THREE.Mesh[] = [];
  const semanticMaterials: THREE.Material[] = [];
  const semanticGeometries: THREE.BufferGeometry[] = [];
  for (const ref of coalesceSemanticObjectRefs(refs)) {
    if (ref.objectTypeId === "building_facade_source") continue;
    if (ref.primaryChunkKey !== chunk.chunkKey && ref.metadata.renderProfile !== "construction-grid") continue;
    const cellSize = safeNumber(chunk.cellSize, 1, { min: 0.000001, max: 1_000 });
    if (isVplibParametricObjectRef(ref)) {
      const parametric = createParametricObjectMeshes(ref, chunk, cellSize);
      for (const mesh of parametric.meshes) record.group.add(mesh);
      semanticMeshes.push(...parametric.meshes);
      semanticMaterials.push(...parametric.materials);
      semanticGeometries.push(...parametric.geometries);
      continue;
    }
    if (ref.objectTypeId === "building_roof") {
      const roofCalculation = roofCalculationForScene(
        ref.objectInstanceId,
        ref.metadata.roofCalculation,
        chunk.chunkRevision,
      );
      const roof = createRoofCalculationMeshes(roofCalculation, {
        scale: cellSize,
        semanticObjectRef: ref,
        objectInstanceId: ref.objectInstanceId,
      });
      for (const mesh of roof.meshes) record.group.add(mesh);
      semanticMeshes.push(...roof.meshes);
      semanticMaterials.push(...roof.materials);
      semanticGeometries.push(...roof.geometries);
      const settings = normalizeSolarSettings(ref.metadata.solar);
      const solar = createSolarMesh(buildSolarLayout(roofCalculation, settings), settings.module);
      if (solar) {
        solar.scale.setScalar(cellSize);
        solar.userData = { ...roof.meshes[0]?.userData, semanticRoof: true,
          objectInstanceId: ref.objectInstanceId, semanticObjectRef: ref, solarArray: true };
        record.group.add(solar);
        semanticMeshes.push(solar);
        semanticMaterials.push(solar.material as THREE.Material);
        semanticGeometries.push(solar.geometry);
      }
      continue;
    }
    if (ref.metadata.renderProfile === "construction-grid") {
      if (workerConstruction) continue;
      // Runtime refs repeat the complete object's cells in each chunk, but
      // deletion updates only the owning chunk. Render each address in that
      // chunk so a stale copy in the primary chunk cannot resurrect it.
      const cells = survivingConstructionCells(ref.metadata.constructionCells, ref.occupiedCells)
        .filter((cell) => Math.floor(cell.x / chunk.chunkSize) === chunk.chunkX
          && Math.floor(cell.y / chunk.chunkSize) === chunk.chunkY
          && Math.floor(cell.z / chunk.chunkSize) === chunk.chunkZ);
      for (const [blockTypeId, materialCells] of constructionCellMaterialGroups(cells, ref.fillBlockTypeId, Boolean(ref.metadata.lod2BuildingId))) {
        const palette = ref.metadata.lod2BuildingId
          ? { blockTypeId: "lod2_exterior_wall" }
          : chunk.paletteByBlockTypeId.get(blockTypeId) ?? { blockTypeId };
        const material = createMaterial(palette);
        const mesh = createConstructionCellMesh(materialCells, material, cellSize);
        if (mesh) {
          mesh.name = `construction:${ref.objectInstanceId}:${blockTypeId}`;
          mesh.userData.semanticObjectRef = ref;
          mesh.userData.objectInstanceId = ref.objectInstanceId;
          mesh.userData.constructionGrid = true;
          mesh.userData.constructionCells = materialCells;
          record.group.add(mesh);
          semanticMeshes.push(mesh);
          semanticMaterials.push(material);
          semanticGeometries.push(mesh.geometry);
        } else material.dispose();
      }
      continue;
    }
    // Line-brush storeys deliberately persist a semantic object reference and
    // real whole block cells.  The normal chunk mesher is their authoritative
    // renderer so every wall/slab block remains individually targetable and
    // breakable; drawing a second footprint prism here would hide that truth.
    if (ref.metadata.renderProfile === "voxel-only") continue;
    // Older CAD commands rounded footprint.height to occupied voxel layers.
    // Keep their authoritative millimetre height without rewriting the model.
    const cadHeightMm = Number(ref.metadata.heightMm);
    const footprint = ref.metadata.source === "vectoplan-cad" && Number.isFinite(cadHeightMm) && cadHeightMm > 0
      ? { ...ref.footprint, height: cadHeightMm / (cellSize * 1000) }
      : ref.footprint;
    let geometry: THREE.BufferGeometry|null=null;
    if(ref.objectTypeId==="building_stair" && ref.metadata.stairParameters){
      const params={...DEFAULT_STAIR_TOOL_PARAMETERS,...asRecord(ref.metadata.stairParameters)};
      try{
        geometry=stairGeometry(semanticFootprintPolygons(ref)[0]??[],Number(footprint.baseY??0),params,cellSize);
      }catch{ /* Older zones without a fitting flight keep their editable footprint. */ }
    }
    geometry??=createSemanticFootprintGeometry(footprint,ref.occupiedCells[0]?.y??0,cellSize);
    const isPlanningBuildArea = ref.objectTypeId === "planning_build_area";
    const roomGeometry = ref.objectTypeId === "space_room" || isPlanningBuildArea
      ? createSemanticRoomFloorGeometry(ref.footprint, ref.occupiedCells[0]?.y ?? 0, cellSize)
      : null;
    const selectedGeometry = roomGeometry ?? geometry;
    if (!selectedGeometry) continue;
    if (roomGeometry && geometry) geometry.dispose();
    const paletteEntry = chunk.paletteByBlockTypeId.get(ref.fillBlockTypeId) ?? null;
    const glassStair=ref.objectTypeId==="building_stair"&&asRecord(ref.metadata.stairParameters)?.construction==="glass";
    const material = glassStair
      ? new THREE.MeshStandardMaterial({color:0xb1deeb,roughness:.2,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide})
      : ref.objectTypeId === "space_room" || isPlanningBuildArea
      ? new THREE.MeshBasicMaterial({
          color: isPlanningBuildArea ? 0x0f766e : 0x22c55e,
          transparent: true,
          opacity: isPlanningBuildArea ? 0.28 : 0.22,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false,
        })
      : createMaterial(paletteEntry);
    const mesh = new THREE.Mesh(selectedGeometry, material);
    mesh.name = `semantic:${ref.objectInstanceId}`;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.userData.objectInstanceId = ref.objectInstanceId;
    mesh.userData.semanticFootprint = true;
    mesh.userData.semanticRoom = ref.objectTypeId === "space_room";
    mesh.userData.semanticPlanningBuildArea = isPlanningBuildArea;
    mesh.userData.semanticObjectRef = ref;
    mesh.userData.roomType = ref.metadata.roomType;
    mesh.userData.roomLabel = ref.metadata.label;
    record.group.add(mesh);
    if (ref.objectTypeId === "space_room" || isPlanningBuildArea) {
      const label = createSemanticRoomLabel(ref, cellSize);
      if (label) {
        record.group.add(label);
        semanticMaterials.push(label.material);
      }
    }
    semanticMeshes.push(mesh);
    semanticMaterials.push(material);
    semanticGeometries.push(selectedGeometry);
  }
  if (workerConstruction) {
    for (const buffer of workerConstruction.buffers) {
      const group = workerConstruction.groups[buffer.id];
      if (!group) continue;
      const palette = group.ref.metadata.lod2BuildingId ? { blockTypeId: 'lod2_exterior_wall' }
        : chunk.paletteByBlockTypeId.get(group.blockTypeId) ?? { blockTypeId: group.blockTypeId };
      const material = createMaterial(palette);
      const mesh = createConstructionMeshFromWorker(buffer, group, material);
      record.group.add(mesh); semanticMeshes.push(mesh); semanticMaterials.push(material); semanticGeometries.push(mesh.geometry);
    }
  } else removeConstructionMeshInterfaces(semanticMeshes);
  return {
    ...record,
    meshes: [...record.meshes, ...semanticMeshes],
    materials: [...record.materials, ...semanticMaterials],
    geometries: [...record.geometries, ...semanticGeometries],
  };
}


export function createChunkMeshRecordFromWorkerResult(
  chunk: RuntimeChunkContent,
  result: ChunkMeshWorkerResult,
): ChunkMeshRecord {
  const group = new THREE.Group();
  group.name = `chunk:${chunk.chunkKey}`;
  group.userData.chunkKey = chunk.chunkKey;
  group.userData.chunkMeshWorkerBuildMs = result.buildMs;
  const meshes: THREE.Mesh[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  for (const buffers of result.buffers) {
    const entry = chunk.paletteByCellValue.get(buffers.cellValue) ?? null;
    const material = createMaterial(entry);
    material.name = materialKeyForCellValue(buffers.cellValue);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(buffers.positions, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(buffers.normals, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(buffers.uvs, 2));
    geometry.setIndex(new THREE.BufferAttribute(buffers.indices, 1));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `chunk:${chunk.chunkKey}:cell:${buffers.cellValue}`;
    mesh.frustumCulled = true;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.userData.chunkKey = chunk.chunkKey;
    mesh.userData.cellValue = buffers.cellValue;
    mesh.userData.quadCount = buffers.quadCount;
    group.add(mesh);
    meshes.push(mesh);
    materials.push(material);
    geometries.push(geometry);
  }

  group.userData.quadCount = result.quadCount;
  group.userData.triangleCount = result.triangleCount;
  return {
    chunkKey: chunk.chunkKey,
    group,
    meshes,
    materials,
    geometries,
    quadCount: result.quadCount,
    triangleCount: result.triangleCount,
  };
}
