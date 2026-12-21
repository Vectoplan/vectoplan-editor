import * as THREE from 'three';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import type { RenderArtifact, RenderGeometry, RenderMesh } from './render_artifact';

function materialKey(value: Record<string, any>): string {
  const { uuid: _uuid, metadata: _metadata, name: _name, ...appearance } = value;
  return JSON.stringify(appearance);
}

/** Merge compatible opaque draws within a bounded spatial tile. Source meshes
 * and mining attributes remain in the exact representation, untouched. */
function mergeGroup(meshes: RenderMesh[]): RenderMesh {
  const position: number[] = [], normal: number[] = [], uv: number[] = [], indices: number[] = [];
  const vertices = new Map<string, number>(), point = new THREE.Vector3(), direction = new THREE.Vector3();
  const bounds = new THREE.Box3();
  for (const mesh of meshes) {
    const matrix = new THREE.Matrix4().fromArray(mesh.matrix), normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
    const attrs = mesh.geometry.attributes, count = mesh.geometry.index?.length ?? attrs.position.array.length / 3;
    for (let index = 0; index < count; index++) {
      const source = mesh.geometry.index?.[index] ?? index;
      point.fromArray(attrs.position.array, source * 3).applyMatrix4(matrix);
      direction.fromArray(attrs.normal.array, source * 3).applyNormalMatrix(normalMatrix);
      const u = attrs.uv?.array[source * 2] ?? 0, v = attrs.uv?.array[source * 2 + 1] ?? 0;
      const key = `${point.x},${point.y},${point.z},${direction.x},${direction.y},${direction.z},${u},${v}`;
      let target = vertices.get(key);
      if (target === undefined) {
        target = position.length / 3; vertices.set(key, target);
        position.push(point.x, point.y, point.z); normal.push(direction.x, direction.y, direction.z); uv.push(u, v);
        bounds.expandByPoint(point);
      }
      indices.push(target);
    }
  }
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const geometry: RenderGeometry = { attributes: {
    position: { array: new Float32Array(position), itemSize: 3, normalized: false },
    normal: { array: new Float32Array(normal), itemSize: 3, normalized: false },
    uv: { array: new Float32Array(uv), itemSize: 2, normalized: false },
  }, index: new Uint32Array(indices), groups: [], bounds: [...bounds.min.toArray(), ...bounds.max.toArray()],
    sphere: [...sphere.center.toArray(), sphere.radius], userData: {} };
  return { name: 'render-tile:opaque', geometry, material: meshes[0].material,
    matrix: new THREE.Matrix4().toArray(), userData: { renderOnly: true,
      renderSourceIndices: meshes.flatMap(mesh => mesh.userData.renderSourceIndices ?? []),
      sourceObjectIds: [...new Set(meshes.map(mesh => mesh.userData.objectInstanceId).filter(Boolean))] },
    castShadow: false, receiveShadow: true, renderOrder: meshes[0].renderOrder };
}

function compact(mesh: RenderMesh, indices: Uint32Array): RenderMesh {
  const [remap, count] = MeshoptSimplifier.compactMesh(indices);
  const attributes: RenderGeometry['attributes'] = {};
  for (const [name, attribute] of Object.entries(mesh.geometry.attributes)) {
    const array = new Float32Array(count * attribute.itemSize);
    for (let vertex = 0; vertex < remap.length; vertex++) if (remap[vertex] !== 0xffffffff)
      for (let component = 0; component < attribute.itemSize; component++)
        array[remap[vertex] * attribute.itemSize + component] = attribute.array[vertex * attribute.itemSize + component];
    attributes[name] = { ...attribute, array };
  }
  return { ...mesh, geometry: { ...mesh.geometry, attributes, index: indices } };
}

export async function buildRenderLevels(artifact: RenderArtifact, simplify = true): Promise<void> {
  if (!MeshoptSimplifier.supported) return;
  await MeshoptSimplifier.ready;
  const byMaterial = new Map<string, RenderMesh[][]>(), passthrough: RenderMesh[] = [];
  for (const [sourceIndex, original] of artifact.meshes.entries()) {
    const mesh = { ...original, userData: { ...original.userData, renderSourceIndices: [sourceIndex] } };
    const material = mesh.material as Record<string, any>;
    // Keep transparency, instances, custom attributes/shaders and ordered overlays exact.
    if (Array.isArray(material) || !['MeshStandardMaterial', 'MeshLambertMaterial', 'MeshPhongMaterial', 'MeshBasicMaterial'].includes(material.type)
      || material.transparent || material.transmission > 0 || mesh.instances
      || Object.keys(mesh.geometry.attributes).some(name => !['position', 'normal', 'uv', 'constructionCellIndex', 'lod2BuildingIndex'].includes(name))
      || mesh.renderOrder !== 0 || !mesh.geometry.attributes.normal || mesh.geometry.groups.length > 1) {
      passthrough.push(mesh); continue;
    }
    const key = materialKey(material), groups = byMaterial.get(key) ?? [[]];
    let group = groups.at(-1)!;
    if (group.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.array.length, 0)
      + mesh.geometry.attributes.position.array.length > 196608 && group.length) { group = []; groups.push(group); }
    group.push(mesh); byMaterial.set(key, groups);
  }
  const merged = [...byMaterial.values()].flatMap(groups => groups.map(mergeGroup));
  if (!merged.length) return;
  const triangles = (meshes: RenderMesh[]) => meshes.reduce((sum, mesh) => sum
    + (mesh.geometry.index?.length ?? mesh.geometry.attributes.position.array.length / 3) / 3 * (mesh.instanceCount ?? 1), 0);
  const exact = [...merged, ...passthrough];
  artifact.levels = [{ error: 0, meshes: exact, triangleCount: triangles(exact) }];
  if (!simplify) return;
  for (const [error, ratio] of [[.125, .55], [.5, .25]]) {
    const meshes = merged.map(mesh => {
      const geometry = mesh.geometry, positions = geometry.attributes.position.array as Float32Array;
      const indices = new Uint32Array(geometry.index!);
      if (indices.length < 120) return mesh;
      const attrs = new Float32Array(positions.length / 3 * 5);
      for (let vertex = 0; vertex < positions.length / 3; vertex++) {
        attrs.set(geometry.attributes.normal.array.subarray(vertex * 3, vertex * 3 + 3), vertex * 5);
        attrs.set(geometry.attributes.uv.array.subarray(vertex * 2, vertex * 2 + 2), vertex * 5 + 3);
      }
      const [simplified] = MeshoptSimplifier.simplifyWithAttributes(indices, positions, 3, attrs, 5,
        [1, 1, 1, .25, .25], null, Math.max(12, Math.floor(indices.length * ratio / 3) * 3), error,
        ['LockBorder', 'ErrorAbsolute']);
      return simplified.length < indices.length ? compact(mesh, simplified) : mesh;
    });
    const selected = [...meshes, ...passthrough];
    if (triangles(selected) < artifact.levels.at(-1)!.triangleCount)
      artifact.levels.push({ error, meshes: selected, triangleCount: triangles(selected) });
  }
}
