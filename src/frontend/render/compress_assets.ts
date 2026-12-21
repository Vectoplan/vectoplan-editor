import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { gzipSync } from 'node:zlib';

async function compress(directory: string): Promise<void> {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await compress(path);
    else if (/\.(js|css|glb)$/.test(entry.name)) {
      const data = await readFile(path), compressed = gzipSync(data, { level: 9 });
      if (compressed.byteLength < data.byteLength) await writeFile(path + '.gz', compressed);
    }
  }
}
await compress(resolve('static/editor/assets'));
