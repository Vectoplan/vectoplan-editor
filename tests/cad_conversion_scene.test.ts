import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { CadConversionScene, cadStationLayout } from "../src/frontend/reconstruction_preview/cad_conversion_scene";

function build(item: Record<string, unknown>) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 4), new THREE.MeshStandardMaterial());
  mesh.position.set(Number(item.x || 0), 1.5, 0);
  return mesh;
}
function progress(phase: string, objects: unknown[], state = "completed") {
  return {eventType:"cad.progress", data:{phase, objects, state, geometryCount:objects.length}};
}

test("one scene contains three separate stations with a shared metric scale", () => {
  const scene = new CadConversionScene(build);
  scene.apply(progress("import", [{id:"same",x:500000}]));
  scene.apply(progress("bridge", [{id:"same",x:500000}]));
  scene.apply(progress("output", [{id:"same",x:500000}]));
  assert.equal(scene.root.children.length, 3);
  const snapshots = scene.snapshot();
  assert.deepEqual(snapshots.map(s=>s.objects), [1,1,1]);
  assert(snapshots[0].offset[0] < snapshots[1].offset[0]);
  assert(snapshots[1].offset[0] < snapshots[2].offset[0]);
  assert.deepEqual(snapshots[0].origin, snapshots[2].origin);
  for (const stage of Object.values(scene.stations)) assert.deepEqual(stage.content.scale.toArray(), [1,1,1]);
  assert(scene.bounds.max.x - scene.bounds.min.x < 100);
  scene.destroy();
});

test("a changed export position remains visibly different after layout", () => {
  const scene = new CadConversionScene(build);
  scene.apply(progress("import", [{id:"shape",x:100}]));
  scene.apply(progress("output", [{id:"shape",x:102}]));
  const source = scene.stations.import.objects.get("shape")!.getWorldPosition(new THREE.Vector3());
  const output = scene.stations.output.objects.get("shape")!.getWorldPosition(new THREE.Vector3());
  const stationDistance = scene.stations.output.group.position.x - scene.stations.import.group.position.x;
  assert(Math.abs((output.x - source.x) - stationDistance - 2) < 1e-9);
  scene.destroy();
});

test("replaying progress does not duplicate geometry and a reset clears all stations", () => {
  const scene = new CadConversionScene(build);
  const event = progress("import", [{id:"a"},{id:"b"}], "running");
  scene.apply(event); scene.apply(event);
  assert.equal(scene.stations.import.objects.size, 2);
  scene.reset({targetLabel:"AutoCAD · .dwg",sourceFilename:"project.ndw"});
  assert.deepEqual(scene.snapshot().map(s=>s.objects), [0,0,0]);
  assert.equal(scene.stations.output.title, "AutoCAD · .dwg");
  assert.equal(scene.stations.import.detail, "project.ndw");
  scene.destroy();
});

test("missing output preview and blocked workers never copy source geometry into output", () => {
  const scene = new CadConversionScene(build);
  scene.apply(progress("import", [{id:"a"}]));
  scene.apply({eventType:"workflow.stage",stage:{id:"target_reimport",state:"skipped"},data:{message:"Reader fehlt"}});
  assert.equal(scene.stations.output.state, "skipped");
  assert.equal(scene.stations.output.objects.size, 0);
  scene.apply({jobStatus:"blocked",data:{error:{message:"Worker fehlt"}}});
  assert.equal(scene.stations.bridge.state, "failed");
  assert.equal(scene.stations.import.objects.size, 1);
  scene.destroy();
});

test("empty or flat geometry still produces finite separated work positions", () => {
  for (const bounds of [new THREE.Box3(),new THREE.Box3(new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0))]) {
    const layout = cadStationLayout(bounds);
    assert(layout.width > 0 && layout.depth > 0 && layout.gap > 0);
    assert(layout.origin.toArray().every(Number.isFinite));
    assert(layout.offsets.every(Number.isFinite));
  }
});

