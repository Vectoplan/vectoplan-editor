import { parentPort } from 'node:worker_threads';
const scope = { onmessage: null as null | ((event: { data: unknown }) => void), postMessage: (data: unknown) => parentPort!.postMessage(data) };
(globalThis as any).self = scope;
await import('../../src/frontend/world_edit/systems/line_brush/planning_area_worker');
parentPort!.on('message', data => scope.onmessage!({ data }));
