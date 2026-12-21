import { readFileSync } from 'node:fs';
import { compareRenderCaptures } from '../src/frontend/performance/capture_regression';

const [baseline, candidate] = process.argv.slice(2);
if (!baseline || !candidate) {
  console.error('Usage: npm run performance:compare -- baseline.json candidate.json'); process.exitCode = 2;
} else {
  try {
    const report = compareRenderCaptures(JSON.parse(readFileSync(baseline, 'utf8')), JSON.parse(readFileSync(candidate, 'utf8')));
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.status === 'pass' ? 0 : report.status === 'regression' ? 1 : 2;
  } catch (error) {
    console.error(JSON.stringify({ status: 'incomparable', error: error instanceof Error ? error.message : String(error) }));
    process.exitCode = 2;
  }
}
