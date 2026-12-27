import { createSceneQuery, setExactPresentationRequired, requiresExactPresentation, setPresentationMaterial } from '../src/frontend/scene/query_scene';
import { planningBuildingIdentityAtRay } from '../src/frontend/world_edit/systems/line_brush/building_discovery';
import test from 'node:test';
import { normalizeMaterialAppearance } from '../src/frontend/render/material_appearance_registry';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import * as THREE from 'three';
import { compileChunkRender } from '../src/frontend/render/chunk_render_compiler';
import { encodeRenderArtifact, decodeRenderArtifact } from '../src/frontend/render/render_artifact';
import { restoreRenderArtifact } from '../src/frontend/render/render_artifact_scene';
import { ByteLruCache, createRenderBudgetController } from '../src/frontend/render/render_budget';
import { constructionCellForIntersection } from '../src/frontend/scene/construction_cell_rendering';
import { renderContentKey } from '../src/frontend/render/render_artifact_cache';
import { buildRenderLevels } from '../src/frontend/render/render_lod_compiler';
import { serializeGeometry } from '../src/frontend/render/chunk_render_compiler';
import { createWorldPresentation, screenSpaceError } from '../src/frontend/render/world_presentation';
import { DEFAULT_RENDER_BUDGETS } from '../src/frontend/render/render_budget';
import { createMeshBoundsIndex } from '../src/frontend/scene/mesh_bounds_index';
import { ChunkChangeJournal } from '../src/frontend/runtime/world/chunk_change_journal';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { compileRenderAggregate } from '../src/frontend/render/render_aggregate_compiler';
import { createWorldAggregates } from '../src/frontend/render/world_aggregates';
import { shouldRenderSemanticFootprint } from '../src/frontend/scene/semantic_object_rendering';

function fixture() {
  const cell = { x: 0, y: 0, z: 0, minimumY: .125, maximumY: 2.645, footprintPolygons: [[[.1, 0], [1.1, .2], [.9, 1.2], [0, 1]]] };
  const palette = [{ cellValue: 1, blockTypeId: 'brick', color: '#778899', solid: true }];
  const cells = new Int32Array(4096); cells[0] = 1;
  const refs = [{ objectInstanceId: 'wall-a', primaryChunkKey: '0:0:0', objectTypeId: 'wall', objectKind: 'semantic_footprint',
    objectVariantId: 'default', anchor: { x: 0, y: 0, z: 0 }, dimensions: { x: 1, y: 3, z: 1 }, footprint: {},
    fillBlockTypeId: 'brick', occupiedCells: [{ x: 0, y: 0, z: 0 }], mergeKey: '', metadata: { renderProfile: 'construction-grid', constructionCells: [cell] } }];
  return { chunkKey: '0:0:0', chunkX: 0, chunkY: 0, chunkZ: 0, chunkSize: 16, cellSize: 1, cells,
    boundaries: Object.fromEntries(['negativeX', 'positiveX', 'negativeY', 'positiveY', 'negativeZ', 'positiveZ'].map(key => [key, new Uint8Array(256)])),
    compilation: { snapshot: { kind: 'runtime-chunk-content.v1', projectId: 'test', worldId: 'world', universeId: null,
      chunkKey: '0:0:0', chunkX: 0, chunkY: 0, chunkZ: 0, chunkSize: 16, cellSize: 1, palette, stats: {},
      source: 'snapshot', snapshotId: 'one', chunkRevision: 1, chunkVersion: 'v1', loadedAt: 'today', raw: { metadata: {} } },
      refs, roofs: [], revision: 'one' } } as any;
}

