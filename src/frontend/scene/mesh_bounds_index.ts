import * as THREE from 'three';

type Item = { mesh: THREE.Mesh; box: THREE.Box3 };
type Node = { box: THREE.Box3; items?: Item[]; left?: Node; right?: Node };

/** Immutable broad phase over exact geometry. Visual LOD meshes never enter this tree. */
export function createMeshBoundsIndex(meshes: readonly THREE.Mesh[]) {
  function build(items: Item[]): Node | undefined {
    if (!items.length) return;
    const box = new THREE.Box3(); for (const item of items) box.union(item.box);
    if (items.length <= 8) return { box, items };
    const extent = box.getSize(new THREE.Vector3());
    const axis = extent.x >= extent.y && extent.x >= extent.z ? 'x' : extent.y >= extent.z ? 'y' : 'z';
    items.sort((a, b) => a.box.min[axis] + a.box.max[axis] - b.box.min[axis] - b.box.max[axis]);
    const middle = Math.floor(items.length / 2);
    return { box, left: build(items.slice(0, middle)), right: build(items.slice(middle)) };
  }
  const items = meshes.map(mesh => {
    mesh.updateWorldMatrix(true, false);
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    return { mesh, box: mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld) };
  });
  const root = build(items), point = new THREE.Vector3();
  return {
    bounds: root?.box ?? new THREE.Box3(),
    query(ray: THREE.Ray, maxDistance: number): THREE.Mesh[] {
      const result: THREE.Mesh[] = [], distanceSquared = maxDistance * maxDistance;
      const intersects = (box: THREE.Box3) => box.containsPoint(ray.origin)
        || !!ray.intersectBox(box, point) && point.distanceToSquared(ray.origin) <= distanceSquared;
      function visit(node?: Node) {
        if (!node || !intersects(node.box)) return;
        if (node.items) for (const item of node.items) { if (intersects(item.box)) result.push(item.mesh); }
        else { visit(node.left); visit(node.right); }
      }
      visit(root); return result;
    },
  };
}
