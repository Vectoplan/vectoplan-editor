import * as T from "three";
import type {PhysicsAabb} from "../runtime/physics/physics_models";
import type {VoxelCollisionQueryLike} from "../runtime/physics/voxel_collision_solver";

const axes = ["x","y","z"] as const;

// Clip each candidate triangle to the player's swept box. Whole-object AABBs
// would seal courtyards, overhangs and the space inside a curved road.
function clip(points:T.Vector3[], axis:"x"|"y"|"z", value:number, sign:number) {
  const result:T.Vector3[]=[];
  let a=points.at(-1)!;
  for(const b of points){
    const from=(a[axis]-value)*sign, to=(b[axis]-value)*sign;
    if((from<0)!==(to<0))result.push(a.clone().lerp(b,from/(from-to)));
    if(to>=0)result.push(b);
    a=b;
  }
  return result;
}

// Trim only the corners of the swept player footprint. A square 60 cm
// player otherwise spans 85 cm in a diagonal doorway. The axial reach and
// full height are unchanged, including on stairs and against closed windows.
function bevel(points:T.Vector3[], box:PhysicsAabb) {
  const inset=Math.min(.3,(box.max.x-box.min.x)/2,(box.max.z-box.min.z)/2)*(2-Math.SQRT2);
  if(inset<=0)return points;
  for(const x of [-1,1])for(const z of [-1,1]){
    if(!points.length)return points;
    const k=x*(x>0?box.max.x:box.min.x)+z*(z>0?box.max.z:box.min.z)-inset;
    const result:T.Vector3[]=[];
    let a=points.at(-1)!;
    for(const b of points){
      const u=k-x*a.x-z*a.z,v=k-x*b.x-z*b.z;
      if((u<0)!==(v<0))result.push(a.clone().lerp(b,u/(u-v)));
      if(v>=0)result.push(b);
      a=b;
    }
    points=result;
  }
  return points;
}

export function cadCollisions(group:T.Group) {
  group.updateMatrixWorld(true);
  const surfaces=group.children.flatMap(obj=>{
    if(!(obj as T.Mesh).isMesh)return [];
    const mesh=obj as T.Mesh;
    const attr=mesh.geometry.getAttribute("position");
    const matrix=mesh.matrixWorld;
    type Range={start:number;end:number;parts?:{start:number;openLeafEnd?:number}[]};
    const ranges:Range[]=mesh.geometry.userData.ranges??[{start:0,end:attr.count}];
    const v=new T.Vector3();
    // A floor may contain thousands of window, door and tread triangles.
    // Reject whole contiguous batches before any triangle clipping.
    const batches:{start:number;end:number}[]=[];
    for(const range of ranges){
      // An open leaf and its handle are decorative. Keep the jambs,
      // lintel and every closed panel in the collision data.
      let first=range.start;
      function until(last:number) {
        for(let start=first;start<last;start+=432)batches.push({start,end:Math.min(start+432,last)});
      }
      for(const part of range.parts||[]){
        if(part.openLeafEnd==null)continue;
        until(part.start);
        first=part.openLeafEnd;
      }
      until(range.end);
    }
    return batches.map(({start,end})=>{
      const bounds=new T.Box3();
      for(let i=start;i<end;i++)bounds.expandByPoint(v.fromBufferAttribute(attr,i));
      return {attr,matrix,start,end,bounds:bounds.applyMatrix4(matrix)};
    });
  });
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const tri=new T.Triangle(a,b,c),probe=new T.Box3();
  function candidates(box:PhysicsAabb){
    const hits:PhysicsAabb[]=[];
    probe.min.copy(box.min);probe.max.copy(box.max);
    for(const {bounds,attr,matrix,start,end} of surfaces){
      if(!bounds.intersectsBox(probe))continue;
      for(let i=start;i<end;i+=3){
        a.fromBufferAttribute(attr,i).applyMatrix4(matrix);
        b.fromBufferAttribute(attr,i+1).applyMatrix4(matrix);
        c.fromBufferAttribute(attr,i+2).applyMatrix4(matrix);
        if(!probe.intersectsTriangle(tri))continue;
        let points=[a,b,c];
        for(const axis of axes){
          points=clip(points,axis,box.min[axis],1);
          points=clip(points,axis,box.max[axis],-1);
        }
        // Give zero-thickness surfaces a sub-millimetre skin for the solver.
        if(points.length)points=bevel(points,box);
        if(points.length)hits.push(new T.Box3().setFromPoints(points).expandByScalar(.0001));
      }
    }
    return hits;
  }
  // Omitting the optional voxel-only probe routes floor and ceiling checks
  // through the same combined query as movement.
  return (world:VoxelCollisionQueryLike):VoxelCollisionQueryLike=>({
    cadStepHeight:.245,
    getBlockingBlockAabbsForAabb(box,opts){
      const base=world.getBlockingBlockAabbsForAabb(box,opts);
      const hits=candidates(box);
      return hits.length?{...base,collides:true,blockingAabbs:[...base.blockingAabbs,...hits]}:base;
    }
  });
}