test('library icon keys never resolve as texture requests', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true, value: { location: { href: 'https://editor.test/editor' } },
  });
  try {
    for (const kind of ['library', 'color', 'text']) {
      const material = normalizeMaterialAppearance({ icon: { kind, value: 'vplib-system-terrain' } });
      assert.ok(!material?.textureUrl);
    }
    const asset = normalizeMaterialAppearance({ icon: { kind: 'asset-url', value: '/wood.png' } });
    assert.equal(asset?.textureUrl, 'https://editor.test/wood.png');
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('CAD basement wall survives production filtering and transport with millimetre dimensions', async () => {
  const request = fixture();
  const ref = { ...request.compilation.refs[0], objectInstanceId:'cad-wall', objectTypeId:'building_wall',
    primaryChunkKey:'0:-1:0', anchor:{x:1,y:-1,z:1}, dimensions:{x:5,y:3,z:4},
    footprint:{type:'Polygon',coordinateSpace:'world-cell-xz',baseY:-1,height:3,
      coordinates:[[[1,1],[5,4],[4.781,4.292],[.781,1.292],[1,1]]]},
    occupiedCells:[{x:1,y:-1,z:1},{x:1,y:0,z:1},{x:1,y:1,z:1}],
    metadata:{source:'vectoplan-cad',heightMm:2530,thicknessMm:365} };
  request.compilation.refs = [ref].filter(shouldRenderSemanticFootprint);
  request.cells.fill(0); request.cells[1 + 15 * 16 + 256] = 1;
  Object.assign(request.compilation.snapshot,{chunkKey:'0:-1:0',chunkY:-1});
  const before = JSON.stringify(ref);
  const artifact = compileChunkRender(request.compilation,request.cells,request.boundaries);
  const record = await restoreRenderArtifact(decodeRenderArtifact(encodeRenderArtifact(artifact)),createRenderBudgetController(),1);
  assert.equal(record.meshes.length,1,'coverage cells must not produce an extra coarse wall');
  assert.equal(record.meshes[0].userData.objectInstanceId,'cad-wall');
  const bounds = new THREE.Box3().setFromObject(record.group);
  assert.ok(Math.abs(bounds.min.y + 1) < .00001);
  assert.ok(Math.abs(bounds.max.y - 1.53) < .00001);
  assert.ok(Math.abs(bounds.min.x - .781) < .00001);
  assert.ok(Math.abs(bounds.max.z - 4.292) < .00001);
  assert.equal(JSON.stringify(ref),before,'rendering cannot lift a basement or migrate stored cells');
  Object.assign(request.compilation.snapshot,{chunkKey:'0:0:0',chunkY:0});
  request.cells.fill(0); request.cells[1 + 256] = 1;
  const secondary = compileChunkRender(request.compilation,request.cells,request.boundaries);
  assert.equal(secondary.meshes.length,0,'one exact body, owned by its streamed primary chunk');
  record.geometries.forEach(g=>g.dispose()); record.materials.forEach(m=>m.dispose());
});

test('complete compiler, binary transport and scene restore preserve exact mining identities and variable heights', async () => {
  const request = fixture(), before = JSON.stringify(request.compilation);
  const artifact = compileChunkRender(request.compilation, request.cells, request.boundaries);
  const decoded = decodeRenderArtifact(encodeRenderArtifact(artifact));
  assert.equal(JSON.stringify(request.compilation), before, 'compilation must not mutate the model');
  const record = await restoreRenderArtifact(decoded, createRenderBudgetController(), 1);
  assert.equal(record.meshes.length, 1);
  const mesh = record.meshes[0]; mesh.material.side = THREE.DoubleSide; mesh.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(new THREE.Vector3(-1, 2, .6), new THREE.Vector3(1, 0, 0)).intersectObject(mesh)[0];
  assert.ok(hit, 'the precise tall wall must survive transport');
  assert.deepEqual(constructionCellForIntersection(hit), request.compilation.refs[0].metadata.constructionCells[0]);
  assert.equal(constructionCellForIntersection(hit), mesh.userData.constructionCells[0]);
  assert.equal(mesh.userData.objectInstanceId, 'wall-a');
  assert.equal(mesh.userData.compilationThread, 'worker');
  assert.deepEqual(mesh.geometry.attributes.position.array, artifact.meshes[0].geometry.attributes.position.array);
});

test('full production worker reuses identical content across load times and invalidates edited geometry', async () => {
  const worker = new Worker(new URL('./chunk_mesh_node_worker.mjs', import.meta.url));
  const send = (chunk: any) => new Promise<any>((resolve, reject) => {
    worker.once('message', resolve); worker.once('error', reject); worker.postMessage({ id: 1, chunk });
  });
  try {
    const input = fixture(), first = await send(input);
    assert.ok(first.ok, first.error); assert.ok(first.result.artifact);
    input.compilation.snapshot.loadedAt = 'tomorrow'; input.compilation.revision = 'reload';
    const second = await send(input);
    assert.ok(second.ok, second.error); assert.equal(second.result.cache.hits, 1);
    assert.deepEqual(new Uint8Array(second.result.artifact), new Uint8Array(first.result.artifact));
    input.compilation.refs[0].metadata.constructionCells[0].maximumY = 4;
    const third = await send(input);
    assert.ok(third.ok, third.error); assert.equal(third.result.cache.misses, 2);
    assert.notDeepEqual(new Uint8Array(third.result.artifact), new Uint8Array(first.result.artifact));
  } finally { await worker.terminate(); }
});

test('cache identity includes neighbour visibility and project scope', async () => {
  const input = fixture(), key = await renderContentKey(input);
  input.boundaries.positiveX[0] = 1; assert.notEqual(await renderContentKey(input), key);
  input.boundaries.positiveX[0] = 0; input.compilation.snapshot.projectId = 'other';
  assert.notEqual(await renderContentKey(input), key);
});

test('byte cache evicts least recently used data and rejects oversized allocations', () => {
  const released: string[] = [], cache = new ByteLruCache<string>(10, value => released.push(value));
  cache.set('a', 'a', 4); cache.set('b', 'b', 4); cache.get('a'); cache.set('c', 'c', 4);
  assert.equal(cache.get('b'), undefined); assert.equal(cache.get('a'), 'a'); assert.equal(cache.bytes, 8);
  assert.equal(cache.set('huge', 'huge', 11), false); assert.equal(cache.bytes, 8);
  cache.clear(); assert.equal(cache.bytes, 0); assert.deepEqual(released, ['b', 'c', 'a']);
});

test('truncated and unsupported render buffers are rejected', () => {
  assert.throws(() => decodeRenderArtifact(new ArrayBuffer(3)), /size/);
  const input = fixture(), encoded = encodeRenderArtifact(compileChunkRender(input.compilation, input.cells, input.boundaries));
  assert.throws(() => decodeRenderArtifact(encoded.slice(0, encoded.byteLength - 32)), /buffer|artifact/);
});

test('transport shares repeated semantic metadata and preserves reserved user keys as literal data', () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  const source = { objectId: 'shared-roof', outline: Array.from({ length: 1000 }, (_, x) => [x, 0, x]),
    custom: { $renderReference: 100000, $renderBuffer: 'literal-user-value' } };
  artifact.meshes = Array.from({ length: 20 }, (_, index) => ({ ...artifact.meshes[0], name: String(index), userData: { semanticObjectRef: source } }));
  const encoded = encodeRenderArtifact(artifact), decoded = decodeRenderArtifact(encoded);
  assert.ok(encoded.byteLength < 40000, 'repeated source descriptions are transmitted once');
  assert.equal(decoded.meshes[0].userData.semanticObjectRef, decoded.meshes[19].userData.semanticObjectRef);
  assert.deepEqual(decoded.meshes[0].userData.semanticObjectRef, source);
});

