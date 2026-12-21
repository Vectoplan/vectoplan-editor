import * as THREE from 'three';

/** Compiler output is a flat immutable transform hierarchy. Keep its logical
 * and GPU-reflected world matrices instead of multiplying every mesh twice per
 * frame. Explicit updateMatrix(), membership or parent-transform changes still
 * invalidate the cache. Geometry/material/visibility edits need no matrix work. */
export class StaticWorldGroup extends THREE.Group {
  [property: string]: any;
  private poses: { world: THREE.Matrix4; children: THREE.Matrix4[] }[] = [];
  private members: THREE.Object3D[] = [];
  private desired = new THREE.Matrix4();

  updateMatrixWorld(force?: boolean): void {
    if (this.matrixAutoUpdate) this.updateMatrix();
    const changed = this.members.length !== this.children.length
      || this.children.some((child, index) => child !== this.members[index] || child.matrixWorldNeedsUpdate);
    if (changed) { this.poses = []; this.members = [...this.children]; }
    if (this.parent) this.desired.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    else this.desired.copy(this.matrix);
    const cached = this.poses.find(pose => pose.world.equals(this.desired));
    if (cached) {
      this.matrixWorld.copy(cached.world); this.matrixWorldNeedsUpdate = false;
      for (let index = 0; index < this.children.length; index++) this.children[index].matrixWorld.copy(cached.children[index]);
      return;
    }
    super.updateMatrixWorld(force);
    // Nested or animated objects use the normal Three hierarchy. Current
    // serialized meshes/labels are flat, so they satisfy this contract.
    if (this.children.some(child => child.children.length > 0)) return;
    this.poses.push({ world: this.matrixWorld.clone(), children: this.children.map(child => child.matrixWorld.clone()) });
    if (this.poses.length > 2) this.poses.shift();
  }

  updateWorldMatrix(updateParents: boolean, _updateChildren: boolean): void {
    if (updateParents && this.parent) this.parent.updateWorldMatrix(true, false);
    this.updateMatrixWorld(true);
  }
}
