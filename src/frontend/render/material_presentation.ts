import type * as THREE from 'three';
import type { ChunkMeshRecord } from '../scene/chunk_geometry';
import { presentationMaterial } from '../scene/query_scene';

type Materials = THREE.Material | THREE.Material[];
type Binding = { original: Materials; source: Materials; styled: Materials; key: string; owner: ChunkMeshRecord };
const each = (materials: Materials) => Array.isArray(materials) ? materials : [materials];

export function createMaterialPresentation() {
  const bindings = new Map<THREE.Mesh, Binding>();
  const owners = new WeakMap<ChunkMeshRecord, Set<THREE.Mesh>>();
  function restore(mesh: THREE.Mesh) {
    const binding = bindings.get(mesh); if (!binding) return;
    if (mesh.material === binding.styled) mesh.material = binding.original;
    for (const material of each(binding.styled)) { material.userData.vectoplanDisposed = true; material.dispose(); }
    owners.get(binding.owner)?.delete(mesh);
    bindings.delete(mesh);
  }
  return {
    sync(source: ChunkMeshRecord, proxy: ChunkMeshRecord): { compatible: boolean; styled: boolean } {
      const styles = source.meshes.map(presentationMaterial);
      const styled = styles.some(Boolean);
      const plan: { mesh: THREE.Mesh; style: ReturnType<typeof presentationMaterial> }[] = [];
      for (const mesh of proxy.meshes) {
        const indices: number[] | undefined = mesh.userData.renderSourceIndices;
        if (!indices?.length) {
          if (styled) return { compatible: false, styled };
          plan.push({ mesh, style: null }); continue;
        }
        const style = styles[indices[0]];
        // Mixed selection inside one material batch needs exact geometry; do
        // not tint an unselected neighbouring building by approximate identity.
        if (indices.some(index => styles[index]?.key !== style?.key)) return { compatible: false, styled };
        plan.push({ mesh, style });
      }
      for (const { mesh, style } of plan) {
        const existing = bindings.get(mesh);
        if (!style) { restore(mesh); continue; }
        if (existing?.source === style.material && existing.key === style.key) continue;
        restore(mesh);
        const material = Array.isArray(style.material) ? style.material.map(value => value.clone()) : style.material.clone();
        bindings.set(mesh, { original: mesh.material, styled: material, source: style.material, key: style.key, owner: source });
        let owned = owners.get(source); if (!owned) { owned = new Set(); owners.set(source, owned); } owned.add(mesh);
        mesh.material = material;
      }
      return { compatible: true, styled };
    },
    release(source: ChunkMeshRecord) {
      for (const mesh of [...(owners.get(source) ?? [])]) restore(mesh);
    },
    clear() { for (const mesh of [...bindings.keys()]) restore(mesh); },
  };
}