test('visual levels reduce dense geometry and draws without modifying exact source or custom vertex data', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  const plane = new THREE.PlaneGeometry(16, 16, 24, 24), mesh = artifact.meshes[0];
  const material = new THREE.MeshStandardMaterial().toJSON();
  artifact.meshes = [0, 16].map(x => ({ ...mesh, matrix: new THREE.Matrix4().makeTranslation(x, 0, 0).toArray(),
    geometry: serializeGeometry(plane), material, userData: {} }));
  const before = encodeRenderArtifact(artifact);
  await buildRenderLevels(artifact);
  assert.ok(artifact.levels!.length > 1);
  assert.equal(artifact.levels![0].meshes.length, 1, 'compatible draws are combined');
  assert.ok(artifact.levels!.at(-1)!.triangleCount < 2 * 24 * 24 * 2 * .75, 'dense interior geometry is simplified');
  assert.deepEqual(encodeRenderArtifact({ ...artifact, levels: undefined }), before, 'exact query source stays unchanged');
  plane.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(plane.attributes.position.count * 3).fill(.5), 3));
  artifact.meshes = [{ ...mesh, geometry: serializeGeometry(plane), material, userData: {} }]; delete artifact.levels;
  await buildRenderLevels(artifact);
  assert.equal(artifact.levels, undefined, 'unsupported visual attributes must remain exact');
  plane.dispose();
});

