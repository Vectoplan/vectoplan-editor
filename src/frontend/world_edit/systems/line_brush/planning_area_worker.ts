/// <reference lib="webworker" />
import { compilePlanningArea } from './planning_area_compiler';

self.onmessage = event => {
  try {
    const started = performance.now(), value = compilePlanningArea(event.data.buildingId, event.data.refs);
    self.postMessage({ value, bytes: JSON.stringify(value).length * 2, durationMs: performance.now() - started });
  } catch (error) { self.postMessage({ error: String(error) }); }
};
