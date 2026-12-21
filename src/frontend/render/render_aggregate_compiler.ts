import { RENDER_COMPILER_VERSION, type RenderArtifact, type RenderMesh } from './render_artifact';
import { buildRenderLevels } from './render_lod_compiler';

/** A visual unit may cover many storage/edit units. Exact objects and their
 * metadata stay with the query representation; this compiler cannot edit them. */
export async function compileRenderAggregate(key: string, meshes: RenderMesh[]): Promise<RenderArtifact | null> {
  const artifact: RenderArtifact = { version: RENDER_COMPILER_VERSION, chunkKey: key, revision: key,
    meshes, quadCount: 0, triangleCount: 0, timings: {} };
  await buildRenderLevels(artifact, false);
  const level = artifact.levels?.[0];
  if (!level || level.meshes.length >= meshes.length) return null;
  return { ...artifact, levels: undefined, meshes: level.meshes, triangleCount: level.triangleCount };
}