test('screen error chooses distant levels, keeps near geometry exact, evicts cold tiles and reloads on camera turns', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  artifact.meshes[0] = { ...artifact.meshes[0], userData: {} };
  await buildRenderLevels(artifact);
  const budget = createRenderBudgetController({ ...DEFAULT_RENDER_BUDGETS, protectedRadius: 10, geometryBytes: 100 });
  const far = await restoreRenderArtifact(artifact, budget, 1), cold = await restoreRenderArtifact(artifact, budget, 1);
  function move(record: any, z: number) {
    for (const candidate of [record, ...(record.group.userData.renderLevels ?? []).map((level: any) => level.record)]) {
      for (const mesh of candidate.meshes) { mesh.position.z = z; mesh.updateMatrix(); }
    }
    record.group.userData.renderBytes = 60;
  }
  move(far, -100); move(cold, 100);
  const records = new Map([['far', far], ['cold', cold]]), wanted = new Set(records.keys()), root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(60, 1, .1, 1000), presentation = createWorldPresentation(budget);
  const evicted: string[] = [], requested: string[] = [];
  presentation.update(0, camera, 1000, root, records, wanted, key => { evicted.push(key); records.delete(key); });
  assert.deepEqual(evicted, ['cold']); assert.equal(presentation.snapshot().proxyTiles, 1);
  assert.equal(presentation.shouldPrepare('cold'), false, 'unrelated loading progress cannot rebuild evicted offscreen data');
  assert.equal(far.group.parent, null, 'exact query geometry is detached from visible proxy');
  camera.lookAt(0, 0, 100);
  presentation.update(200, camera, 1000, root, records, wanted, () => {}, new Set(), key => requested.push(key));
  assert.deepEqual(requested, ['cold'], 'camera turns reload evicted data without crossing a chunk boundary');
  assert.equal(presentation.shouldPrepare('cold'), true);
  camera.position.z = -95; camera.lookAt(0, 0, -100);
  presentation.update(400, camera, 1000, root, records, wanted, () => {});
  assert.equal(far.group.parent, root, 'near view uses exact representation');
  assert.ok(screenSpaceError(.5, 100, 1000, Math.PI / 3) > screenSpaceError(.5, 200, 1000, Math.PI / 3));
});

test('far visual batches retain exact picking, semantic identity and independent edit overrides', async () => {
  const input = fixture();
  input.compilation.refs[0].metadata.lod2BuildingId = 'building-a';
  const artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  const before = encodeRenderArtifact(artifact);
  await buildRenderLevels(artifact);
  assert.ok(artifact.levels?.length, 'semantic objects can use visual batches');
  assert.deepEqual(encodeRenderArtifact({ ...artifact, levels: undefined }), before);
  const budget = createRenderBudgetController(), record = await restoreRenderArtifact(artifact, budget, 1);
  for (const candidate of [record, ...record.group.userData.renderLevels.map((level: any) => level.record)]) {
    for (const mesh of candidate.meshes) { mesh.position.z = -100; mesh.updateMatrix(); }
    candidate.group.updateMatrixWorld(true);
  }
  const scene = new THREE.Scene(), root = new THREE.Group(), overlay = new THREE.Group();
  scene.add(root); root.add(overlay);
  const presentation = createWorldPresentation(budget), camera = new THREE.PerspectiveCamera(60, 1, .1, 1000);
  const records = new Map([['semantic', record]]), wanted = new Set(records.keys());
  const query = createSceneQuery(() => scene, () => root, () => [record.group]);
  const update = (time: number) => presentation.update(time, camera, 1000, root, records, wanted, () => {});
  update(0);
  assert.equal(record.group.parent, null, 'only the visual batch participates in GPU traversal');
  const seen: THREE.Object3D[] = [];
  query.traverse(object => seen.push(object));
  assert.equal(seen.filter(object => object === record.meshes[0]).length, 1);
  assert.ok(seen.includes(overlay), 'geodata and live overlays stay queryable');
  assert.equal(seen.some(object => object.userData.renderOnly), false, 'visual proxies never enter exact picking');
  const ray = new THREE.Raycaster(new THREE.Vector3(-1, 2, -99.4), new THREE.Vector3(1, 0, 0));
  assert.deepEqual(planningBuildingIdentityAtRay(query, ray), { lod2BuildingId: 'building-a' });
  assert.equal(record.meshes[0].userData.objectInstanceId, 'wall-a');
  const mesh = record.meshes[0];
  setExactPresentationRequired(mesh, 'roof-preview', true);
  setExactPresentationRequired(mesh, 'selection', true);
  mesh.visible = false;
  update(200);
  assert.equal(record.group.parent, root, 'an edited far object uses exact presentation immediately');
  assert.equal(planningBuildingIdentityAtRay(query, ray), null, 'hidden source does not obstruct preview picking');
  setExactPresentationRequired(mesh, 'roof-preview', false);
  assert.ok(requiresExactPresentation(mesh), 'one tool cannot release another tool’s pin');
  mesh.visible = true; update(400);
  assert.equal(record.group.parent, root);
  setExactPresentationRequired(mesh, 'selection', false); update(600);
  assert.equal(record.group.parent, null, 'finishing all edits restores the distant batch');
  assert.deepEqual(planningBuildingIdentityAtRay(query, ray), { lod2BuildingId: 'building-a' });
});