import {buildCadScene,connectCadScene,disposeCad} from "../src/frontend/scene/cad_project_scene";
import {cadCollisions} from "../src/frontend/scene/cad_collision";
test("CAD physics tests the actual surfaces, including openings in a concave footprint",async()=>{
  const shape={...box,free_points_mm:[[0,0],[4000,0],[4000,1000],[1000,1000],[1000,4000],[0,4000]]};
  const group=await buildCadScene({revision:1,storeys:[],bodies:[{id:"b",storey:"floor",body:shape}]},new AbortController().signal);
  const wrapped=cadCollisions(group)({getBlockingBlockAabbsForAabb:()=>({blockingAabbs:[],collides:false} as any)});
  const hit=(x:number,y:number,z:number)=>wrapped.getBlockingBlockAabbsForAabb({min:{x,y,z},max:{x:x+.3,y:y+.3,z:z+.3}}).collides;
  assert.equal(hit(2,2,2),false);
  assert.equal(hit(.9,2,2),true);
  assert.equal(hit(.3,4,2),true);
  assert.equal(hit(.3,5,2),false);
  disposeCad(group);
});
const box={design:"box",center_mm:[1000,2000],width_mm:2000,depth_mm:4000,height_mm:3000,
  turn_deg:0,radius_mm:0,preview_base_mm:200,top_pct:100,slope_mm:0,material_ref:"concrete",preview_color:"#999999"};
const sceneData={revision:3,storeys:[{id:"floor",elevationMm:3000}],
  bodies:[{id:"a",body:box,storey:"floor",transform:{translateX:2000,translateY:-1000}}]};

test("CAD uses the floor datum, millimetres and north-up editing space",async()=>{
  const controller=new AbortController();
  const group=await buildCadScene(sceneData,controller.signal);
  const bounds=new THREE.Box3().setFromObject(group);
  assert.deepEqual(bounds.min.toArray(),[2,4.2,1]);
  assert.deepEqual(bounds.max.toArray(),[4,7.2,5]);
  disposeCad(group);
  assert.equal(group.children.length,0);
  controller.abort();
  await assert.rejects(buildCadScene(sceneData,controller.signal));
});

test("CAD linework reaches the scene on its own storey without adding physical surfaces",async()=>{
  const prior=(globalThis as any).VPDraft;
  const linework=[{id:"l",storey:"floor",type:"line3d",a:[2000,3000,500],b:[3000,5000,750]}];
  (globalThis as any).VPDraft={
    finish:()=>160,
    renderThree(T:typeof THREE,parent:THREE.Group,rows:typeof linework,convert:(p:number[],id:string)=>number[]){
      const points=rows.flatMap(row=>[row.a,row.b].flatMap(p=>convert(p,row.storey)));
      const geometry=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(points,3));
      parent.add(new T.LineSegments(geometry,new T.LineBasicMaterial()));
    }
  };
  try{
    const group=await buildCadScene({...sceneData,bodies:[],linework},new AbortController().signal);
    const line=group.children[0];
    assert(line instanceof THREE.LineSegments);
    const points=line.geometry.getAttribute("position");
    assert.equal(points.getX(0),2);
    assert.equal(points.getZ(1),5);
    assert(Math.abs(points.getY(0)-4.508)<.00001);
    const wrapped=cadCollisions(group)({getBlockingBlockAabbsForAabb:()=>({blockingAabbs:[],collides:false} as any)});
    assert.equal(wrapped.getBlockingBlockAabbsForAabb({min:{x:1,y:4,z:2},max:{x:4,y:5,z:6}}).collides,false);
    disposeCad(group);
  }finally{(globalThis as any).VPDraft=prior}
});

