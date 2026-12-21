import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { getChunkCellValue } from "@api/chunk_cell_storage";
import {
  isSolidCellValue,
  type RuntimeChunkContent,
} from "@runtime/world/chunk_content";
import { cellIndexFromLocalCoordinates } from "@runtime/world/chunk_coordinates";
import { terrainCellShape, terrainHeightAt } from "@runtime/world/terrain_surface";
import type { ChunkRegistryHandle } from "@runtime/world/chunk_registry";
import type { EditorLogger } from "@utils/logger";
import { normalizeUnknownError, safeNumber, safeString } from "@utils/safe";
import { nowIsoString } from "@utils/time";
import type { ThreeContextHandle } from "./three_context";
import { createLod2BuildingScene } from "./lod2_building_scene";
import { createTreeScene, treeInstancesFromChunk, type TreeInstance } from "./tree_scene";
import { createRenderBudgetController, type RenderBudgetController } from './render_budget';

const CONTRACT_VERSION = "geodata-overlays.v1" as const;
const SCENE_KIND = "vectoplan-editor-geodata-overlay-scene.v1" as const;
const SNAPSHOT_KIND = "geodata-overlay-scene-snapshot.v1" as const;
const EARTH_GRID_SCHEMA_VERSION = "vectoplan-earth-grid-frame.v1" as const;
const EARTH_GRID_READY_EVENT = "vectoplan-editor:earth-grid-frame-ready" as const;

type PointXZ = readonly [number, number];
type SourceLine = readonly PointXZ[];

interface OverlayStyle {
  readonly color: string;
  readonly opacity: number;
  readonly lineWidth: number;
  readonly surfaceWidth: number;
  readonly verticalOffset: number;
  readonly sampleStep: number;
}

interface OverlayTile {
  readonly sourceSignature: string;
  readonly id: string;
  readonly datasetId: string;
  readonly label: string;
  readonly releaseKey: string;
  readonly tileKey: string;
  readonly renderMode: "surface-lines" | "surface-ribbons" | "water-polygons" | "bridge-decks";
  readonly source: Readonly<Record<string, unknown>>;
  readonly semanticRole: string;
  readonly classificationSource: boolean;
  readonly style: OverlayStyle;
  readonly lines: readonly SourceLine[];
  readonly surfaceWidths: readonly number[];
  readonly heightSamples: readonly SourceLine[];
  readonly decks: readonly BridgeDeck[];
}

interface BridgeDeck {
  readonly id: string;
  readonly corners: SourceLine;
  readonly abutments: SourceLine;
  readonly waterPoint: PointXZ;
}

interface BoundarySegmentXZ {
  readonly start: PointXZ;
  readonly end: PointXZ;
}

interface RoadBoundaryIndex {
  readonly bucketSize: number;
  readonly buckets: ReadonlyMap<string, readonly BoundarySegmentXZ[]>;
}

interface ChunkSurfaceCacheEntry {
  readonly revision: string;
  readonly size: number;
  readonly originX: number;
  readonly originZ: number;
  readonly fallbackTops: Float64Array;
  readonly terrainTops: Float64Array;
}

export interface EarthGridFrameContract {
  readonly schemaVersion: typeof EARTH_GRID_SCHEMA_VERSION;
  readonly horizontalMapping: "vectoplan-periodic-equirectangular";
  readonly mappingVersion: "1";
  readonly axisConvention: "x-east-y-up-z-north";
  readonly worldWidthCells: number;
  readonly worldHeightCells: number;
  readonly metersPerCell: number;
  readonly centralMeridianDegrees: number;
  readonly storageOrigin: Readonly<{ x: number; y: number; z: number }>;
}

export interface GeodataOverlaySceneOptions {
  readonly three?: ThreeContextHandle;
  readonly parent?: THREE.Object3D;
  readonly logger?: EditorLogger;
  readonly autoAttachToThreeChunkGroup?: boolean;
}

export interface GeodataOverlaySceneStats {
  readonly buildingCount: number;
  readonly buildingTriangleCount: number;
  readonly invalidBuildingCount: number;
  readonly overlayCount: number;
  readonly tileCount: number;
  readonly sourceLineCount: number;
  readonly renderedSegmentCount: number;
  readonly surfaceCellCount: number;
  readonly objectCount: number;
}

export interface GeodataOverlaySceneSnapshot {
  readonly kind: typeof SNAPSHOT_KIND;
  readonly status: "created" | "ready" | "syncing" | "degraded" | "disposed";
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly disposedAt: string | null;
  readonly stats: GeodataOverlaySceneStats;
  readonly lastError: Record<string, unknown> | null;
}

export interface GeodataOverlaySceneHandle {
  readonly kind: typeof SCENE_KIND;
  syncFromRegistry(registry: ChunkRegistryHandle, reason?: string): GeodataOverlaySceneStats;
  syncFromRegistryAsync(registry: ChunkRegistryHandle, reason?: string, budget?: RenderBudgetController): Promise<GeodataOverlaySceneStats>;
  getGroup(): THREE.Group;
  getStats(): GeodataOverlaySceneStats;
  getSnapshot(): GeodataOverlaySceneSnapshot;
  suppressTree(objectInstanceId: string): void;
  dispose(reason?: string): void;
}

