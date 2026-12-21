import test from 'node:test';
import assert from 'node:assert/strict';
import { ByteLruCache, createRenderBudgetController, DEFAULT_RENDER_BUDGETS } from '../src/frontend/render/render_budget';

function fixture() {
  let now = 0;
  const waits: { milliseconds: number; resume: () => void }[] = [];
  const budget = createRenderBudgetController({ ...DEFAULT_RENDER_BUDGETS, targetFrameMs: 10, installBytesPerFrame: 10 }, {
    now: () => now,
    wait: milliseconds => new Promise(resolve => waits.push({ milliseconds, resume: () => { now += milliseconds; resolve(); } })),
  });
  return { budget, waits, now: () => now };
}
const flush = () => new Promise<void>(resolve => setImmediate(resolve));

test('concurrent chunk and aggregate admissions cannot overtake a shared installation window', async () => {
  const f = fixture(), accepted: number[] = [];
  const jobs = [10, 6, 6, 4].map(bytes => f.budget.admitInstall(bytes).then(() => accepted.push(f.now())));
  await flush();
  assert.deepEqual(accepted, [0]);
  assert.equal(f.waits.length, 1, 'only the FIFO head may wait for the next window');
  f.waits.shift()!.resume(); await flush();
  assert.deepEqual(accepted, [0, 10]);
  assert.equal(f.budget.snapshot().installedBytes, 6);
  f.waits.shift()!.resume(); await Promise.all(jobs);
  assert.deepEqual(accepted, [0, 10, 20, 20]);
  assert.equal(f.budget.snapshot().installedBytes, 10);
  assert.equal(f.budget.snapshot().pendingInstalls, 0);
});

test('an oversized artifact makes progress alone and every exception is counted', async () => {
  const f = fixture();
  await f.budget.admitInstall(20);
  const next = f.budget.admitInstall(1);
  await flush(); assert.equal(f.waits.length, 1);
  f.waits.shift()!.resume(); await next;
  assert.equal(f.budget.snapshot().oversizedInstalls, 1);
  f.budget.admitPresentation(0, 1, true);
  assert.equal(f.budget.snapshot().urgentPresentations, 1);
});

test('invalid inputs cannot poison byte counters or bypass immutable budgets', async () => {
  const settings = { ...DEFAULT_RENDER_BUDGETS }, budget = createRenderBudgetController(settings);
  settings.installBytesPerFrame = Infinity;
  assert.equal(budget.budgets.installBytesPerFrame, DEFAULT_RENDER_BUDGETS.installBytesPerFrame);
  assert.ok(Object.isFrozen(budget.budgets));
  for (const value of [NaN, Infinity, -1, .5, Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(budget.admitInstall(value), RangeError);
    assert.throws(() => budget.admitPresentation(0, value), RangeError);
    assert.throws(() => createRenderBudgetController({ ...DEFAULT_RENDER_BUDGETS, maxPendingBuilds: value }), RangeError);
  }
  assert.equal(budget.snapshot().pendingInstalls, 0);
  await budget.admitInstall(1);
  assert.equal(budget.snapshot().installedBytes, 1);
});

test('installation admission itself is bounded and remains usable after overflow', async () => {
  const f = fixture(), jobs: Promise<void>[] = [];
  for (let i = 0; i < DEFAULT_RENDER_BUDGETS.maxPendingBuilds; i++) jobs.push(f.budget.admitInstall(0));
  await assert.rejects(f.budget.admitInstall(1), /queue is full/);
  await Promise.all(jobs);
  await f.budget.admitInstall(1);
  assert.equal(f.budget.snapshot().pendingInstalls, 0);
});

test('invalid replacement preserves a good cache entry and sustained severe stalls reduce detail', () => {
  const released: string[] = [], cache = new ByteLruCache<string>(10, value => released.push(value));
  cache.set('key', 'good', 8);
  for (const bytes of [NaN, Infinity, -1, .5, 11]) assert.equal(cache.set('key', 'bad', bytes), false);
  assert.equal(cache.get('key'), 'good'); assert.equal(cache.bytes, 8); assert.deepEqual(released, []);
  for (const limit of [NaN, Infinity, -1, .5]) assert.throws(() => new ByteLruCache(limit), RangeError);
  const budget = createRenderBudgetController();
  for (let i = 0; i < 60; i++) budget.observeFrame(500);
  assert.ok(budget.screenError() > DEFAULT_RENDER_BUDGETS.screenErrorPixels);
});
