import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

export function measureBundle(directory) {
  const root = path.resolve(directory), manifest = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const asset = name => {
    const resolved = path.resolve(root, name);
    if (!resolved.startsWith(root + path.sep)) throw new Error(`Asset outside build directory: ${name}`);
    return resolved;
  };
  const initial = new Set(), visited = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const entry = manifest[key];
    if (!entry?.file) throw new Error(`Missing manifest entry: ${key}`);
    initial.add(asset(entry.file));
    for (const css of entry.css ?? []) initial.add(asset(css));
    for (const dependency of entry.imports ?? []) visit(dependency);
  }
  const entries = Object.keys(manifest).filter(key => manifest[key].isEntry);
  if (!entries.length) throw new Error('Build manifest has no browser entry');
  entries.forEach(visit);
  function walk(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
      const file = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(file) : /\.(js|css)$/.test(file) ? [file] : [];
    });
  }
  const sizes = new Map(walk(root).map(file => {
    const data = readFileSync(file);
    return [file, { raw: data.byteLength, gzip: gzipSync(data, { level: 9 }).byteLength }];
  }));
  for (const file of initial) if (!sizes.has(file)) throw new Error(`Missing build asset: ${file}`);
  return {
    initialGzipBytes: [...initial].reduce((sum, file) => sum + sizes.get(file).gzip, 0),
    totalGzipBytes: [...sizes.values()].reduce((sum, value) => sum + value.gzip, 0),
    largestScriptBytes: Math.max(0, ...[...sizes].filter(([file]) => file.endsWith('.js')).map(([, value]) => value.raw)),
  };
}

export function checkBundleBudget(measured, limits) {
  const errors = [];
  for (const [name, value] of Object.entries(measured)) {
    if (!Number.isSafeInteger(limits[name]) || limits[name] <= 0) errors.push(`Invalid or missing bundle limit: ${name}`);
    else if (value > limits[name]) errors.push(`${name}: ${value} exceeds ${limits[name]} bytes`);
  }
  return errors;
}