function now(): string {
  try {
    return nowIsoString();
  } catch {
    return new Date().toISOString();
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function asArray(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

function logDebug(
  logger: EditorLogger | undefined,
  message: string,
  details?: Record<string, unknown>,
): void {
  try {
    logger?.debug?.(message, details);
  } catch {
    // Rendering diagnostics must never break the scene.
  }
}

function logWarn(
  logger: EditorLogger | undefined,
  message: string,
  details?: Record<string, unknown>,
): void {
  try {
    logger?.warn?.(message, details);
  } catch {
    // Rendering diagnostics must never break the scene.
  }
}

function finiteNumber(value: unknown): number | null {
  const converted = Number(value);
  return Number.isFinite(converted) ? converted : null;
}

function parsePoint(value: unknown): PointXZ | null {
  const items = asArray(value);
  if (items.length < 2) return null;
  const x = finiteNumber(items[0]);
  const z = finiteNumber(items[1]);
  return x === null || z === null ? null : [x, z];
}

function parseLines(value: unknown): readonly SourceLine[] {
  const result: SourceLine[] = [];
  for (const rawLine of asArray(value)) {
    const points = asArray(rawLine)
      .map(parsePoint)
      .filter((point): point is PointXZ => point !== null);
    if (points.length >= 2) result.push(points);
  }
  return result;
}

function parseStyle(value: unknown): OverlayStyle {
  const style = asRecord(value) ?? {};
  return {
    color: safeString(style.color, "#ffd54f"),
    opacity: safeNumber(style.opacity, 0.96, { min: 0, max: 1 }),
    lineWidth: safeNumber(style.lineWidth, 1.5, { min: 0.1, max: 20 }),
    surfaceWidth: safeNumber(style.surfaceWidth, 0, { min: 0, max: 64 }),
    verticalOffset: safeNumber(style.verticalOffset, 0.015, { min: 0.001, max: 2 }),
    sampleStep: safeNumber(style.sampleStep, 0.25, { min: 0.05, max: 2 }),
  };
}

function parseOverlayTile(value: unknown): OverlayTile | null {
  const item = asRecord(value);
  if (!item) return null;
  const renderMode = safeString(item.renderMode, "");
  if (renderMode !== "surface-lines" && renderMode !== "surface-ribbons" && renderMode !== "water-polygons" && renderMode !== "bridge-decks") return null;
  const geometry = asRecord(item.geometry);
  if (!geometry || safeString(geometry.dimensions, "") !== "world-xz") return null;
  const id = safeString(item.id, "");
  const datasetId = safeString(item.datasetId, "");
  const tileKey = safeString(item.tileKey, "");
  if (!id || !datasetId || !tileKey) return null;
  const semanticRole = safeString(item.semanticRole, "visual-reference");
  const label = safeString(item.label, id);
  const parcelBoundary = `${id} ${datasetId} ${label} ${semanticRole}`.toLowerCase();
  const parsedStyle = parseStyle(item.style);
  const isWater = semanticRole === 'watercourse' || semanticRole === 'water-area';
  const isParcelBoundary = !isWater && (semanticRole === "parcel-boundary"
    || ["parcel", "cadastr", "cadastre", "flurstueck", "grundstueck", "alkis"].some((token) => parcelBoundary.includes(token)));
  const isStreet = semanticRole === "street-network";
  const style: OverlayStyle = isParcelBoundary
    ? { ...parsedStyle, color: "#1687ff", opacity: Math.max(parsedStyle.opacity, 0.92), lineWidth: Math.max(3, parsedStyle.lineWidth) }
    : isStreet
      ? { ...parsedStyle, color: "#fbfcfd", opacity: 1, surfaceWidth: 6 }
    : parsedStyle;
  const lines = parseLines(geometry.coordinates);
  const rawSurfaceWidths = asArray(geometry.surfaceWidths);
  return {
    sourceSignature: JSON.stringify(item),
    id,
    datasetId,
    label,
    releaseKey: safeString(item.releaseKey, "unknown-release"),
    tileKey,
    renderMode,
    source: asRecord(item.source) ?? {},
    semanticRole: isParcelBoundary ? "parcel-boundary" : semanticRole,
    classificationSource: item.classificationSource === true,
    style,
    lines,
    heightSamples: asArray(geometry.heightSamples).map(value=>parseLines([value])[0]??[]),
    decks: asArray(geometry.decks).flatMap(value => {
      const deck=asRecord(value);
      if(!deck) return [];
      const corners=parseLines([deck.corners])[0],abutments=parseLines([deck.abutments])[0];
      const point=asArray(deck.waterPoint);
      if(corners?.length!==4 || abutments?.length!==2 || point.length!==2
        || !point.every(v=>typeof v==='number'&&Number.isFinite(v))) return [];
      return [{id:safeString(deck.id,''),corners,abutments,waterPoint:point as unknown as PointXZ}];
    }),
    surfaceWidths: lines.map((_, index) => safeNumber(
      rawSurfaceWidths[index],
      style.surfaceWidth,
      { min: 0.1, max: isWater ? 256 : 6 },
    )),
  };
}

function overlayTilesFromChunk(chunk: RuntimeChunkContent): readonly OverlayTile[] {
  const metadata = asRecord(chunk.raw.metadata);
  const contract = asRecord(metadata?.geodataOverlays);
  if (!contract || safeString(contract.schemaVersion, "") !== CONTRACT_VERSION) return [];
  return asArray(contract.items)
    .map(parseOverlayTile)
    .filter((item): item is OverlayTile => item !== null);
}

function earthGridFromChunk(chunk: RuntimeChunkContent): EarthGridFrameContract | null {
  const metadata = asRecord(chunk.raw.metadata);
  const contract = asRecord(metadata?.geodataOverlays);
  const value = asRecord(contract?.earthGrid);
  const storageOrigin = asRecord(value?.storageOrigin);
  if (
    safeString(value?.schemaVersion, "") !== EARTH_GRID_SCHEMA_VERSION
    || safeString(value?.horizontalMapping, "") !== "vectoplan-periodic-equirectangular"
    || safeString(value?.mappingVersion, "") !== "1"
    || safeString(value?.axisConvention, "") !== "x-east-y-up-z-north"
  ) return null;
  const worldWidthCells = finiteNumber(value?.worldWidthCells);
  const worldHeightCells = finiteNumber(value?.worldHeightCells);
  const metersPerCell = finiteNumber(value?.metersPerCell);
  const centralMeridianDegrees = finiteNumber(value?.centralMeridianDegrees);
  const originX = finiteNumber(storageOrigin?.x);
  const originY = finiteNumber(storageOrigin?.y);
  const originZ = finiteNumber(storageOrigin?.z);
  if (
    worldWidthCells === null || worldWidthCells <= 0
    || worldHeightCells === null || worldHeightCells <= 0
    || metersPerCell === null || metersPerCell <= 0
    || centralMeridianDegrees === null
    || originX === null || originY === null || originZ === null
  ) return null;
  return {
    schemaVersion: EARTH_GRID_SCHEMA_VERSION,
    horizontalMapping: "vectoplan-periodic-equirectangular",
    mappingVersion: "1",
    axisConvention: "x-east-y-up-z-north",
    worldWidthCells,
    worldHeightCells,
    metersPerCell,
    centralMeridianDegrees,
    storageOrigin: { x: originX, y: originY, z: originZ },
  };
}

function horizontalCellKey(x: number, z: number): string {
  return `${Math.floor(x)}:${Math.floor(z)}`;
}

function chunkSurfaceRevision(chunk: RuntimeChunkContent): string {
  return [
    chunk.loadedAt,
    chunk.chunkRevision ?? "",
    chunk.chunkVersion ?? "",
    chunk.cells.length,
    chunk.palette.length,
  ].join(":");
}

function isTerrainCellValue(cellValue: number, chunk: RuntimeChunkContent): boolean {
  const entry = chunk.paletteByCellValue.get(cellValue);
  if (!entry) return false;
  const blockTypeId = entry.blockTypeId.toLowerCase();
  const role = safeString(entry.metadata.role, "").toLowerCase();
  const category = safeString(entry.metadata.category, "").toLowerCase();
  return blockTypeId.startsWith("system_terrain")
    || role === "terrain"
    || category === "terrain";
}

function buildChunkSurfaceCacheEntry(chunk: RuntimeChunkContent): ChunkSurfaceCacheEntry {
  const size = chunk.chunkSize;
  const originX = chunk.chunkX * size;
  const originY = chunk.chunkY * size;
  const originZ = chunk.chunkZ * size;
  const columnCount = size * size;
  const fallbackTops = new Float64Array(columnCount);
  const terrainTops = new Float64Array(columnCount);
  fallbackTops.fill(Number.NEGATIVE_INFINITY);
  terrainTops.fill(Number.NEGATIVE_INFINITY);

  for (let localZ = 0; localZ < size; localZ += 1) {
    for (let localX = 0; localX < size; localX += 1) {
      const columnIndex = (localZ * size) + localX;
      for (let localY = size - 1; localY >= 0; localY -= 1) {
        const cellIndex = cellIndexFromLocalCoordinates({ localX, localY, localZ }, size);
        const cellValue = getChunkCellValue(chunk.cells, cellIndex);
        if (!isSolidCellValue(cellValue, chunk)) continue;
        const cut = terrainCellShape(chunk, localX, localY, localZ);
        const topY = cut
          ? Math.min(originY + localY + 1, terrainHeightAt(cut, originX + localX + 0.5, originZ + localZ + 0.5))
          : originY + localY + 1;
        if (topY <= originY + localY) continue;
        // A column without an explicit terrain cell may contain an LoD wall or
        // another raised object.  Using the highest solid cell makes a road
        // climb onto roofs.  The lowest solid top is the conservative ground
        // fallback; an explicit terrain cell still wins below.
        fallbackTops[columnIndex] = Number.isFinite(fallbackTops[columnIndex])
          ? Math.min(fallbackTops[columnIndex], topY)
          : topY;
        if (isTerrainCellValue(cellValue, chunk)) {
          terrainTops[columnIndex] = topY;
          break;
        }
      }
    }
  }

  return {
    revision: chunkSurfaceRevision(chunk),
    size,
    originX,
    originZ,
    fallbackTops,
    terrainTops,
  };
}

/** Immutable surface snapshots share unchanged horizontal chunk columns. The
 * Map interface is retained for the existing parcel-guide readers, without
 * allocating/copying every visible cell whenever one upper chunk arrives. */
class ChunkedSurfaceMap extends Map<string, number> {
  constructor(readonly columns: ReadonlyMap<string, ReadonlyMap<string, number>>, readonly chunkSize: number) { super(); }
  override get size(): number { let count = 0; for (const column of this.columns.values()) count += column.size; return count; }
  override get(key: string): number | undefined {
    const separator = key.indexOf(":");
    const x = Number(key.slice(0, separator)), z = Number(key.slice(separator + 1));
    return this.columns.get(`${Math.floor(x / this.chunkSize)}:${Math.floor(z / this.chunkSize)}`)?.get(key);
  }
  override has(key: string): boolean { return this.get(key) !== undefined; }
  override *entries(): MapIterator<[string, number]> { for (const column of this.columns.values()) yield* column.entries(); }
  override *keys(): MapIterator<string> { for (const column of this.columns.values()) yield* column.keys(); }
  override *values(): MapIterator<number> { for (const column of this.columns.values()) yield* column.values(); }
  override [Symbol.iterator](): MapIterator<[string, number]> { return this.entries(); }
  override forEach(callback: (value: number, key: string, map: Map<string, number>) => void, thisArg?: unknown): void {
    for (const [key, value] of this) callback.call(thisArg, value, key, this);
  }
}

interface SurfaceColumnCacheEntry {
  readonly members: readonly ChunkSurfaceCacheEntry[];
  readonly surface: ReadonlyMap<string, number>;
}

function* buildVisibleSurfaceMap(
  registry: ChunkRegistryHandle,
  visibleChunkKeys: readonly string[],
  chunkSurfaceCache: Map<string, ChunkSurfaceCacheEntry>,
  surfaceColumns: Map<string, SurfaceColumnCacheEntry>,
): Generator<void, ReadonlyMap<string, number>> {
  const membersByColumn = new Map<string, ChunkSurfaceCacheEntry[]>();
  let chunkSize = 16;
  for (const cachedChunkKey of chunkSurfaceCache.keys()) {
    if (!registry.hasChunk(cachedChunkKey)) chunkSurfaceCache.delete(cachedChunkKey);
  }
  for (const chunkKey of visibleChunkKeys) {
    yield;
    const chunk = registry.getChunk(chunkKey);
    if (!chunk) continue;
    chunkSize = chunk.chunkSize;
    const revision = chunkSurfaceRevision(chunk);
    let cached = chunkSurfaceCache.get(chunkKey);
    if (!cached || cached.revision !== revision) {
      cached = buildChunkSurfaceCacheEntry(chunk);
      chunkSurfaceCache.set(chunkKey, cached);
    }
    const key = `${chunk.chunkX}:${chunk.chunkZ}`;
    const members = membersByColumn.get(key) ?? [];
    members.push(cached); membersByColumn.set(key, members);
  }
  for (const key of surfaceColumns.keys()) if (!membersByColumn.has(key)) surfaceColumns.delete(key);
  const columns = new Map<string, ReadonlyMap<string, number>>();
  for (const [key, members] of membersByColumn) {
    yield;
    const previous = surfaceColumns.get(key);
    let surface = previous?.surface;
    if (!previous || members.length !== previous.members.length || members.some((member, index) => member !== previous.members[index])) {
      const next = new Map<string, number>();
      const first = members[0]!;
      for (let localZ = 0; localZ < first.size; localZ++) for (let localX = 0; localX < first.size; localX++) {
        const index = localZ * first.size + localX;
        let fallback = Infinity, terrain = -Infinity;
        for (const member of members) {
          if (Number.isFinite(member.fallbackTops[index])) fallback = Math.min(fallback, member.fallbackTops[index]!);
          terrain = Math.max(terrain, member.terrainTops[index]!);
        }
        const height = Number.isFinite(terrain) ? terrain : fallback;
        if (Number.isFinite(height)) next.set(`${first.originX + localX}:${first.originZ + localZ}`, height);
      }
      // An upper building chunk/revision often changes no ground height at all.
      const same = surface && next.size === surface.size && [...next].every(([cell, height]) => surface!.get(cell) === height);
      if (!same) surface = next;
      surfaceColumns.set(key, { members, surface: surface! });
    }
    columns.set(key, surface!);
  }
  return new ChunkedSurfaceMap(columns, chunkSize);
}

function tileIdentity(tile: OverlayTile): string {
  return `${tile.id}:${tile.datasetId}:${tile.releaseKey}:${tile.tileKey}`;
}

function segmentIdentity(
  overlayId: string,
  start: readonly [number, number, number],
  end: readonly [number, number, number],
): string {
  const first = `${Math.round(start[0] * 1000)}:${Math.round(start[1] * 1000)}:${Math.round(start[2] * 1000)}`;
  const second = `${Math.round(end[0] * 1000)}:${Math.round(end[1] * 1000)}:${Math.round(end[2] * 1000)}`;
  return first <= second
    ? `${overlayId}:${first}:${second}`
    : `${overlayId}:${second}:${first}`;
}

const ROAD_BOUNDARY_BUCKET_SIZE = 8;
const ROAD_BOUNDARY_RAY_EPSILON = 0.02;

function buildRoadBoundaryIndex(tiles: Iterable<OverlayTile>): RoadBoundaryIndex | null {
  const bucketSize = ROAD_BOUNDARY_BUCKET_SIZE;
  const mutable = new Map<string, BoundarySegmentXZ[]>();
  const seen = new Set<string>();
  let segmentCount = 0;
  for (const tile of tiles) {
    if (tile.semanticRole !== "parcel-boundary") continue;
    for (const line of tile.lines) {
      for (let index = 1; index < line.length; index += 1) {
        const start = line[index - 1];
        const end = line[index];
        if (Math.hypot(end[0] - start[0], end[1] - start[1]) <= 1e-8) continue;
        const first = `${Math.round(start[0] * 1000)}:${Math.round(start[1] * 1000)}`;
        const second = `${Math.round(end[0] * 1000)}:${Math.round(end[1] * 1000)}`;
        const identity = first <= second ? `${first}:${second}` : `${second}:${first}`;
        if (seen.has(identity)) continue;
        seen.add(identity);
        const segment = { start, end } satisfies BoundarySegmentXZ;
        const minimumBucketX = Math.floor(Math.min(start[0], end[0]) / bucketSize);
        const maximumBucketX = Math.floor(Math.max(start[0], end[0]) / bucketSize);
        const minimumBucketZ = Math.floor(Math.min(start[1], end[1]) / bucketSize);
        const maximumBucketZ = Math.floor(Math.max(start[1], end[1]) / bucketSize);
        for (let bucketX = minimumBucketX; bucketX <= maximumBucketX; bucketX += 1) {
          for (let bucketZ = minimumBucketZ; bucketZ <= maximumBucketZ; bucketZ += 1) {
            const key = `${bucketX}:${bucketZ}`;
            const bucket = mutable.get(key) ?? [];
            bucket.push(segment);
            mutable.set(key, bucket);
          }
        }
        segmentCount += 1;
      }
    }
  }
  return segmentCount > 0 ? { bucketSize, buckets: mutable } : null;
}

function nearbyRoadBoundaries(
  index: RoadBoundaryIndex,
  x: number,
  z: number,
  radius: number,
): readonly BoundarySegmentXZ[] {
  const result = new Set<BoundarySegmentXZ>();
  const minimumBucketX = Math.floor((x - radius) / index.bucketSize);
  const maximumBucketX = Math.floor((x + radius) / index.bucketSize);
  const minimumBucketZ = Math.floor((z - radius) / index.bucketSize);
  const maximumBucketZ = Math.floor((z + radius) / index.bucketSize);
  for (let bucketX = minimumBucketX; bucketX <= maximumBucketX; bucketX += 1) {
    for (let bucketZ = minimumBucketZ; bucketZ <= maximumBucketZ; bucketZ += 1) {
      for (const segment of index.buckets.get(`${bucketX}:${bucketZ}`) ?? []) result.add(segment);
    }
  }
  return [...result];
}

function rayBoundaryDistance(
  origin: PointXZ,
  direction: PointXZ,
  segment: BoundarySegmentXZ,
  maximumDistance: number,
): number | null {
  const segmentX = segment.end[0] - segment.start[0];
  const segmentZ = segment.end[1] - segment.start[1];
  const denominator = (direction[0] * segmentZ) - (direction[1] * segmentX);
  if (Math.abs(denominator) <= 1e-9) return null;
  const offsetX = segment.start[0] - origin[0];
  const offsetZ = segment.start[1] - origin[1];
  const distance = ((offsetX * segmentZ) - (offsetZ * segmentX)) / denominator;
  const factor = ((offsetX * direction[1]) - (offsetZ * direction[0])) / denominator;
  return distance > ROAD_BOUNDARY_RAY_EPSILON
    && distance <= maximumDistance + 1e-6
    && factor >= -1e-6
    && factor <= 1 + 1e-6
    ? distance
    : null;
}

/**
 * A road ribbon is symmetric around its source line.  Therefore the usable
 * width is twice the closest known parcel boundary in either normal
 * direction, never the sum of both sides (which would spill when the source
 * line is not perfectly centred in its road parcel).
 */
export function constrainedRoadSurfaceWidth(
  nominalWidth: number,
  point: PointXZ,
  tangent: PointXZ,
  boundaryIndex: RoadBoundaryIndex | null,
): number {
  const safeNominal = Math.max(0.1, Math.min(6, nominalWidth));
  if (!boundaryIndex) return safeNominal;
  const tangentLength = Math.hypot(tangent[0], tangent[1]);
  if (tangentLength <= 1e-9) return safeNominal;
  const maximumHalfWidth = safeNominal / 2;
  const normal: PointXZ = [-tangent[1] / tangentLength, tangent[0] / tangentLength];
  const candidates = nearbyRoadBoundaries(boundaryIndex, point[0], point[1], maximumHalfWidth);
  let constrainedHalfWidth = maximumHalfWidth;
  for (const direction of [normal, [-normal[0], -normal[1]] as PointXZ]) {
    for (const segment of candidates) {
      const distance = rayBoundaryDistance(point, direction, segment, maximumHalfWidth);
      if (distance !== null) constrainedHalfWidth = Math.min(constrainedHalfWidth, distance);
    }
  }
  return Math.max(0.1, Math.min(safeNominal, constrainedHalfWidth * 2));
}

function appendDrapedSourceLine(
  positions: number[],
  emittedSegments: Set<string>,
  tile: OverlayTile,
  line: SourceLine,
  surface: ReadonlyMap<string, number>,
): number {
  let emitted = 0;
  for (let lineIndex = 1; lineIndex < line.length; lineIndex += 1) {
    const start = line[lineIndex - 1];
    const end = line[lineIndex];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const distance = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(distance / tile.style.sampleStep));
    let previous: readonly [number, number, number] | null = null;

    for (let index = 0; index <= steps; index += 1) {
      const factor = index / steps;
      const x = start[0] + (dx * factor);
      const z = start[1] + (dz * factor);
      const surfaceY = surface.get(horizontalCellKey(x, z));
      const current: readonly [number, number, number] | null = surfaceY === undefined
        ? null
        : [x, surfaceY + tile.style.verticalOffset, z];

      if (previous && current) {
        const identity = segmentIdentity(tile.id, previous, current);
        if (!emittedSegments.has(identity)) {
          emittedSegments.add(identity);
          positions.push(
            previous[0], previous[1], previous[2],
            current[0], current[1], current[2],
          );
          emitted += 1;
        }
      }
      previous = current;
    }
  }
  return emitted;
}

/** Continuous water height from terrain cell centres; every dependency goes
 * through the existing sampled-column invalidation and cooperative scheduler. */
function waterSurfaceHeight(surface: ReadonlyMap<string, number>, x:number, z:number): number | undefined {
  const fallback=surface.get(horizontalCellKey(x,z));
  if(fallback===undefined) return undefined;
  const x0=Math.floor(x-.5),z0=Math.floor(z-.5),u=x-.5-x0,v=z-.5-z0;
  const values=[[x0,z0],[x0+1,z0],[x0+1,z0+1],[x0,z0+1]].map(([px,pz])=>surface.get(`${px}:${pz}`)??fallback);
  return values[0]*(1-u)*(1-v)+values[1]*u*(1-v)+values[2]*u*v+values[3]*(1-u)*v;
}

function appendWaterTriangle(positions:number[], line:SourceLine, tile:OverlayTile, surface:ReadonlyMap<string,number>, samples?:SourceLine): number {
  if(line.length!==3) return 0;
  const heights=(samples?.length===3?samples:line).map(([x,z])=>waterSurfaceHeight(surface,x,z));
  if(heights.some(value=>value===undefined)) return 0;
  for(let i=0;i<3;i++) positions.push(line[i][0],heights[i]!+tile.style.verticalOffset,line[i][1]);
  return 1;
}

/** A crossing is a visual placeholder, with a level deck spanning both banks.
 * Sampling uses the normal terrain dependency tracker, including missing cells. */
function appendBridgeDeck(positions:number[], deck:BridgeDeck, tile:OverlayTile,
  surface:ReadonlyMap<string,number>, emitted:Set<string>):number {
  const identity=deck.id || JSON.stringify(deck.corners);
  if(emitted.has(identity)) return 0;
  const banks=deck.abutments.map(([x,z])=>waterSurfaceHeight(surface,x,z));
  const water=waterSurfaceHeight(surface,...deck.waterPoint);
  if(banks.some(y=>y===undefined)||water===undefined) return 0;
  const bankCorners=deck.corners.map(([x,z])=>waterSurfaceHeight(surface,x,z)).filter((y):y is number=>y!==undefined);
  const top=Math.max(...banks as number[],...bankCorners,water+2.3)+tile.style.verticalOffset;
  const vertices=[...deck.corners.map(([x,z])=>[x,top,z]),...deck.corners.map(([x,z])=>[x,top-.8,z])];
  const faces=[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],
    [1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]];
  for(const face of faces) for(const index of face) positions.push(...vertices[index]!);
  emitted.add(identity);
  return faces.length;
}

function appendDrapedSourceRibbon(
  positions: number[],
  emittedSegments: Set<string>,
  tile: OverlayTile,
  line: SourceLine,
  surface: ReadonlyMap<string, number>,
  roadBoundaryIndex: RoadBoundaryIndex | null = null,
): number {
  let emitted = 0;
  for (let lineIndex = 1; lineIndex < line.length; lineIndex += 1) {
    const sourceStart = line[lineIndex - 1];
    const sourceEnd = line[lineIndex];
    const sourceDx = sourceEnd[0] - sourceStart[0];
    const sourceDz = sourceEnd[1] - sourceStart[1];
    const sourceDistance = Math.hypot(sourceDx, sourceDz);
    const steps = Math.max(1, Math.ceil(sourceDistance / tile.style.sampleStep));
    let previous: readonly [number, number, number] | null = null;

    for (let index = 0; index <= steps; index += 1) {
      const factor = index / steps;
      const x = sourceStart[0] + (sourceDx * factor);
      const z = sourceStart[1] + (sourceDz * factor);
      const surfaceY = tile.semanticRole==='watercourse' ? waterSurfaceHeight(surface,x,z) : surface.get(horizontalCellKey(x, z));
      const current: readonly [number, number, number] | null = surfaceY === undefined
        ? null
        : [x, surfaceY + tile.style.verticalOffset, z];

      if (previous && current) {
        const identity = segmentIdentity(tile.id, previous, current);
        const dx = current[0] - previous[0];
        const dy = current[1] - previous[1];
        const dz = current[2] - previous[2];
        const distance = Math.hypot(dx, dz);
        // Never stretch a street ribbon vertically over a wall or a missing
        // terrain step. Voxel terrain itself may legitimately move by one
        // metre between samples, hence the deliberately tolerant threshold.
        const plausibleSurfaceStep = Math.abs(dy) <= Math.max(1.5, distance * 2);
        if (!emittedSegments.has(identity) && distance > 1e-6 && plausibleSurfaceStep) {
          emittedSegments.add(identity);
          const effectiveWidth = tile.semanticRole === "street-network"
            ? constrainedRoadSurfaceWidth(
              tile.style.surfaceWidth,
              [(previous[0] + current[0]) / 2, (previous[2] + current[2]) / 2],
              [dx, dz],
              roadBoundaryIndex,
            )
            : tile.style.surfaceWidth;
          const halfWidth = Math.max(0.05, effectiveWidth / 2);
          const normalX = (-dz / distance) * halfWidth;
          const normalZ = (dx / distance) * halfWidth;
          const previousLeft = [previous[0] + normalX, previous[1], previous[2] + normalZ] as const;
          const previousRight = [previous[0] - normalX, previous[1], previous[2] - normalZ] as const;
          const currentLeft = [current[0] + normalX, current[1], current[2] + normalZ] as const;
          const currentRight = [current[0] - normalX, current[1], current[2] - normalZ] as const;
          positions.push(
            ...previousLeft, ...previousRight, ...currentRight,
            ...previousLeft, ...currentRight, ...currentLeft,
          );
          emitted += 1;
        }
      }
      previous = current;
    }
  }
  return emitted;
}

function appendDrapedRibbonCaps(
  positions: number[],
  emittedCaps: Set<string>,
  tile: OverlayTile,
  line: SourceLine,
  surface: ReadonlyMap<string, number>,
  roadBoundaryIndex: RoadBoundaryIndex | null = null,
): void {
  const segmentCount = 12;
  for (const [pointIndex, point] of line.entries()) {
    const surfaceY = tile.semanticRole==='watercourse' ? waterSurfaceHeight(surface,point[0],point[1]) : surface.get(horizontalCellKey(point[0], point[1]));
    if (surfaceY === undefined) continue;
    const centerY = surfaceY + tile.style.verticalOffset;
    const capKey = [
      tile.id,
      Math.round(point[0] * 1000),
      Math.round(centerY * 1000),
      Math.round(point[1] * 1000),
    ].join(":");
    if (emittedCaps.has(capKey)) continue;
    emittedCaps.add(capKey);
    const previous = line[Math.max(0, pointIndex - 1)] ?? point;
    const next = line[Math.min(line.length - 1, pointIndex + 1)] ?? point;
    const effectiveWidth = tile.semanticRole === "street-network"
      ? constrainedRoadSurfaceWidth(
        tile.style.surfaceWidth,
        point,
        [next[0] - previous[0], next[1] - previous[1]],
        roadBoundaryIndex,
      )
      : tile.style.surfaceWidth;
    const radius = Math.max(0.05, effectiveWidth / 2);
    for (let index = 0; index < segmentCount; index += 1) {
      const firstAngle = (index / segmentCount) * Math.PI * 2;
      const secondAngle = ((index + 1) / segmentCount) * Math.PI * 2;
      positions.push(
        point[0], centerY, point[1],
        point[0] + (Math.cos(firstAngle) * radius), centerY,
        point[1] + (Math.sin(firstAngle) * radius),
        point[0] + (Math.cos(secondAngle) * radius), centerY,
        point[1] + (Math.sin(secondAngle) * radius),
      );
    }
  }
}

function disposeObject(object: THREE.Object3D): void {
  try {
    object.traverse((child) => {
      const drawable = child as THREE.Object3D & {
        geometry?: THREE.BufferGeometry;
        material?: THREE.Material | THREE.Material[];
      };
      drawable.geometry?.dispose?.();
      if (Array.isArray(drawable.material)) {
        for (const material of drawable.material) material.dispose();
      } else {
        drawable.material?.dispose?.();
      }
    });
  } catch {
    // Disposal is best effort.
  }
}

function clearGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    group.remove(child);
    disposeObject(child);
  }
}

