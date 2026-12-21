import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Worker } from 'node:worker_threads';
import { createPlanningAreaCache } from '../src/frontend/world_edit/systems/line_brush/planning_area_cache';

test('production planning worker preserves all 23 Berlin roof identities and exact input geometry', async () => {
  const source = JSON.parse(gunzipSync(readFileSync('tests/fixtures/berlin-lod2-wu-complete.json.gz')).toString());
  const before = JSON.stringify(source), worker = new Worker(new URL('./planning_area_node_worker.mjs', import.meta.url));
  try {
    const result: any = await new Promise((resolve, reject) => {
      worker.once('message', resolve); worker.once('error', reject);
      worker.postMessage({ buildingId: 'DEBE01YYK00000wu', refs: source.objectRefs });
    });
    assert.equal(result.error, undefined);
    assert.equal(result.value.metadata.contourBuilding.source.roofs.length, 23);
    assert.deepEqual(new Set(result.value.metadata.generatedObjects.map((ref: any) => ref.objectInstanceId)),
      new Set(source.objectRefs.map((ref: any) => ref.objectInstanceId)));
    assert.equal(JSON.stringify(source), before);
    assert.ok(result.bytes > 0);
  } finally { await worker.terminate(); }
});

test('planning discovery prepares only changed buildings and discards obsolete worker results', async () => {
  const ref = (id: string, height: number) => ({ objectInstanceId: id, objectTypeId: 'building_roof',
    metadata: { lod2BuildingId: id, roofCalculation: { height } } });
  const calls: string[] = [];
  let complete: ((value: any) => void) | null = null;
  const cache = createPlanningAreaCache(() => {}, { build: (id) => {
    calls.push(id); return new Promise(resolve => { complete = resolve; });
  }, destroy() {} });
  const finish = async (id: string) => { complete!({ value: { objectInstanceId: id }, bytes: 100 }); await new Promise(resolve => setTimeout(resolve, 0)); };
  const a = ref('a', 1), b = ref('b', 1);
  assert.deepEqual(cache.read([a, b]), []);
  await finish('a'); await finish('b');
  assert.equal(cache.read([a, b]).length, 2); assert.deepEqual(calls, ['a', 'b']);
  const edited = ref('b', 2);
  assert.equal(cache.read([a, edited]).length, 1, 'stale building cannot be edited with old contours');
  assert.deepEqual(calls, ['a', 'b', 'b']);
  cache.read([a]); await finish('stale-b');
  assert.deepEqual(cache.read([a]).map(area => area.objectInstanceId), ['a']);
  assert.equal(cache.snapshot().builds, 2);
  cache.destroy();
});
