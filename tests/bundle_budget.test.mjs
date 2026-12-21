import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { measureBundle, checkBundleBudget } from '../tools/bundle_budget.mjs';

test('bundle accounting includes shared initial imports once and counts lazy code in total size', () => {
  const temporaryRoot = path.resolve('.tmp-tests');
  mkdirSync(temporaryRoot, { recursive: true });
  const directory = mkdtempSync(path.join(temporaryRoot, 'vectoplan-bundle-'));
  try {
    writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify({
      main: { isEntry: true, file: 'main.js', imports: ['shared', 'shared'], dynamicImports: ['lazy'] },
      shared: { file: 'shared.js', imports: ['main'] }, lazy: { file: 'lazy.js' },
    }));
    for (const name of ['main', 'shared', 'lazy']) writeFileSync(path.join(directory, name + '.js'), name.repeat(100));
    const result = measureBundle(directory);
    assert.ok(result.initialGzipBytes < result.totalGzipBytes);
    assert.equal(result.largestScriptBytes, 600);
    assert.deepEqual(checkBundleBudget(result, result), []);
    assert.match(checkBundleBudget(result, { ...result, initialGzipBytes: 1 }).join(), /exceeds/);
    assert.match(checkBundleBudget(result, {}).join(), /missing/);
    writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify({ main: { isEntry: true, file: '../outside.js' } }));
    assert.throws(() => measureBundle(directory), /outside/);
    writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify({ main: { isEntry: true, file: 'missing.js' } }));
    assert.throws(() => measureBundle(directory), /Missing/);
  } finally {
    assert.ok(path.resolve(directory).startsWith(temporaryRoot + path.sep));
    rmSync(directory, { recursive: true, force: true });
  }
});
