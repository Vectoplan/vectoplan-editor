/// <reference lib="webworker" />
import { compileRenderAggregate } from './render_aggregate_compiler';
import { encodeRenderArtifact } from './render_artifact';

self.onmessage = async event => {
  const { key, meshes } = event.data;
  try {
    const result = await compileRenderAggregate(key, meshes);
    const buffer = result ? encodeRenderArtifact(result) : null;
    self.postMessage({ buffer }, buffer ? [buffer] : []);
  } catch (error) { self.postMessage({ error: String(error) }); }
};