test('spatial broad phase preserves exact hit and excludes off-ray geometry', () => {
  const meshes = Array.from({ length: 1000 }, (_, index) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    mesh.position.set(index * 4, 0, -10); mesh.updateMatrixWorld(true); return mesh;
  });
  const raycaster = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, -1), 0, 20);
  const index = createMeshBoundsIndex(meshes), selected = index.query(raycaster.ray, 20);
  assert.equal(selected.length, 1);
  assert.equal(raycaster.intersectObjects(selected)[0].object, raycaster.intersectObjects(meshes)[0].object);
  assert.equal(index.query(raycaster.ray, 5).length, 0);
  for (const mesh of meshes) { mesh.geometry.dispose(); mesh.material.dispose(); }
});

test('camera transitions share an upload budget, retain ready visuals and immediately protect exact edits', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  await buildRenderLevels(artifact);
  const budget = createRenderBudgetController({ ...DEFAULT_RENDER_BUDGETS, presentationTransitionsPerFrame: 1 });
  const records = new Map<string, Awaited<ReturnType<typeof restoreRenderArtifact>>>();
  for (let i = 0; i < 3; i++) {
    const record = await restoreRenderArtifact(artifact, budget, 1);
    for (const candidate of [record, ...record.group.userData.renderLevels.map((level: any) => level.record)]) {
      for (const mesh of candidate.meshes) { mesh.position.z = -100; mesh.updateMatrix(); }
    }
    records.set(`tile-${i}`, record);
  }
  const presentation = createWorldPresentation(budget), root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(60, 1, .1, 1000), wanted = new Set(records.keys());
  camera.position.z = -95; camera.lookAt(0, 0, -100);
  const update = (now: number) => presentation.update(now, camera, 912, root, records, wanted, () => {});
  update(0); assert.equal(root.children.length, 1);
  update(16); assert.equal(root.children.length, 2, 'pending transitions continue before the normal culling interval');
  update(32); assert.equal(root.children.length, 3);
  camera.position.z = 0; camera.lookAt(0, 0, -100);
  update(200);
  assert.equal(root.children.length, 3, 'deferred replacements keep the previous ready representation');
  assert.equal(presentation.snapshot().proxyTiles, 1);
  update(216); update(232);
  assert.equal(presentation.snapshot().proxyTiles, 3);
  for (const record of records.values()) setExactPresentationRequired(record.meshes[0], 'editing', true);
  presentation.invalidate(); update(240);
  for (const record of records.values()) assert.equal(record.group.parent, root, 'an exact edit bypasses visual quality scheduling');
  assert.ok(budget.snapshot().deferredPresentations > 0);
  presentation.clear();
  for (const record of records.values()) {
    for (const candidate of [record, ...record.group.userData.renderLevels.map((level: any) => level.record)]) {
      for (const geometry of candidate.geometries) geometry.dispose();
      for (const material of candidate.materials) material.dispose();
    }
  }
});