test("hidden editor cancels stale CAD reads and clears a deleted revision",async()=>{
  const scene=new THREE.Scene(),controller=new AbortController(),prior=globalThis.fetch;
  const calls:((r:Response)=>void)[]=[];
  globalThis.fetch=()=>new Promise(resolve=>calls.push(resolve));
  const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
  try{
    const show=connectCadScene(scene,"chunk","world","ro.test",controller.signal);
    show(true);show(true);show(false);show(true);
    assert.equal(calls.length,2);
    calls[1](Response.json(sceneData));
    calls[0](Response.json({...sceneData,revision:1}));
    await tick();
    assert.equal(scene.children.length,1);
    assert.equal(scene.children[0].userData.revision,3);
    show(false);show(true);
    calls[2](Response.json({...sceneData,revision:4,bodies:[]}));
    await tick();
    assert.equal(scene.children[0].children.length,0);
    controller.abort();
    assert.equal(scene.children.length,0);
  }finally{controller.abort();globalThis.fetch=prior}
});

import {resolveAabbMovement} from "../src/frontend/runtime/physics/voxel_collision_solver";

test("CAD walking clears a door threshold and stair treads but not a full wall",()=>{
  const group=new THREE.Group();
  function box(x:number,y:number,width:number,height:number){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,3).toNonIndexed(),new THREE.MeshBasicMaterial());
    mesh.position.set(x,y+height/2,0);group.add(mesh);
  }
  box(0,-.2,12,.2);
  box(1,.0,2,.17);
  box(2.2,0,.4,.34);
  box(2.6,0,.4,.51);
  box(3.4,0,1.2,.68);
  box(4.5,0,1,3);
  const query=cadCollisions(group)({getBlockingBlockAabbsForAabb:()=>({blockingAabbs:[],collides:false,cellsResult:{ok:true,missingCellCount:0}} as any)});
  let aabb={min:{x:-1,y:.0002,z:-.25},max:{x:-.5,y:1.801,z:.25}};
  for(let i=0;i<70;i++){
    const result=resolveAabbMovement({query,aabb,delta:{x:.08,y:-.01}});
    assert(result.ok,result.warnings.join(","));
    assert(result.appliedDelta.y<.245);
    aabb=result.finalAabb;
  }
  assert(Math.abs(aabb.max.x-4)<.002,JSON.stringify(aabb));
  assert(Math.abs(aabb.min.y-.68)<.002);
  disposeCad(group);
});

test("walk both ways through a diagonal unit door without catching its leaf",()=>{
  const group=new THREE.Group(),angle=Math.PI/4;
  function wall(x:number,width:number,leaf=false){
    const geometry=new THREE.BoxGeometry(width,2.4,.15).toNonIndexed();
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
    if(leaf)geometry.userData.ranges=[{start:0,end:36,parts:[{start:0,openLeafEnd:36}]}];
    mesh.rotation.y=-angle;
    mesh.position.set(x*Math.cos(angle),1.2,x*Math.sin(angle));
    group.add(mesh);
  }
  wall(-1.44,2);wall(1.44,2);wall(-.315,.17,true);
  const query=cadCollisions(group)({getBlockingBlockAabbsForAabb:()=>({blockingAabbs:[],collides:false,cellsResult:{ok:true,missingCellCount:0}} as any)});
  for(const [offset,stop] of [[-.08,false],[.08,false],[.61,true]] as const){
    const x=offset*Math.cos(angle)-.9,z=offset*Math.sin(angle)+.9;
    let aabb={min:{x:x-.3,y:.002,z:z-.3},max:{x:x+.3,y:1.802,z:z+.3}};
    for(const direction of [1,-1]){
      for(let i=0;i<45;i++){
        const result=resolveAabbMovement({query,aabb,delta:{x:.04*direction,z:-.04*direction}});
        assert(result.ok);aabb=result.finalAabb;
      }
      if(stop){assert(aabb.min.x<aabb.min.z);break}
      assert(Math.abs(aabb.min.x+.3-x-(direction===1?1.8:0))<.001);
    }
  }
  disposeCad(group);
});
