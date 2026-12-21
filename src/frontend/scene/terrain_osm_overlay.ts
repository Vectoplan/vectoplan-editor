import * as THREE from 'three';
import { earthGridLonLatToWorld, earthGridWorldPointToLonLat, type HorizontalEarthGridFrame } from '@utils/earth_grid_coordinates';
import { terrainMapProviderChain, terrainMapTileUrl, type TerrainMapProvider } from './terrain_map_provider';
import { createTerrainMapBridge, loadTerrainRaster, type TerrainMapState } from './terrain_map_bridge';

export interface TerrainOsmOverlayOptions {
  readonly host: HTMLElement;
  readonly scene?: THREE.Scene;
  readonly projectFrame?: HorizontalEarthGridFrame | null;
  readonly getFrame: () => HorizontalEarthGridFrame | null;
  readonly getCamera: () => THREE.PerspectiveCamera | null;
  readonly getMeshes: () => readonly THREE.Mesh[];
  readonly tileUrl?: string;
  readonly provider?: TerrainMapProvider | null;
  readonly rendererUrl?: string;
  readonly projectId?: string;
}
export interface TerrainOsmOverlay { update(): void; destroy(): void; }

// Detail is fixed in world space. Camera movement must never resize an atlas or
// change the geographic scale of an already displayed road or label.
export const TERRAIN_OSM_ZOOM = 19;
const MAX_TEXTURES = 192;
const MAX_CONCURRENT_REQUESTS = 4;

function usableOrigin(lon: number, lat: number): boolean {
  return Math.abs(lon) <= 180 && Math.abs(lat) < 85.05112878 && (Math.abs(lon) >= .01 || Math.abs(lat) >= .01);
}

// Metres at the project origin, matching CAD's WGS84 local east/north scale.
// This is a view transform only. It never writes a guessed survey frame.
export function projectMapFrame(params: URLSearchParams): HorizontalEarthGridFrame | null {
  if (!params.get('lon')?.trim() || !params.get('lat')?.trim()) return null;
  const lon = Number(params.get('lon')), lat = Number(params.get('lat'));
  if (!usableOrigin(lon, lat)) return null;
  const phi = lat * Math.PI / 180, e2 = 6.69437999014e-3;
  const d = Math.sqrt(1 - e2 * Math.sin(phi) ** 2), circumference = 2 * Math.PI * 6378137;
  const worldHeightCells = .5 * circumference * (1 - e2) / d ** 3;
  return { worldWidthCells: circumference * Math.cos(phi) / d, worldHeightCells,
    centralMeridianDegrees: lon, storageOrigin: { x: 0, z: lat * worldHeightCells / 180 } };
}

export function osmTilePoint(longitude: number, latitude: number, zoom: number): readonly [number, number] {
  const lat = Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI / 180;
  return [(longitude + 180) / 360 * 2 ** zoom, (1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2 * 2 ** zoom];
}

export function osmWorldTilePoint(x: number, z: number, frame: HorizontalEarthGridFrame): readonly [number, number] {
  const [longitude, latitude] = earthGridWorldPointToLonLat(x, z, frame);
  return osmTilePoint(longitude, latitude, TERRAIN_OSM_ZOOM);
}

/** Compute local UVs in CPU double precision, before converting to GPU float32.
 * Adding a local point to a millions-of-metres origin inside GLSL quantized the
 * previous overlay and made its labels shimmer and warp as the camera moved.
 */
export function osmGeometryUvs(
  geometry: THREE.BufferGeometry,
  matrixWorld: THREE.Matrix4,
  frame: HorizontalEarthGridFrame,
  origin: readonly [number, number],
): Float32Array {
  const position = geometry.getAttribute('position');
  const uv = new Float32Array(position.count * 2);
  const point = new THREE.Vector3();
  const columns = new Map<number, number>(), rows = new Map<number, number>();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(matrixWorld);
    let x = columns.get(point.x), y = rows.get(point.z);
    if (x === undefined) {
      x = osmWorldTilePoint(point.x, 0, frame)[0] - origin[0];
      columns.set(point.x, x);
    }
    if (y === undefined) {
      y = osmWorldTilePoint(0, point.z, frame)[1] - origin[1];
      rows.set(point.z, y);
    }
    uv[i * 2] = x;
    uv[i * 2 + 1] = y;
  }
  return uv;
}