test('quality feedback remains active during long streaming, rejects isolated hitches and recovers with hysteresis', () => {
  const budget = createRenderBudgetController();
  for (let i = 0; i < 180; i++) budget.observeFrame(i % 10 === 0 ? 120 : 13.3, true);
  assert.equal(budget.screenError(), DEFAULT_RENDER_BUDGETS.screenErrorPixels);
  for (let i = 0; i < 60; i++) budget.observeFrame(33.3, true);
  assert.ok(budget.screenError() > DEFAULT_RENDER_BUDGETS.screenErrorPixels, 'an active queue cannot indefinitely disable quality control');
  const pressured = budget.screenError();
  for (let i = 0; i < 180; i++) budget.observeFrame(13.3, true);
  assert.equal(budget.screenError(), pressured, 'recovery waits for sustained headroom');
  for (let i = 0; i < 60; i++) budget.observeFrame(13.3, true);
  assert.ok(budget.screenError() < pressured);
});

test('building decoration keeps distant LOD while mixed selection protects exact boundaries', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  artifact.meshes = [artifact.meshes[0], { ...artifact.meshes[0], matrix: new THREE.Matrix4().makeTranslation(2, 0, 0).toArray() }];
  await buildRenderLevels(artifact);
  const budget = createRenderBudgetController(), record = await restoreRenderArtifact(artifact, budget, 1);
  for (const candidate of [record, ...record.group.userData.renderLevels.map((level: any) => level.record)]) {
    for (const mesh of candidate.meshes) { mesh.position.z = -100; mesh.updateMatrix(); }
  }
  const presentation = createWorldPresentation(budget), root = new THREE.Group(), camera = new THREE.PerspectiveCamera(60, 1, .1, 1000);
  const update = (time: number) => presentation.update(time, camera, 1000, root, new Map([['0:0:-7', record]]), new Set(['0:0:-7']), () => {});
  const blue = record.meshes[0].material.clone(); blue.color.setHex(0x3ba7e8);
  setPresentationMaterial(record.meshes[0], 'blue-buildings', blue);
  update(0);
  assert.equal(record.group.parent, root, 'mixed batch never tints an unselected neighbour');
  setPresentationMaterial(record.meshes[1], 'blue-buildings', blue);
  update(200);
  assert.equal(record.group.parent, null, 'uniform decoration no longer disables distant LOD');
  const proxy = record.group.userData.renderLevels[0].record.meshes[0];
  assert.equal(proxy.material.color.getHex(), 0x3ba7e8);
  assert.notEqual(proxy.material, blue, 'tool material lifetime is independent from visual clones');
  setPresentationMaterial(record.meshes[0], 'blue-buildings', null);
  setPresentationMaterial(record.meshes[1], 'blue-buildings', null);
  update(400);
  assert.notEqual(proxy.material.color.getHex(), 0x3ba7e8);
  presentation.clear(); blue.dispose();
});

test('cross-chunk aggregation hands off atomically and discards work made stale by an edit', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  const budget = createRenderBudgetController();
  const first = await restoreRenderArtifact(artifact, budget, 1), second = await restoreRenderArtifact(artifact, budget, 1);
  const candidates = [{ key: '0:0:-7', record: first }, { key: '1:0:-7', record: second }];
  const root = new THREE.Group(); root.add(first.group, second.group);
  let finish: ((buffer: ArrayBuffer | null) => void) | null = null, result: ArrayBuffer | null = null;
  const aggregates = createWorldAggregates(budget, {
    build: async (key, meshes) => {
      const compiled = await compileRenderAggregate(key, meshes);
      assert.ok(compiled); assert.equal(compiled.meshes.length, 1, 'one draw replaces two storage chunks');
      result = encodeRenderArtifact(compiled);
      return new Promise(resolve => { finish = resolve; });
    }, destroy() {},
  });
  const waitFor = async (condition: () => boolean) => {
    for (let attempt = 0; !condition() && attempt < 200; attempt++) await new Promise(resolve => setTimeout(resolve, 5));
    assert.ok(condition(), 'background job must complete within the bounded test wait');
  };
  aggregates.update(0, root, candidates); aggregates.update(600, root, candidates);
  await waitFor(() => !!finish);
  assert.equal(root.children.length, 2, 'current visuals remain until replacement is ready');
  finish!(result); await waitFor(() => !aggregates.snapshot().aggregatePending);
  aggregates.update(800, root, candidates);
  assert.equal(root.children.length, 1); assert.ok(root.children[0].userData.renderAggregate);
  assert.equal(aggregates.snapshot().aggregatedTiles, 2);
  // The world presenter makes current individual choices available first.
  root.add(first.group, second.group);
  aggregates.update(1000, root, [candidates[0]]);
  assert.equal(root.children.length, 2, 'an edit/near transition releases the batch without hiding either tile');
  assert.equal(aggregates.snapshot().aggregateBatches, 0);
  aggregates.clear(); finish = null;
  aggregates.update(1200, root, candidates); aggregates.update(1800, root, candidates);
  await waitFor(() => !!finish);
  aggregates.update(1900, root, [candidates[0]]);
  finish!(result); await waitFor(() => !aggregates.snapshot().aggregatePending);
  assert.equal(aggregates.snapshot().aggregateResidentBytes, 0, 'stale aggregate is never installed or cached');
  aggregates.clear();
});

