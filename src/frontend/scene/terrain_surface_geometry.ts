import * as THREE from 'three';
import type { RuntimeChunkContent } from '@runtime/world/chunk_content';
import { terrainCellShape, terrainCellTriangles } from '@runtime/world/terrain_surface';

export function trimTerrainSurfaceCells(chunk: RuntimeChunkContent, neighbourSolid?: (x:number,y:number,z:number)=>boolean): {
  chunk: RuntimeChunkContent;
  surfaces: readonly {cellValue:number;geometry:THREE.BufferGeometry}[];
} {
  if (!chunk.raw.metadata?.terrainSurface) return {chunk,surfaces:[]};
  const byValue=new Map<number,number[]>();
  const normalsByValue=new Map<number,number[]>();
  const cornerNormals=(chunk.raw.metadata.terrainSurface as {cornerNormals?:readonly number[]}).cornerNormals;
  const stride=chunk.chunkSize+1;
  const smooth=cornerNormals?.length===stride*stride*3 && cornerNormals.every(Number.isFinite);
  const offsets={top:[0,1,0],bottom:[0,-1,0],west:[-1,0,0],east:[1,0,0],south:[0,0,-1],north:[0,0,1]};
  const solid=(x:number,y:number,z:number)=>{
    if(x>=0&&x<chunk.chunkSize&&y>=0&&y<chunk.chunkSize&&z>=0&&z<chunk.chunkSize)
      return Number(chunk.cells[x+chunk.chunkSize*(y+chunk.chunkSize*z)])!==0;
    return neighbourSolid?.(x+chunk.chunkX*chunk.chunkSize,y+chunk.chunkY*chunk.chunkSize,z+chunk.chunkZ*chunk.chunkSize)??false;
  };
  let cells: number[] | null=null;
  const size=chunk.chunkSize,scale=chunk.cellSize;
  for(let z=0;z<size;z++) for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const shape=terrainCellShape(chunk,x,y,z);
    if(!shape) continue;
    const index=x+size*(y+size*z),cellValue=Number(chunk.cells[index]);
    cells ??= Array.from(chunk.cells);
    cells[index]=0;
    let positions=byValue.get(cellValue);
    if(!positions) {positions=[];byValue.set(cellValue,positions);}
    let normals=normalsByValue.get(cellValue);
    if(!normals) {normals=[];normalsByValue.set(cellValue,normals);}
    for(const triangle of terrainCellTriangles(shape)) {
      const offset=triangle.face && triangle.face!=='surface' ? offsets[triangle.face] : null;
      if(offset && solid(x+offset[0],y+offset[1],z+offset[2])) continue;
      const [a,b,c]=triangle.points;
      const normal=new THREE.Vector3().crossVectors(new THREE.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),new THREE.Vector3(c.x-a.x,c.y-a.y,c.z-a.z)).normalize();
      for(const p of triangle.points) {
        positions.push(p.x*scale,p.y*scale,p.z*scale);
        if(smooth && triangle.face==='surface') {
          const u=p.x-shape.x,v=p.z-shape.z;
          const ids=[x+stride*z,x+1+stride*z,x+1+stride*(z+1),x+stride*(z+1)];
          const weights=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
          const n=new THREE.Vector3();
          for(let i=0;i<4;i++) n.addScaledVector(new THREE.Vector3().fromArray(cornerNormals!,ids[i]*3),weights[i]);
          n.normalize(); normals.push(n.x,n.y,n.z);
        } else normals.push(normal.x,normal.y,normal.z);
      }
    }
  }
  const surfaces=[...byValue].map(([cellValue,positions])=>{
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(positions.flatMap((_,i)=>i%3===0?[positions[i],positions[i+2]]:[]),2));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normalsByValue.get(cellValue)!,3));
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return {cellValue,geometry};
  });
  return {chunk:cells?{...chunk,cells}:chunk,surfaces};
}
