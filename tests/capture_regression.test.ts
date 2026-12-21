import test from 'node:test';
import assert from 'node:assert/strict';
import { compareRenderCaptures } from '../src/frontend/performance/capture_regression';

const fixture = () => ({ projectId: 'p', worldId: 'w', durationMs: 15000, userAgent: 'test-browser', hardwareConcurrency: 8,
  summary: { averageFrameMs: 16, p95FrameMs: 20, p99FrameMs: 25 },
  frames: Array.from({ length: 120 }, () => ({ renderer: { drawingBufferWidth: 800, drawingBufferHeight: 600, pixelRatio: 1 },
    camera: { x: 0, y: 2, z: 0, yaw: 0, pitch: 0 }, world: { loadedChunks: 100, pendingChunkMeshes: 1 }, input: {} })) });

test('repeatable captures fail on tail latency regression even with a faster average', () => {
  const baseline = fixture(), candidate = fixture();
  candidate.summary.averageFrameMs = 10; candidate.summary.p99FrameMs = 40;
  assert.equal(compareRenderCaptures(baseline, candidate).status, 'regression');
  candidate.summary.p99FrameMs = 25;
  assert.equal(compareRenderCaptures(baseline, candidate).status, 'pass');
});

test('smaller scenes, different cameras and resolutions cannot claim a passing performance comparison', () => {
  for (const change of [
    (candidate: any) => candidate.frames.forEach((frame: any) => frame.world.loadedChunks = 20),
    (candidate: any) => candidate.frames[0].camera.x = 10,
    (candidate: any) => candidate.frames[60].camera.y = 230,
    (candidate: any) => candidate.frames[0].renderer.drawingBufferWidth = 400,
    (candidate: any) => candidate.frames[60].renderer.drawingBufferWidth = 400,
    (candidate: any) => candidate.frames[60].camera.x = NaN,
    (candidate: any) => candidate.frames[60] = null,
    (candidate: any) => candidate.durationMs = 3000,
    (candidate: any) => candidate.durationMs = Infinity,
    (candidate: any) => candidate.userAgent = 'different-browser',
    (candidate: any) => candidate.hardwareConcurrency = 4,
    (candidate: any) => candidate.frames.forEach((frame: any) => frame.world.pendingChunkMeshes = 0),
    (candidate: any) => delete candidate.summary,
  ]) {
    const candidate = fixture(); change(candidate);
    assert.equal(compareRenderCaptures(fixture(), { capture: { payload: candidate } }).status, 'incomparable');
  }
});

test('two different camera trips never pass just because both contain movement', () => {
  const baseline = fixture(), candidate = fixture();
  baseline.frames[60].camera.x = 10;
  candidate.frames[60].camera.x = -100;
  assert.equal(compareRenderCaptures(baseline, candidate).status, 'incomparable');
});

test('invalid tolerances cannot silently disable regression detection', () => {
  for (const value of [NaN, Infinity, -1, 2]) assert.throws(() => compareRenderCaptures(fixture(), fixture(), value), RangeError);
  assert.equal(compareRenderCaptures({}, {}).status, 'incomparable');
  const baseline = fixture(); baseline.summary.averageFrameMs = Infinity;
  assert.equal(compareRenderCaptures(baseline, fixture()).status, 'incomparable');
});
