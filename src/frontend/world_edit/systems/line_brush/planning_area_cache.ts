import { DEFAULT_RENDER_BUDGETS } from '../../../render/render_budget';
import type { PreparedPlanningArea } from './planning_area_compiler';

type Ref = Record<string, any>;
type Result = { value: PreparedPlanningArea | null; bytes: number; durationMs?: number };
export interface PlanningAreaCompilerClient {
  build(buildingId: string, refs: Ref[]): Promise<Result>;
  destroy(): void;
}
function createClient(): PlanningAreaCompilerClient {
  let worker: Worker | null = null, rejectPending: ((error: Error) => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  function stop(error: Error) {
    if (timer) clearTimeout(timer); timer = null;
    worker?.terminate(); worker = null; rejectPending?.(error); rejectPending = null;
  }
  return {
    build(buildingId, refs) {
      return new Promise((resolve, reject) => {
        rejectPending = reject;
        worker ??= new Worker(new URL('./planning_area_worker.ts', import.meta.url), { type: 'module', name: 'vectoplan-planning-areas' });
        worker.onmessage = event => {
          if (timer) clearTimeout(timer); timer = null; rejectPending = null;
          if (event.data.error) reject(new Error(event.data.error)); else resolve(event.data);
        };
        worker.onerror = () => stop(new Error('Planning area worker failed.'));
        worker.onmessageerror = () => stop(new Error('Invalid planning area worker message.'));
        timer = setTimeout(() => stop(new Error('Planning area worker deadline exceeded.')), 20000);
        try { worker.postMessage({ buildingId, refs }); } catch (error) { stop(error as Error); }
      });
    },
    destroy() { stop(new Error('Planning area worker destroyed.')); },
  };
}

/** Each building owns its preparation revision. Streaming another roof never
 * recalculates the contours/partitions of every building on the main thread. */
export function createPlanningAreaCache(onChange: () => void, client = createClient()) {
  const cache = new Map<string, PreparedPlanningArea | null>();
  const sizes = new Map<string, number>();
  let residentBytes = 0;
  const versions = new WeakMap<Ref, string>(), failures = new Map<string, number>();
  let wanted = new Map<string, { key: string; refs: Ref[] }>(), pending = false, generation = 0, destroyed = false;
  let builds = 0, lastBuildMs = 0;
  function version(ref: Ref) {
    let result = versions.get(ref); if (result !== undefined) return result;
    // Exact relevant inputs, memoized by immutable reference. No reliance on a
    // caller correctly changing one optional fingerprint for every roof edit.
    const metadata = ref.metadata ?? {};
    result = JSON.stringify([ref.objectInstanceId, ref.objectTypeId, ref.anchor, ref.footprint,
      metadata.roofParameters, metadata.roofCalculation, metadata.lod2FacadeSource]);
    versions.set(ref, result); return result;
  }
  function pump() {
    if (destroyed || pending) return;
    const next = [...wanted].find(([, item]) => !cache.has(item.key) && (failures.get(item.key) ?? 0) < 3);
    if (!next) return;
    const [buildingId, input] = next, token = generation;
    pending = true;
    void client.build(buildingId, input.refs).then(result => {
      if (destroyed || token !== generation || wanted.get(buildingId)?.key !== input.key) return;
      builds++; lastBuildMs = result.durationMs ?? 0;
      cache.set(input.key, result.value);
      const bytes = result.bytes + input.key.length * 2;
      residentBytes += bytes - (sizes.get(input.key) ?? 0); sizes.set(input.key, bytes);
      onChange();
    }).catch(() => {
      if (!destroyed && token === generation) failures.set(input.key, (failures.get(input.key) ?? 0) + 1);
    }).finally(() => {
      if (token === generation) { pending = false; pump(); }
    });
  }
  return {
    read(refs: Ref[]): PreparedPlanningArea[] {
      const grouped = new Map<string, Ref[]>(), adopted = new Set<string>();
      for (const ref of refs) {
        const metadata = ref.metadata ?? {}, source = metadata.contourBuilding?.source;
        if (ref.objectTypeId === 'planning_build_area' && source?.buildingId) adopted.add(String(source.buildingId));
        if (!['building_roof', 'building_facade_source'].includes(ref.objectTypeId) || !metadata.lod2BuildingId || metadata.generatedFromAreaId) continue;
        const id = String(metadata.lod2BuildingId), members = grouped.get(id) ?? [];
        members.push(ref); grouped.set(id, members);
      }
      const next = new Map<string, { key: string; refs: Ref[] }>(), result: PreparedPlanningArea[] = [];
      for (const [id, members] of grouped) {
        if (adopted.has(id)) continue;
        const previous = wanted.get(id);
        const key = previous && previous.refs.length === members.length && members.every((ref, index) => ref === previous.refs[index])
          ? previous.key : members.map(version).join('\n');
        next.set(id, { key, refs: members });
        const prepared = cache.get(key); if (prepared) result.push(prepared);
      }
      wanted = next;
      const valid = new Set([...wanted.values()].map(item => item.key));
      for (const key of failures.keys()) if (!valid.has(key)) failures.delete(key);
      // Retain only the current read model. Never cycle through eviction and
      // recompilation of still-requested buildings under memory pressure.
      for (const key of cache.keys()) if (!valid.has(key)) { cache.delete(key); residentBytes -= sizes.get(key) ?? 0; sizes.delete(key); }
      pump(); return result;
    },
    invalidate() { generation++; client.destroy(); pending = false; cache.clear(); sizes.clear(); residentBytes = 0; failures.clear(); wanted.clear(); },
    snapshot() { return { bytes: residentBytes, memoryPressure: residentBytes > DEFAULT_RENDER_BUDGETS.planningModelBytes, builds, lastBuildMs, pending, wanted: wanted.size, failures: failures.size }; },
    destroy() { destroyed = true; generation++; client.destroy(); cache.clear(); sizes.clear(); residentBytes = 0; wanted.clear(); failures.clear(); },
  };
}