export function createGeodataOverlayScene(
  options: GeodataOverlaySceneOptions,
): GeodataOverlaySceneHandle {
  const group = new THREE.Group();
  group.name = "vectoplan_geodata_overlay_scene_group";
  group.renderOrder = 50;
  const lineGroup = new THREE.Group();
  group.add(lineGroup);
  const buildings = createLod2BuildingScene(group);
  const trees = createTreeScene(group);
  const logger = options.logger;
  const createdAt = now();
  let updatedAt = createdAt;
  let disposedAt: string | null = null;
  let status: GeodataOverlaySceneSnapshot["status"] = "created";
  let lastError: Record<string, unknown> | null = null;
  let earthGridSignature = "";
  let registrySignature = "";
  let syncGeneration = 0;
  const chunkSurfaceCache = new Map<string, ChunkSurfaceCacheEntry>();
  const surfaceColumns = new Map<string, SurfaceColumnCacheEntry>();
  const overlayChunkCache = new Map<string, { revision: string; tiles: readonly OverlayTile[]; trees: readonly TreeInstance[]; earthGrid: EarthGridFrameContract | null }>();
  const overlayRenderCache = new Map<string, { signature: string; surface: ReadonlyMap<string, number>; sampledColumns: Map<string, Set<string>>; drawables: THREE.Object3D[]; renderedSegmentCount: number }>();
  let stats: GeodataOverlaySceneStats = {
    buildingCount: 0,
    buildingTriangleCount: 0,
    invalidBuildingCount: 0,
    overlayCount: 0,
    tileCount: 0,
    sourceLineCount: 0,
    renderedSegmentCount: 0,
    surfaceCellCount: 0,
    objectCount: 0,
  };

  if (options.autoAttachToThreeChunkGroup ?? true) {
    const parent = options.parent ?? options.three?.getChunkGroup();
    if (!parent) {
      throw new Error("GeodataOverlayScene requires either 'parent' or 'three' when auto-attach is enabled.");
    }
    parent.add(group);
  }
  status = "ready";

  function* prepareFromRegistry(
    registry: ChunkRegistryHandle,
    reason = "registry-sync",
  ): Generator<void, GeodataOverlaySceneStats> {
    if (status === "disposed") return stats;
    const visibleChunkKeys = registry.getVisibleChunkKeys();
    const sourceChunks = new Map(visibleChunkKeys.map(key => [key, registry.getChunk(key)]));
    const snapshotRegistry = {
      getVisibleChunkKeys: () => visibleChunkKeys,
      getChunk: (key: string) => sourceChunks.get(key) ?? null,
      hasChunk: (key: string) => registry.hasChunk(key),
    } as ChunkRegistryHandle;
    const nextRegistrySignature = visibleChunkKeys.map((chunkKey) => {
      const chunk = registry.getChunk(chunkKey);
      return `${chunkKey}@${chunk ? chunkSurfaceRevision(chunk) : "missing"}`;
    }).join("|");
    if (nextRegistrySignature === registrySignature && group.userData.surfaceCellY instanceof Map) {
      logDebug(logger, "Geodata overlay sync skipped because visible chunk content is unchanged.", {
        reason,
        visibleChunkCount: visibleChunkKeys.length,
      });
      return stats;
    }
    status = "syncing";
    try {
      const surface = yield* buildVisibleSurfaceMap(snapshotRegistry, visibleChunkKeys, chunkSurfaceCache, surfaceColumns);
      // Shared, read-only draping truth for parcel selections and any future
      // plan guides.  Keeping it on the overlay group prevents another terrain
      // sampler from slowly diverging from the yellow cadastral lines.
      const tilesByIdentity = new Map<string, OverlayTile>();
      const treeInstances: TreeInstance[] = [];
      let earthGrid: EarthGridFrameContract | null = null;
      for (const chunkKey of visibleChunkKeys) {
        yield;
        const chunk = snapshotRegistry.getChunk(chunkKey);
        if (!chunk) continue;
        let cached = overlayChunkCache.get(chunkKey);
        const revision = chunkSurfaceRevision(chunk);
        if (!cached || cached.revision !== revision) {
          cached = { revision, tiles: overlayTilesFromChunk(chunk), trees: treeInstancesFromChunk(chunk), earthGrid: earthGridFromChunk(chunk) };
          overlayChunkCache.set(chunkKey, cached);
        }
        treeInstances.push(...cached.trees);
        earthGrid ??= cached.earthGrid;
        for (const tile of cached.tiles) {
          tilesByIdentity.set(tileIdentity(tile), tile);
        }
      }

      for (const key of overlayChunkCache.keys()) if (!registry.hasChunk(key)) overlayChunkCache.delete(key);

      const overlays = new Map<string, {
        tile: OverlayTile;
        linePositions: number[];
        ribbonPositions: number[];
        ribbonCasingPositions: number[];
        emitted: Set<string>;
        emittedCasing: Set<string>;
        emittedCaps: Set<string>;
        emittedCasingCaps: Set<string>;
        tileCount: number;
        sourceLineCount: number;
        renderedSegmentCount: number;
      }>();
      const tilesByOverlay = new Map<string, OverlayTile[]>();
      for (const tile of tilesByIdentity.values()) {
        // OSM already renders streets; editable road blocks remain untouched.
        if (tile.semanticRole === "street-network") continue;
        const tiles = tilesByOverlay.get(tile.id) ?? [];
        tiles.push(tile); tilesByOverlay.set(tile.id, tiles);
      }
      const reusedOverlays = new Set<string>();
      const nextRenderDependencies = new Map<string, { signature: string; sampledColumns: Map<string, Set<string>> }>();
      for (const [overlayId, tiles] of tilesByOverlay) {
        const tile = tiles[0]!;
        const signature = tiles.map(item => `${tileIdentity(item)}@${item.sourceSignature}`).join("|");
        const cached = overlayRenderCache.get(overlayId);
        let unchanged = cached?.signature === signature;
        if (unchanged && cached) {
          for (const [columnKey, cells] of cached.sampledColumns) {
            yield;
            if (surface instanceof ChunkedSurfaceMap && cached.surface instanceof ChunkedSurfaceMap
              && surface.columns.get(columnKey) === cached.surface.columns.get(columnKey)) continue;
            for (const cell of cells) if (surface.get(cell) !== cached.surface.get(cell)) { unchanged = false; break; }
            if (!unchanged) break;
          }
        }
        const current = {
          tile, linePositions: [] as number[], ribbonPositions: [] as number[], ribbonCasingPositions: [] as number[],
          emitted: new Set<string>(), emittedCasing: new Set<string>(), emittedCaps: new Set<string>(), emittedCasingCaps: new Set<string>(),
          tileCount: tiles.length, sourceLineCount: tiles.reduce((sum, item) => sum + item.lines.length, 0), renderedSegmentCount: 0,
        };
        if (unchanged && cached) {
          current.renderedSegmentCount = cached.renderedSegmentCount;
          reusedOverlays.add(overlayId); overlays.set(overlayId, current); continue;
        }
        const sampledColumns = new Map<string, Set<string>>();
        const sampledSurface = { get(key: string) {
          const [x, z] = key.split(":").map(Number);
          const columnKey = `${Math.floor(x! / (surface as ChunkedSurfaceMap).chunkSize)}:${Math.floor(z! / (surface as ChunkedSurfaceMap).chunkSize)}`;
          const cells = sampledColumns.get(columnKey) ?? new Set<string>();
          cells.add(key); sampledColumns.set(columnKey, cells);
          return surface.get(key);
        } } as ReadonlyMap<string, number>;
        for (const tile of tiles) {
          if(tile.renderMode==='bridge-decks') {
            for(const deck of tile.decks) {
              yield;
              current.renderedSegmentCount+=appendBridgeDeck(current.ribbonPositions,deck,tile,sampledSurface,current.emitted);
            }
            continue;
          }
          for (const [lineIndex, line] of tile.lines.entries()) {
            yield;
            const lineTile=tile.semanticRole==='watercourse'
              ? {...tile,style:{...tile.style,surfaceWidth:tile.surfaceWidths[lineIndex]??tile.style.surfaceWidth}} : tile;
            current.renderedSegmentCount += tile.renderMode === 'water-polygons'
              ? appendWaterTriangle(current.ribbonPositions,line,tile,sampledSurface,tile.heightSamples[lineIndex])
              : tile.renderMode === "surface-ribbons"
              ? appendDrapedSourceRibbon(current.ribbonPositions, current.emitted, lineTile, line, sampledSurface)
              : appendDrapedSourceLine(current.linePositions, current.emitted, tile, line, sampledSurface);
          }
        }
        overlays.set(overlayId, current);
        nextRenderDependencies.set(overlayId, { signature, sampledColumns });
      }
      // Preparation retains the previous complete presentation. A replacement
      // or removal during a yield must not publish an obsolete draping model.
      for (const [key, chunk] of sourceChunks) if (registry.getChunk(key) !== chunk) {
        status = "ready"; return stats;
      }
      group.userData.surfaceCellY = surface;
      if (earthGrid) {
        group.userData.earthGrid = earthGrid;
        const nextSignature = JSON.stringify(earthGrid);
        if (nextSignature !== earthGridSignature) {
          earthGridSignature = nextSignature;
          try { window.dispatchEvent(new CustomEvent(EARTH_GRID_READY_EVENT, { detail: earthGrid })); }
          catch { /* Also exposed through group.userData. */ }
        }
      }
      group.userData.treeCount = trees.sync(treeInstances);
      for (const id of reusedOverlays) overlayRenderCache.get(id)!.surface = surface;
      // Keep unchanged GPU buffers/materials alive. Only replaced/hidden overlay
      // objects are disposed; a block edit outside these samples does no remesh.
      for (const [id, cached] of overlayRenderCache) {
        if (reusedOverlays.has(id)) continue;
        for (const drawable of cached.drawables) { drawable.removeFromParent(); disposeObject(drawable); }
        overlayRenderCache.delete(id);
      }

      let sourceLineCount = 0;
      let renderedSegmentCount = 0;
      for (const overlay of overlays.values()) {
        sourceLineCount += overlay.sourceLineCount;
        renderedSegmentCount += overlay.renderedSegmentCount;
        if (reusedOverlays.has(overlay.tile.id)) continue;
        const dependency = nextRenderDependencies.get(overlay.tile.id)!;
        const drawables: THREE.Object3D[] = [];
        overlayRenderCache.set(overlay.tile.id, { ...dependency, surface, drawables, renderedSegmentCount: overlay.renderedSegmentCount });
        if (
          overlay.linePositions.length === 0
          && overlay.ribbonPositions.length === 0
          && overlay.ribbonCasingPositions.length === 0
        ) continue;
        if (overlay.ribbonCasingPositions.length > 0) {
          const casingGeometry = new THREE.BufferGeometry();
          casingGeometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(overlay.ribbonCasingPositions, 3),
          );
          casingGeometry.computeBoundingSphere();
          const casing = new THREE.Mesh(
            casingGeometry,
            new THREE.MeshBasicMaterial({
              color: "#cbd2d9",
              transparent: false,
              opacity: 1,
              depthTest: true,
              depthWrite: true,
              toneMapped: false,
              side: THREE.DoubleSide,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1,
            }),
          );
          casing.name = `geodata_overlay_${overlay.tile.id}_casing`;
          casing.renderOrder = 49;
          casing.userData = {
            kind: "geodata-overlay-casing",
            overlayId: overlay.tile.id,
            semanticRole: overlay.tile.semanticRole,
            affectsVoxelState: false,
            affectsCollision: false,
          };
          lineGroup.add(casing); drawables.push(casing);
        }
        const wideParcel = overlay.tile.semanticRole === "parcel-boundary"
          && overlay.tile.renderMode === "surface-lines";
        const geometry = wideParcel
          ? new LineSegmentsGeometry().setPositions(overlay.linePositions)
          : new THREE.BufferGeometry();
        if (!wideParcel) geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(
            overlay.tile.renderMode !== "surface-lines"
              ? overlay.ribbonPositions
              : overlay.linePositions,
            3,
          ),
        );
        geometry.computeBoundingSphere();
        const water=overlay.tile.semanticRole==='watercourse'||overlay.tile.semanticRole==='water-area';
        const bridge=overlay.tile.semanticRole==='bridge-placeholder';
        if(water||bridge) geometry.computeVertexNormals();
        const material = water||bridge ? new THREE.MeshStandardMaterial({color:overlay.tile.style.color,
          roughness:bridge ? .85 : .24,metalness:bridge ? 0 : .12,side:THREE.DoubleSide,depthWrite:true,
          polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}) : overlay.tile.renderMode === "surface-ribbons"
          ? new THREE.MeshBasicMaterial({
            color: overlay.tile.style.color,
            // Opaque road surfaces avoid the dark, blotchy result caused by
            // alpha stacking at intersections and chunk boundaries.
            transparent: overlay.tile.semanticRole === "street-network"
              ? false
              : overlay.tile.style.opacity < 1,
            opacity: overlay.tile.semanticRole === "street-network"
              ? 1
              : overlay.tile.style.opacity,
            depthTest: true,
            depthWrite: overlay.tile.semanticRole === "street-network",
            toneMapped: false,
            side: THREE.DoubleSide,
            polygonOffset: overlay.tile.semanticRole === "street-network",
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2,
          })
          : wideParcel ? new LineMaterial({
            color: overlay.tile.style.color,
            // Screen-space quads already face the camera. The geographic
            // scene reflection reverses mesh culling, not their shader winding.
            side: THREE.DoubleSide,
            linewidth: overlay.tile.style.lineWidth,
            worldUnits: false,
            transparent: overlay.tile.style.opacity < 1,
            opacity: overlay.tile.style.opacity,
            depthTest: true,
            depthWrite: false,
            toneMapped: false,
          }) : new THREE.LineBasicMaterial({
            color: overlay.tile.style.color,
            transparent: overlay.tile.style.opacity < 1,
            opacity: overlay.tile.style.opacity,
            linewidth: overlay.tile.style.lineWidth,
            depthTest: true,
            depthWrite: false,
            toneMapped: false,
          });
        const drawable = overlay.tile.renderMode !== "surface-lines"
          ? new THREE.Mesh(geometry, material)
          : wideParcel
            ? new LineSegments2(geometry as LineSegmentsGeometry, material as LineMaterial)
            : new THREE.LineSegments(geometry, material);
        drawable.name = `geodata_overlay_${overlay.tile.id}`;
        drawable.renderOrder = overlay.tile.semanticRole === "street-network" ? 50 : 51;
        drawable.userData = {
          kind: "geodata-overlay",
          overlayId: overlay.tile.id,
          datasetId: overlay.tile.datasetId,
          releaseKey: overlay.tile.releaseKey,
          semanticRole: overlay.tile.semanticRole,
          classificationSource: overlay.tile.classificationSource,
          source: overlay.tile.source,
          affectsVoxelState: false,
          affectsCollision: false,
        };
        lineGroup.add(drawable); drawables.push(drawable);
      }

      const buildingStats = buildings.sync(snapshotRegistry);
      group.userData.visualLayerResolutions = buildings.getVisualLayerResolutions();
      stats = {
        buildingCount: buildingStats.buildingCount,
        buildingTriangleCount: buildingStats.triangleCount,
        invalidBuildingCount: buildingStats.invalidBuildingCount,
        overlayCount: overlays.size + (buildingStats.buildingCount > 0 ? 1 : 0),
        tileCount: tilesByIdentity.size,
        sourceLineCount,
        renderedSegmentCount,
        surfaceCellCount: surface.size,
        objectCount: lineGroup.children.length + buildingStats.buildingCount,
      };
      updatedAt = now();
      lastError = null;
      registrySignature = nextRegistrySignature;
      status = "ready";
      logDebug(logger, "Geodata overlays synced to visible voxel surface.", {
        reason,
        ...stats,
      });
      return stats;
    } catch (error) {
      lastError = normalizeUnknownError(error);
      status = "degraded";
      updatedAt = now();
      logWarn(logger, "Geodata overlay synchronization failed.", {
        reason,
        error: lastError,
      });
      return stats;
    }
  }

  return {
    kind: SCENE_KIND,
    syncFromRegistry(registry, reason) {
      syncGeneration++;
      const work = prepareFromRegistry(registry, reason);
      let step = work.next(); while (!step.done) step = work.next();
      return step.value;
    },
    async syncFromRegistryAsync(registry, reason, budget = createRenderBudgetController()) {
      const generation = ++syncGeneration, work = prepareFromRegistry(registry, reason);
      try {
        while (generation === syncGeneration && status !== 'disposed') {
          const step = work.next(); if (step.done) return step.value;
          await budget.checkpoint();
        }
        return stats;
      } finally { work.return(stats); }
    },
    suppressTree: (id) => trees.suppress(id),
    getGroup: () => group,
    getStats: () => stats,
    getSnapshot: () => ({
      kind: SNAPSHOT_KIND,
      status,
      createdAt,
      updatedAt,
      disposedAt,
      stats,
      lastError,
    }),
    dispose(reason?: string): void {
      if (status === "disposed") return;
      syncGeneration++;
      buildings.dispose();
      trees.dispose();
      clearGroup(group);
      chunkSurfaceCache.clear();
      surfaceColumns.clear();
      overlayChunkCache.clear();
      overlayRenderCache.clear();
      registrySignature = "";
      delete group.userData.surfaceCellY;
      group.parent?.remove(group);
      disposedAt = now();
      updatedAt = disposedAt;
      status = "disposed";
      logDebug(logger, "Geodata overlay scene disposed.", { reason: reason ?? null });
    },
  };
}
