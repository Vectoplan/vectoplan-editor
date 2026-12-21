/** Persistent bounded backend compiler; shares the browser worker's geometry rules. */
import { createInterface } from 'node:readline';
import { compileChunkRender } from './chunk_render_compiler';
import { buildRenderLevels } from './render_lod_compiler';
import { encodeRenderArtifact } from './render_artifact';
import { renderContentKey } from './render_artifact_cache';

for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  try {
    const { key, chunk } = JSON.parse(line);
    chunk.cells = new Int32Array(chunk.cells);
    chunk.boundaries = Object.fromEntries(Object.entries(chunk.boundaries).map(([key, value]) => [key, new Uint8Array(value as number[])]));
    if (await renderContentKey(chunk) !== key) throw new Error('Render content identity mismatch.');
    const artifact = compileChunkRender(chunk.compilation, chunk.cells, chunk.boundaries);
    await buildRenderLevels(artifact);
    const data = encodeRenderArtifact(artifact);
    if (data.byteLength > 32 * 1024 * 1024) throw new Error('Render artifact exceeds the compiler allocation limit.');
    process.stdout.write(JSON.stringify({ ok: true, data: Buffer.from(data).toString('base64') }) + '\n');
  } catch (error) {
    process.stdout.write(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }) + '\n');
  }
}