test('bounded change journal supports independent consumers, replacement, deletion and overflow', () => {
  const journal = new ChunkChangeJournal(3);
  journal.record('a'); journal.record('b'); journal.record('a');
  assert.deepEqual(journal.since(0).keys, ['a', 'b']);
  assert.deepEqual(journal.since(2).keys, ['a']);
  journal.record('c'); assert.equal(journal.since(0).reset, true);
  journal.record(null); assert.equal(journal.since(4).reset, true);
});

test('a full aggregate working set settles without repeated eviction and rebuild, then retries when capacity is freed', async () => {
  const input = fixture(), artifact = compileChunkRender(input.compilation, input.cells, input.boundaries);
  const probe = await compileRenderAggregate('0:0:-7@1|1:0:-7@2', [...artifact.meshes, ...artifact.meshes]);
  assert.ok(probe);
  const budget = createRenderBudgetController({ ...DEFAULT_RENDER_BUDGETS, aggregateBytes: Math.ceil(encodeRenderArtifact(probe).byteLength * 1.25) });
  const candidates = [];
  for (const key of ['0:0:-7', '1:0:-7', '8:0:-7', '9:0:-7']) candidates.push({ key, record: await restoreRenderArtifact(artifact, budget, 1) });
  let builds = 0;
  const root = new THREE.Group(), aggregates = createWorldAggregates(budget, {
    async build(key, meshes) { builds++; const result = await compileRenderAggregate(key, meshes); return result ? encodeRenderArtifact(result) : null; }, destroy() {},
  });
  let now = 0;
  const step = async (members = candidates) => {
    members.forEach(member => root.add(member.record.group));
    aggregates.update(now += 600, root, members);
    for (let i = 0; aggregates.snapshot().aggregatePending && i < 200; i++) await new Promise(resolve => setTimeout(resolve, 2));
    assert.equal(aggregates.snapshot().aggregatePending, false);
  };
  for (let i = 0; i < 8; i++) await step();
  assert.equal(builds, 2, 'each stable region is attempted once while the cache is full');
  assert.equal(aggregates.snapshot().aggregateCapacityDeferred, 1);
  assert.ok(aggregates.snapshot().aggregateResidentBytes <= budget.budgets.aggregateBytes);
  await step(candidates.slice(2)); await step(candidates.slice(2));
  assert.equal(builds, 3, 'free capacity allows the deferred region to be built');
  assert.equal(aggregates.snapshot().aggregatedTiles, 2);
  aggregates.clear();
  for (const { record } of candidates) { record.geometries.forEach(geometry => geometry.dispose()); record.materials.forEach(material => material.dispose()); }
});

test('persistent server compiler uses the worker format and rejects mismatched content identity', async () => {
  const child = spawn(process.execPath, ['build/render_compiler.mjs'], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const input = fixture(), key = await renderContentKey(input);
  const chunk = { ...input, cells: Array.from(input.cells), boundaries: Object.fromEntries(Object.entries(input.boundaries).map(([key, value]: any) => [key, Array.from(value)])) };
  try {
    child.stdin.write(JSON.stringify({ key, chunk }) + '\n');
    const result = JSON.parse((await lines.next()).value!); assert.ok(result.ok, result.error);
    const data = Buffer.from(result.data, 'base64');
    const artifact = decodeRenderArtifact(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
    assert.equal(artifact.meshes[0].userData.objectInstanceId, 'wall-a');
    child.stdin.write(JSON.stringify({ key: '0'.repeat(64), chunk }) + '\n');
    const rejected = JSON.parse((await lines.next()).value!); assert.equal(rejected.ok, false);
    assert.match(rejected.error, /identity/);
  } finally { child.kill(); }
});
