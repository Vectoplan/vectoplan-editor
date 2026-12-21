import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectSource, checkArchitecture, checkCompilerLock, acceptCompilerLock } from '../tools/performance_contract.mjs';

const policy = { browserEntries: ['main'], compilerEntries: ['compiler'], workerOnly: ['compiler'],
  forbiddenCompilerDependencies: ['commands'], callSites: { Worker: {}, requestAnimationFrame: {} } };
const node = (dependencies = [], source = '') => ({ dependencies, ...inspectSource('fixture.ts', source) });

test('transitive facade imports cannot pull geometry compilers onto the main thread', () => {
  const graph = new Map([['main', node(['facade'])], ['facade', node(['compiler'])], ['compiler', node()]]);
  assert.match(checkArchitecture(graph, policy).join('\n'), /Worker-only/);
});

test('unscanned local dependencies cannot hide compiler or scheduler imports', () => {
  const graph = new Map([['main', node(['unscanned.js'])], ['compiler', node()]]);
  assert.throws(() => checkArchitecture(graph, policy), /Missing contract source: unscanned.js/);
});

test('compiler authority boundary follows transitive dependencies', () => {
  const graph = new Map([['main', node()], ['compiler', node(['helper'])], ['helper', node(['commands'])], ['commands', node()]]);
  assert.match(checkArchitecture(graph, policy).join('\n'), /commands\/state/);
});

test('AST inspection ignores comments and type imports but includes dynamic imports and re-exports', () => {
  const info = inspectSource('test.ts', `
    // import { fake } from './fake'; new Worker('bad');
    import type { Model } from './model';
    import { type Other } from './other';
    export type { Model } from './model';
    export { compile as run } from './compiler';
    import { type Config, run } from './runtime';
    import('./dynamic'); require('./legacy');
    window['requestAnimationFrame'](run); new globalThis.Worker('worker');
  `);
  assert.deepEqual(info.imports, ['./compiler', './runtime', './dynamic', './legacy']);
  assert.deepEqual(info.calls, { Worker: 1, requestAnimationFrame: 1 });
});

test('new schedulers and opaque runtime imports fail closed', () => {
  const graph = new Map([['main', node([], 'requestAnimationFrame(tick); new Worker(url); import(path);')], ['compiler', node()]]);
  const errors = checkArchitecture(graph, policy).join('\n');
  assert.match(errors, /Worker sites/); assert.match(errors, /requestAnimationFrame sites/); assert.match(errors, /non-literal/);
});

test('cache fingerprint cannot be refreshed without increasing the compiler version', () => {
  const recorded = { compilerVersion: 'vectoplan-render-artifact.v6', sha256: 'old' };
  const changed = { ...recorded, sha256: 'new' };
  assert.equal(checkCompilerLock(recorded, recorded).length, 0);
  assert.equal(checkCompilerLock(recorded, changed).length, 1);
  assert.throws(() => acceptCompilerLock(recorded, changed), /strictly newer/);
  assert.throws(() => acceptCompilerLock(recorded, { ...changed, compilerVersion: 'vectoplan-render-artifact.v5' }), /strictly newer/);
  const bumped = { ...changed, compilerVersion: 'vectoplan-render-artifact.v7' };
  assert.equal(acceptCompilerLock(recorded, bumped), bumped);
});