interface TerrainSource {
  readonly source: THREE.Mesh;
  readonly geometry: THREE.BufferGeometry;
  readonly bounds: THREE.Box3;
  readonly tileKeys: readonly string[];
  readonly overlays: Map<string, THREE.Mesh>;
}
interface MapTile {
  readonly x: number;
  readonly y: number;
  texture?: THREE.Texture;
  material?: THREE.MeshStandardMaterial;
  loading?: boolean;
  retryAt?: number;
  lastUsed: number;
  providerId?: string;
  ground?: THREE.Mesh;
}

export function terrainMapTileMaterial(texture: THREE.Texture, offset: THREE.Vector2): THREE.MeshStandardMaterial {
  // Use the scene's ordinary light, shadows and fog. An unlit map concealed
  // gentle slopes even when the underlying terrain geometry was correct.
  const material = new THREE.MeshStandardMaterial({
    map: texture, roughness: 1, metalness: 0, depthWrite: false,
    // A slope-dependent offset covers low CAD roads at oblique angles.
    // The overlay shares the surface, so one depth unit is sufficient.
    polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.terrainTileOffset = { value: offset };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 terrainMapPoint; varying float terrainUpward;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nterrainMapPoint = uv; terrainUpward = (mat3(modelMatrix) * normal).y;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec2 terrainTileOffset; varying vec2 terrainMapPoint; varying float terrainUpward;')
      .replace('#include <map_fragment>', `
        if (terrainUpward < 0.05) discard;
        vec2 terrainTileUv = terrainMapPoint - terrainTileOffset;
        if (any(lessThan(terrainTileUv, vec2(0.0))) || any(greaterThan(terrainTileUv, vec2(1.0)))) discard;
        // XYZ rows run southward, while the uploaded image uses flipY=true.
        // Keep this georeference; geographic_camera corrects world handedness.
        diffuseColor *= texture2D(map, vec2(terrainTileUv.x, 1.0 - terrainTileUv.y));
      `);
  };
  material.customProgramCacheKey = () => 'terrain-osm-world-tiles.v2';
  return material;
}

/** Always-visible, fixed-detail tiles for loaded terrain in the viewport.
 * Requests use the browser HTTP cache/Referer and are limited to four in flight.
 * Each tile owns its texture: loading neighbours never clears or moves it.
 */
export function createTerrainOsmOverlay(options: TerrainOsmOverlayOptions): TerrainOsmOverlay {
  const providers = terrainMapProviderChain(options.provider, options.tileUrl);
  const attribution = document.createElement('div');
  attribution.className = 'terrain-map-attribution';
  attribution.dataset.editorUiInteractive = 'true';
  attribution.style.cssText = 'position:absolute;right:12px;bottom:10px;z-index:12;pointer-events:auto;color:#214c6b;font:11px system-ui;background:rgba(255,255,255,.85);padding:2px 5px;border-radius:3px';
  options.host.append(attribution);
  attribution.addEventListener('pointerdown', event => event.stopPropagation());
  attribution.addEventListener('wheel', event => event.stopPropagation());
  const primary = providers[0]!;
  function showAttribution(provider: string): void {
    const links: [string, string][] = [];
    if (provider === 'openfreemap') links.push(['OpenFreeMap', 'https://openfreemap.org/'], ['© OpenMapTiles', 'https://www.openmaptiles.org/']);
    else if (provider === 'mapbox') links.push(['© Mapbox', 'https://www.mapbox.com/about/maps']);
    else if (provider !== 'osm' && provider !== 'osm-proxy') links.push([primary.attribution.label, primary.attribution.url]);
    links.push(['© OpenStreetMap', 'https://www.openstreetmap.org/copyright']);
    attribution.replaceChildren();
    for (const [label, href] of links) {
      if (attribution.childNodes.length) attribution.append(' · ');
      const link = document.createElement('a'); link.href = href; link.textContent = label;
      link.target = '_blank'; link.rel = 'noopener'; link.style.color = 'inherit'; attribution.append(link);
    }
  }
  showAttribution(primary.id);

  const sources = new Map<THREE.Mesh, TerrainSource>();
  let lastSourceMeshes: readonly THREE.Mesh[] | null = null;
  const tiles = new Map<string, MapTile>();
  let desiredTiles = new Set<string>();
  let frameKey = '', origin: readonly [number, number] = [0, 0];
  let destroyed = false, lastVisibilityUpdate = -Infinity, activeRequests = 0;
  let generation = 0;
  const frustum = new THREE.Frustum(), projection = new THREE.Matrix4();

  function detachSource(record: TerrainSource): void {
    for (const overlay of record.overlays.values()) overlay.removeFromParent();
    // Position/index buffers belong to the source. Dispose only our private UV
    // geometry after dropping shared attributes, so other tile layers stay live.
    record.geometry.deleteAttribute('position'); record.geometry.deleteAttribute('normal');
    record.geometry.setIndex(null); record.geometry.dispose();
  }

  function clear(): void {
    lastSourceMeshes = null;
    for (const record of sources.values()) detachSource(record);
    sources.clear();
    for (const tile of tiles.values()) {
      tile.ground?.removeFromParent(); tile.ground?.geometry.dispose();
      tile.texture?.dispose(); tile.material?.dispose();
    }
    tiles.clear(); desiredTiles.clear();
    generation++;
  }

  function attachTile(record: TerrainSource, key: string): void {
    if (record.overlays.has(key)) return;
    const tile = tiles.get(key);
    if (!tile?.material) return;
    const overlay = new THREE.Mesh(record.geometry, tile.material);
    overlay.userData.terrainOsmOverlay = true;
    overlay.renderOrder = 3;
    overlay.receiveShadow = record.source.receiveShadow;
    overlay.raycast = () => undefined;
    record.source.add(overlay);
    record.overlays.set(key, overlay);
  }

  function syncSources(frame: HorizontalEarthGridFrame): boolean {
    const nextKey = [frame.worldWidthCells, frame.worldHeightCells, frame.centralMeridianDegrees, frame.storageOrigin.x, frame.storageOrigin.z].join(':');
    let changed = nextKey !== frameKey;
    if (changed) {
      clear(); frameKey = nextKey;
      const point = osmWorldTilePoint(0, 0, frame);
      origin = [Math.floor(point[0]), Math.floor(point[1])];
    }
    const sourceMeshes = options.getMeshes();
    if (sourceMeshes === lastSourceMeshes) return changed;
    lastSourceMeshes = sourceMeshes;
    const live = new Set(sourceMeshes);
    for (const [source, record] of sources) if (!live.has(source)) {
      detachSource(record); sources.delete(source); changed = true;
    }
    for (const source of live) {
      if (sources.has(source) || !source.geometry.getAttribute('position')?.count) continue;
      changed = true;
      source.updateWorldMatrix(true, false);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', source.geometry.getAttribute('position'));
      geometry.setAttribute('normal', source.geometry.getAttribute('normal'));
      geometry.setIndex(source.geometry.index);
      geometry.setAttribute('uv', new THREE.BufferAttribute(osmGeometryUvs(source.geometry, source.matrixWorld, frame, origin), 2));
      geometry.boundingBox = source.geometry.boundingBox?.clone() ?? null;
      geometry.boundingSphere = source.geometry.boundingSphere?.clone() ?? null;
      source.geometry.computeBoundingBox();
      const bounds = source.geometry.boundingBox!.clone().applyMatrix4(source.matrixWorld);
      const [minX, maxY] = osmWorldTilePoint(bounds.min.x, bounds.min.z, frame);
      const [maxX, minY] = osmWorldTilePoint(bounds.max.x, bounds.max.z, frame);
      const tileKeys: string[] = [];
      for (let y = Math.floor(minY); y <= Math.floor(maxY); y++) {
        for (let x = Math.floor(minX); x <= Math.floor(maxX); x++) {
          const key = `${x}/${y}`; tileKeys.push(key);
          if (!tiles.has(key)) tiles.set(key, { x, y, lastUsed: 0 });
        }
      }
      const record = { source, geometry, bounds, tileKeys, overlays: new Map<string, THREE.Mesh>() };
      sources.set(source, record);
      // This runs every animation frame, independently of requests/throttles.
      // A replacement chunk receives its cached map before it is next drawn.
      for (const key of tileKeys) attachTile(record, key);
    }
    return changed;
  }

  function visible(source: THREE.Object3D): boolean {
    for (let object: THREE.Object3D | null = source; object; object = object.parent) if (!object.visible) return false;
    return true;
  }

  // No DGM has been installed yet. Use a small moving window of XYZ tiles
  // on the top of the editor's ground cell, outside picking and collision.
  const tileCount = 2 ** TERRAIN_OSM_ZOOM;
  function corner(x: number, y: number, frame: HorizontalEarthGridFrame) {
    return earthGridLonLatToWorld(x / tileCount * 360 - 180,
      Math.atan(Math.sinh(Math.PI * (1 - 2 * y / tileCount))) * 180 / Math.PI, frame)!;
  }

  function showGround(key: string, tile: MapTile, frame: HorizontalEarthGridFrame): void {
    if (!options.scene || sources.size || !tile.material || !desiredTiles.has(key) || tile.ground) return;
    const [west, north] = corner(tile.x, tile.y, frame);
    const [east, south] = corner(tile.x + 1, tile.y + 1, frame);
    const plane = new THREE.PlaneGeometry(east - west, north - south).rotateX(-Math.PI / 2);
    // Plane u,v increase towards east and south for this rotation.
    const uv = plane.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + tile.x - origin[0], uv.getY(i) + tile.y - origin[1]);
    const mesh = tile.ground = new THREE.Mesh(plane, tile.material);
    mesh.position.set((west + east) / 2, 1, (north + south) / 2);
    mesh.userData.terrainOsmOverlay = true;
    mesh.renderOrder = 3; mesh.receiveShadow = true; mesh.raycast = () => undefined;
    options.scene.add(mesh);
  }

  function updateVisibleTiles(camera: THREE.PerspectiveCamera, frame: HorizontalEarthGridFrame): void {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const candidates = new Map<string, number>();
    const center = new THREE.Vector3();
    if (!sources.size && options.scene) {
      const dir = camera.getWorldDirection(new THREE.Vector3());
      const target = center.copy(camera.position);
      if (dir.y < -.25) target.addScaledVector(dir, Math.max(0, (1 - target.y) / dir.y));
      const [cx, cy] = osmWorldTilePoint(target.x, target.z, frame);
      for (let y = Math.floor(cy) - 2; y <= Math.floor(cy) + 2; y++) {
        for (let x = Math.floor(cx) - 2; x <= Math.floor(cx) + 2; x++) {
          if (x < 0 || y < 0 || x >= tileCount || y >= tileCount) continue;
          const [west, north] = corner(x, y, frame), [east, south] = corner(x + 1, y + 1, frame);
          if (!frustum.intersectsBox(new THREE.Box3(new THREE.Vector3(west, 1, south), new THREE.Vector3(east, 1, north)))) continue;
          const key = x + '/' + y;
          candidates.set(key, (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2);
          if (!tiles.has(key)) tiles.set(key, { x, y, lastUsed: 0 });
        }
      }
    }
    for (const record of sources.values()) {
      if (!visible(record.source) || !frustum.intersectsBox(record.bounds)) continue;
      const distance = record.bounds.getCenter(center).distanceToSquared(camera.position);
      for (const key of record.tileKeys) candidates.set(key, Math.min(candidates.get(key) ?? Infinity, distance));
    }
    desiredTiles = new Set([...candidates].sort((a, b) => a[1] - b[1]).slice(0, MAX_TEXTURES).map(([key]) => key));
    const now = performance.now();
    for (const [key, tile] of tiles) {
      if (tile.ground && (sources.size || !desiredTiles.has(key))) {
        tile.ground.removeFromParent(); tile.ground.geometry.dispose(); tile.ground = undefined;
      }
      if (!sources.size && !desiredTiles.has(key) && !tile.texture && !tile.loading) tiles.delete(key);
    }
    for (const key of desiredTiles) {
      const tile = tiles.get(key)!;
      tile.lastUsed = now;
      showGround(key, tile, frame);
    }
    const cached = [...tiles].filter(([, tile]) => tile.texture);
    const unused = cached.filter(([key]) => !desiredTiles.has(key)).sort((a, b) => a[1].lastUsed - b[1].lastUsed);
    for (let i = 0; i < cached.length - MAX_TEXTURES && i < unused.length; i++) {
      const [key, tile] = unused[i];
      for (const record of sources.values()) {
        record.overlays.get(key)?.removeFromParent(); record.overlays.delete(key);
      }
      tile.texture?.dispose(); tile.material?.dispose();
      tile.texture = undefined; tile.material = undefined;
    }
  }

  function updateStatus(): void {
    attribution.dataset.primaryProvider = options.rendererUrl ? 'openlayer' : primary.id;
    attribution.dataset.activeProviders = [...new Set([...desiredTiles].map(key => tiles.get(key)?.providerId).filter(Boolean))].join(',');
    attribution.dataset.loadedTiles = String([...desiredTiles].filter(key => tiles.get(key)?.texture).length);
    attribution.dataset.requestedTiles = String(desiredTiles.size);
    attribution.dataset.tileZoom = String(TERRAIN_OSM_ZOOM);
    attribution.dataset.overlayMeshes = String(sources.size
      ? [...sources.values()].reduce((sum, record) => sum + record.overlays.size, 0)
      : [...desiredTiles].filter(key => tiles.get(key)?.ground).length);
    attribution.dataset.state = !desiredTiles.size ? 'empty'
      : [...desiredTiles].some(key => !tiles.get(key)?.texture) ? activeRequests ? 'loading' : 'partial'
      : 'ready';
  }

  async function requestTile(key: string, tile: MapTile): Promise<void> {
    tile.loading = true; activeRequests++;
    const current = generation;
    try {
      let image: HTMLCanvasElement | HTMLImageElement | undefined, providerId = '';
      if (bridge) {
        const result = await bridge.tile(TERRAIN_OSM_ZOOM, tile.x, tile.y);
        image = result.image; providerId = result.provider;
      } else {
        for (const provider of providers) {
          try {
            image = await loadTerrainRaster(terrainMapTileUrl(provider, TERRAIN_OSM_ZOOM, tile.x, tile.y));
            providerId = provider.id; break;
          } catch { if (destroyed || generation !== current) return; }
        }
      }
      if (destroyed || generation !== current) return;
      if (!image) throw new Error('Map tile unavailable');
      const texture = new THREE.Texture(image); texture.colorSpace = THREE.SRGBColorSpace;
      texture.flipY = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true; texture.anisotropy = 8; texture.needsUpdate = true;
      tile.texture = texture; tile.providerId = providerId;
      tile.material = terrainMapTileMaterial(texture, new THREE.Vector2(tile.x - origin[0], tile.y - origin[1]));
      for (const record of sources.values()) if (record.tileKeys.includes(key)) attachTile(record, key);
      if (activeFrame) showGround(key, tile, activeFrame);
    } catch {
      if (!destroyed && generation === current) tile.retryAt = performance.now() + 30000;
    } finally {
      activeRequests--; tile.loading = false;
      if (!destroyed) { pump(); updateStatus(); }
    }
  }

  function pump(): void {
    if (destroyed) return;
    for (const key of desiredTiles) {
      if (activeRequests >= MAX_CONCURRENT_REQUESTS) break;
      const tile = tiles.get(key);
      if (tile && !tile.texture && !tile.loading && (tile.retryAt ?? 0) <= performance.now()) requestTile(key, tile);
    }
  }

  let activeFrame: HorizontalEarthGridFrame | null = null;
  function update(): void {
    if (destroyed) return;
    const grid = options.getFrame(), camera = options.getCamera();
    const frame = activeFrame = grid && usableOrigin(...earthGridWorldPointToLonLat(0, 0, grid))
      ? grid : options.projectFrame ?? null;
    if (!frame || !camera) {
      if (frameKey) { clear(); frameKey = ''; updateStatus(); }
      attribution.dataset.state = 'waiting-for-reference'; return;
    }
    const changed = syncSources(frame);
    if (changed || performance.now() - lastVisibilityUpdate >= 250) {
      lastVisibilityUpdate = performance.now(); updateVisibleTiles(camera, frame); pump(); updateStatus();
    }
  }

  const bridge = options.rendererUrl ? createTerrainMapBridge(options.rendererUrl, (state: TerrainMapState) => {
    if (destroyed) return;
    // Provider/theme changes replace the complete texture generation; late
    // results may never repaint the old design over the new one.
    if (attribution.dataset.designId) clear();
    lastVisibilityUpdate = -Infinity;
    attribution.dataset.designId = state.designId;
    attribution.dataset.provider = state.provider;
    showAttribution(state.provider);
    update();
  }, { fallbackToOsm:false, projectId: new URLSearchParams(location.search).get("app_project_public_id") || options.projectId }) : null;
  update();
  return { update, destroy() { destroyed = true; bridge?.destroy(); clear(); attribution.remove(); } };
}
