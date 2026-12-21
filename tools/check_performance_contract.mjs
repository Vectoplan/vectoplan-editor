import { writeFileSync } from 'node:fs';
import { loadGraph, checkArchitecture, compilerFingerprint, checkCompilerLock, acceptCompilerLock, readJson, readOptionalJson } from './performance_contract.mjs';

const root = process.cwd(), policy = readJson('performance/policy.json'), graph = loadGraph(root);
const errors = checkArchitecture(graph, policy), current = compilerFingerprint(root, graph, policy);
const lockPath = 'performance/compiler-lock.json', recorded = readOptionalJson(lockPath);
if (process.argv.includes('--accept-compiler')) {
  if (errors.length) throw new Error(errors.join('\n'));
  writeFileSync(lockPath, JSON.stringify(acceptCompilerLock(recorded, current), null, 2) + '\n');
  console.log(`Recorded ${current.compilerVersion}: ${current.files.length} compiler dependencies.`);
} else {
  errors.push(...(recorded ? checkCompilerLock(recorded, current) : ['Missing performance/compiler-lock.json']));
  for (const error of errors) console.error(error);
  process.exitCode = errors.length ? 1 : 0;
  if (!errors.length) console.log(`Performance architecture OK: ${graph.size} modules; ${current.files.length} versioned compiler inputs.`);
}
