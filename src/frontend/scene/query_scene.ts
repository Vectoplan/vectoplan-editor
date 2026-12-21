import type * as THREE from 'three';

export interface SceneQuery {
  traverse(visitor: (object: THREE.Object3D) => void): void;
  traverseVisible(visitor: (object: THREE.Object3D) => void): void;
}

/** Editor queries see immutable exact objects even while their visual LOD is
 * attached elsewhere. Dynamic handles/previews still come from the live scene.
 * Never reparent query objects: their identity and logical coordinates persist. */
export function createSceneQuery(scene: () => THREE.Scene | null,
  visualRoot: () => THREE.Group | null, exactRoots: () => Iterable<THREE.Group>): SceneQuery {
  function visit(visitor: (object: THREE.Object3D) => void, visibleOnly: boolean) {
    const current = scene(), excluded = visualRoot();
    if (!current || visibleOnly && !current.visible) return;
    function walk(object: THREE.Object3D) {
      if (visibleOnly && !object.visible) return;
      visitor(object);
      for (const child of object.children) {
        if (object === excluded && (typeof child.userData.chunkKey === 'string' || child.userData.renderAggregate)) continue;
        walk(child);
      }
    }
    walk(current);
    if (visibleOnly && excluded && !excluded.visible) return;
    for (const root of exactRoots()) {
      // A detached root was updated when the compiler result was installed.
      // Updating parent chains here would traverse the complete render world.
      if (visibleOnly) root.traverseVisible(visitor); else root.traverse(visitor);
    }
  }
  return { traverse: visitor => visit(visitor, false), traverseVisible: visitor => visit(visitor, true) };
}

const exactReasons = new WeakMap<THREE.Object3D, Set<string>>();

/** Independent tools can protect the same object without releasing each
 * other's edit/selection override. Overrides never enter persisted metadata. */
export function setExactPresentationRequired(object: THREE.Object3D, reason: string, active: boolean): void {
  let reasons = exactReasons.get(object);
  if (active) {
    if (!reasons) { reasons = new Set(); exactReasons.set(object, reasons); }
    reasons.add(reason);
  } else {
    reasons?.delete(reason);
    if (!reasons?.size) exactReasons.delete(object);
  }
}

export function requiresExactPresentation(object: THREE.Object3D): boolean {
  return exactReasons.has(object);
}

type MaterialStyle = { key: string; material: THREE.Material | THREE.Material[] };
const materialStyles = new WeakMap<THREE.Object3D, Map<string, MaterialStyle>>();
/** Decoration changes appearance, not geometric accuracy. A visual batch can
 * retain its LOD when all of its source meshes receive the same style. */
export function setPresentationMaterial(object: THREE.Object3D, key: string, material: MaterialStyle['material'] | null): void {
  let styles = materialStyles.get(object);
  if (material) {
    if (!styles) { styles = new Map(); materialStyles.set(object, styles); }
    styles.set(key, { key, material });
  } else {
    styles?.delete(key); if (!styles?.size) materialStyles.delete(object);
  }
}
export function presentationMaterial(object: THREE.Object3D): MaterialStyle | null {
  const styles = materialStyles.get(object);
  return styles ? [...styles.values()].at(-1)! : null;
}
