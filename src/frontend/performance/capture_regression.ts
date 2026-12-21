type Capture = Record<string, any>;
export function compareRenderCaptures(baseline: Capture, candidate: Capture, tolerance = .15) {
  if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 1) throw new RangeError('Regression tolerance must be between 0 and 1.');
  const unwrap = (value: Capture) => {
    const capture = value?.capture?.payload ?? value?.payload ?? value ?? {};
    return { ...capture, frames: Array.isArray(capture.frames) ? capture.frames.map(frame => frame ?? {}) : [] };
  };
  const before = unwrap(baseline), after = unwrap(candidate), incomparable: string[] = [];
  const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const context = (capture: Capture) => {
    const frames: Capture[] = Array.isArray(capture.frames) ? capture.frames : [], first = frames[0] ?? {};
    const loaded = median(frames.map(frame => Number(frame.world?.loadedChunks)).filter(Number.isFinite));
    return { frameCount: frames.length, first, loaded,
      moving: frames.some(frame => frame.input?.movementActive || frame.input?.lookDeltaMagnitude > 0
        || ['x', 'y', 'z', 'yaw', 'pitch'].some(field => Math.abs(Number(frame.camera?.[field]) - Number(first.camera?.[field])) > .01)),
      streaming: frames.some(frame => frame.world?.pendingChunkMeshes > 0) };
  };
  const left = context(before), right = context(after);
  for (const field of ['userAgent', 'hardwareConcurrency']) {
    if (!before[field] || before[field] !== after[field]) incomparable.push(field);
  }
  if (before.deviceMemoryGb !== after.deviceMemoryGb) incomparable.push('deviceMemoryGb');
  if (!Number.isFinite(before.durationMs) || !Number.isFinite(after.durationMs)
    || !(before.durationMs >= 3000) || !(after.durationMs >= 3000)
    || Math.abs(before.durationMs - after.durationMs) > before.durationMs * .05) incomparable.push('capture duration');
  for (const field of ['projectId', 'worldId']) if (!before[field] || before[field] !== after[field]) incomparable.push(field);
  if (left.frameCount < 60 || right.frameCount < 60) incomparable.push('insufficient frames');
  for (const field of ['drawingBufferWidth', 'drawingBufferHeight', 'pixelRatio']) {
    const value = left.first.renderer?.[field];
    if (!Number.isFinite(value) || value <= 0 || value !== right.first.renderer?.[field]) incomparable.push(field);
    for (const capture of [before, after]) {
      if (Array.isArray(capture.frames) && capture.frames.some(frame => frame.renderer?.[field] !== value)) {
        incomparable.push(`changing ${field}`); break;
      }
    }
  }
  for (const field of ['x', 'y', 'z', 'yaw', 'pitch']) {
    const delta = Math.abs(Number(left.first.camera?.[field]) - Number(right.first.camera?.[field]));
    if (!Number.isFinite(delta) || delta > (['yaw', 'pitch'].includes(field) ? .05 : .5)) incomparable.push(`camera.${field}`);
  }
  // Two arbitrary camera trips are not a repeatable benchmark simply because
  // both contain movement. A deterministic replay contract is still required.
  if (left.moving || right.moving) incomparable.push('uncontrolled camera route');
  for (const capture of [before, after]) {
    if (Array.isArray(capture.frames) && capture.frames.some(frame =>
      ['x', 'y', 'z', 'yaw', 'pitch'].some(field => !Number.isFinite(frame.camera?.[field]))
      || !Number.isFinite(frame.world?.loadedChunks))) incomparable.push('incomplete frame context');
  }
  if (left.streaming !== right.streaming) incomparable.push('streaming scenario');
  if (left.first.worldEdit?.tool !== right.first.worldEdit?.tool) incomparable.push('editing tool');
  if (!Number.isFinite(left.loaded) || !Number.isFinite(right.loaded)
    || Math.abs(left.loaded - right.loaded) > Math.max(1, left.loaded * .2)) incomparable.push('loaded scene size');
  const metrics = ['averageFrameMs', 'p95FrameMs', 'p99FrameMs'].map(name => {
    const previous = Number(before.summary?.[name]), current = Number(after.summary?.[name]);
    if (!Number.isFinite(previous) || !(previous > 0) || !Number.isFinite(current) || current <= 0) incomparable.push(name);
    return { name, baseline: previous, candidate: current, changePercent: (current / previous - 1) * 100,
      regressed: current > previous * (1 + tolerance) };
  });
  return { status: incomparable.length ? 'incomparable' : metrics.some(metric => metric.regressed) ? 'regression' : 'pass',
    tolerancePercent: tolerance * 100, incomparable, metrics,
    baselineCompiler: before.renderCompilerVersion ?? 'unrecorded', candidateCompiler: after.renderCompilerVersion ?? 'unrecorded',
    limits: 'Stationary comparisons only. Project revision, visual quality, actual GPU, hardware load and cold/warm cache conditions must also be controlled by the benchmark operator; this is not an automatic release FPS certificate.' };
}
