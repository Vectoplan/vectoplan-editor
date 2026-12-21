/** Versioned, transferable geometry. No live Three.js objects cross this boundary. */
export const RENDER_COMPILER_VERSION = 'vectoplan-render-artifact.v11';
export type GeometryArray = Float32Array | Float64Array | Uint32Array | Uint16Array | Uint8Array | Int32Array;
export interface RenderGeometry {
  attributes: Record<string, { array: GeometryArray; itemSize: number; normalized: boolean }>;
  index: GeometryArray | null;
  groups: { start: number; count: number; materialIndex?: number }[];
  bounds: number[];
  sphere: number[];
  userData: Record<string, any>;
}
export interface RenderMesh {
  name: string;
  geometry: RenderGeometry;
  material: Record<string, any> | Record<string, any>[];
  matrix: number[];
  instances?: Float32Array;
  instanceCount?: number;
  userData: Record<string, any>;
  castShadow: boolean;
  receiveShadow: boolean;
  renderOrder: number;
}
export interface RenderArtifact {
  version: typeof RENDER_COMPILER_VERSION;
  chunkKey: string;
  revision: string;
  meshes: RenderMesh[];
  levels?: { error: number; meshes: RenderMesh[]; triangleCount: number }[];
  quadCount: number;
  triangleCount: number;
  timings: Record<string, number>;
}

const arrayTypes = { Float32Array, Float64Array, Uint32Array, Uint16Array, Uint8Array, Int32Array };
const encoder = new TextEncoder(), decoder = new TextDecoder();

/** JSON contains metadata only; vertex/index buffers remain binary. */
export function encodeRenderArtifact(artifact: RenderArtifact): ArrayBuffer {
  const arrays: GeometryArray[] = [];
  const indices = new Map<GeometryArray, number>();
  // A roof's semantic source and each cell's selection metadata can be shared
  // by many meshes/ranges/levels. Preserve that sharing across transport.
  const counts = new Map<object, number>(), sharedIndices = new Map<object, number>(), shared: any[] = [];
  function count(value: any): void {
    if (!value || typeof value !== 'object' || ArrayBuffer.isView(value)) return;
    const previous = counts.get(value) ?? 0; counts.set(value, previous + 1);
    if (!previous) for (const child of Object.values(value)) count(child);
  }
  count(artifact);
  const literal = (value: any): any => Array.isArray(value) ? value.map(pack)
    : Object.fromEntries(Object.entries(value).map(([key, child]) => [key, pack(child)]));
  function pack(value: any): any {
    if (!value || typeof value !== 'object') return value;
    if (ArrayBuffer.isView(value)) {
      const array = value as GeometryArray;
      let index = indices.get(array);
      if (index === undefined) { index = arrays.length; indices.set(array, index); arrays.push(array); }
      return { $renderBuffer: index };
    }
    if ((counts.get(value) ?? 0) > 1 || Object.hasOwn(value, '$renderBuffer') || Object.hasOwn(value, '$renderReference')) {
      let index = sharedIndices.get(value);
      if (index === undefined) {
        index = shared.length; sharedIndices.set(value, index); shared.push(null); shared[index] = literal(value);
      }
      return { $renderReference: index };
    }
    return literal(value);
  }
  const root = pack(artifact);
  const header = encoder.encode(JSON.stringify({ root, shared }));
  const table = encoder.encode(JSON.stringify(arrays.map(a => ({ type: a.constructor.name, length: a.length }))));
  let size = Math.ceil((8 + header.byteLength + table.byteLength) / 8) * 8;
  for (const array of arrays) size += Math.ceil(array.byteLength / 8) * 8;
  const output = new ArrayBuffer(size), view = new DataView(output), bytes = new Uint8Array(output);
  view.setUint32(0, header.byteLength, true); view.setUint32(4, table.byteLength, true);
  bytes.set(header, 8); bytes.set(table, 8 + header.byteLength);
  let offset = Math.ceil((8 + header.byteLength + table.byteLength) / 8) * 8;
  for (const array of arrays) {
    bytes.set(new Uint8Array(array.buffer, array.byteOffset, array.byteLength), offset);
    offset += Math.ceil(array.byteLength / 8) * 8;
  }
  return output;
}

export function decodeRenderArtifact(buffer: ArrayBuffer): RenderArtifact {
  if (buffer.byteLength < 8 || buffer.byteLength > 128 * 1024 * 1024) throw new Error('Invalid render artifact size.');
  const view = new DataView(buffer), headerSize = view.getUint32(0, true), tableSize = view.getUint32(4, true);
  if (8 + headerSize + tableSize > buffer.byteLength) throw new Error('Truncated render artifact.');
  const table = JSON.parse(decoder.decode(new Uint8Array(buffer, 8 + headerSize, tableSize)));
  if (!Array.isArray(table)) throw new Error('Invalid render buffer table.');
  let offset = Math.ceil((8 + headerSize + tableSize) / 8) * 8;
  const arrays = table.map(({ type, length }) => {
    const ArrayType = Object.hasOwn(arrayTypes, type) ? arrayTypes[type as keyof typeof arrayTypes] : null;
    if (!ArrayType || !Number.isSafeInteger(length) || length < 0
      || offset + length * ArrayType.BYTES_PER_ELEMENT > buffer.byteLength) throw new Error('Invalid render buffer.');
    const array = new ArrayType(buffer, offset, length);
    offset += Math.ceil(array.byteLength / 8) * 8;
    return array;
  });
  const metadata = JSON.parse(decoder.decode(new Uint8Array(buffer, 8, headerSize)));
  if (!Array.isArray(metadata.shared) || !metadata.root) throw new Error('Unsupported render artifact metadata.');
  const shared = metadata.shared.map((entry: any) => Array.isArray(entry) ? [] : {});
  function unpack(value: any): any {
    if (value && typeof value === 'object' && Object.hasOwn(value, '$renderBuffer')) {
      const array = arrays[value.$renderBuffer];
      if (!array) throw new Error('Missing render buffer.');
      return array;
    }
    if (value && typeof value === 'object' && Object.hasOwn(value, '$renderReference')) {
      const object = shared[value.$renderReference];
      if (!object) throw new Error('Missing render metadata reference.');
      return object;
    }
    if (Array.isArray(value)) return value.map(unpack);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, unpack(child)]));
    return value;
  }
  metadata.shared.forEach((entry: any, index: number) => {
    if (!entry || typeof entry !== 'object') throw new Error('Invalid shared render metadata.');
    for (const [key, value] of Object.entries(entry)) Object.defineProperty(shared[index], key,
      { value: unpack(value), enumerable: true, configurable: true, writable: true });
  });
  const result = unpack(metadata.root);
  if (result.version !== RENDER_COMPILER_VERSION || !Array.isArray(result.meshes)) throw new Error('Unsupported render artifact.');
  return result;
}
