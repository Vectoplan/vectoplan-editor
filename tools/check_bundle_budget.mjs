import { measureBundle, checkBundleBudget } from './bundle_budget.mjs';
import { readJson } from './performance_contract.mjs';

const measured = measureBundle('static/editor');
console.log(JSON.stringify(measured, null, 2));
if (!process.argv.includes('--report')) {
  const errors = checkBundleBudget(measured, readJson('performance/bundle-limits.json'));
  errors.forEach(error => console.error(error));
  process.exitCode = errors.length ? 1 : 0;
}
