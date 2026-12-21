import assert from 'node:assert/strict';
import test from 'node:test';
import { createMobileWalk, mobileWalkPose } from '../src/frontend/camera/mobile_walk';
const frame={worldWidthCells:40000000,worldHeightCells:20000000,centralMeridianDegrees:0,storageOrigin:{x:0,z:0},metersPerCell:1};
const sample=(heading=0)=>({position:{latitude:0,longitude:0,accuracy_m:4,timestamp_ms:10000,mock:false},
  orientation:{heading_deg:heading,elevation_deg:0,roll_deg:0,timestamp_ms:10000,north_reference:'true-north'}});
test('walking camera follows north/east/south/west in the persisted geographic basis',()=>{
  for(const [heading,x,z] of [[0,0,1],[90,1,0],[180,0,-1],[270,-1,0]]){
    const pose=mobileWalkPose(sample(heading),frame,12,10000)!;
    assert.ok(Math.abs(-Math.sin(pose.angles.yaw)-x)<1e-10);
    assert.ok(Math.abs(-Math.cos(pose.angles.yaw)-z)<1e-10);
    assert.equal(pose.position.y,13.65);
  }
});
test('GPS altitude does not become model height; missing terrain or stale/uncertain sensors freeze',()=>{
  const value=sample();Object.assign(value.position,{altitude_m:350});
  assert.equal(mobileWalkPose(value,frame,12,10000)!.position.y,13.65);
  assert.equal(mobileWalkPose(value,frame,null,10000),null);
  assert.equal(mobileWalkPose(value,frame,12,16000),null);
  value.position.accuracy_m=36;assert.equal(mobileWalkPose(value,frame,12,10000),null);
  value.position.accuracy_m=4;value.orientation.north_reference='relative';assert.equal(mobileWalkPose(value,frame,12,10000),null);
  value.orientation.north_reference='true-north';value.position.mock=true;assert.equal(mobileWalkPose(value,frame,12,10000),null);
});

test('mobile relay gates camera input, restores on abort and bounds publication refreshes', async()=>{
  const originals=Object.fromEntries(['window','document','performance'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const events=new EventTarget(),parent={postMessage:()=>{}};
  let tick=10,refreshes=0,resolveRefresh:()=>void=()=>{};
  const dom={documentElement:{dataset:{clientSource:'desktop',mobileDeviceParents:JSON.stringify(['https://project.example'])}},hidden:false};
  Object.defineProperty(globalThis,'window',{configurable:true,value:Object.assign(events,{parent})});
  Object.defineProperty(globalThis,'document',{configurable:true,value:dom});
  Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>tick}});
  const originalPose={position:{x:15,y:20,z:25},angles:{yaw:0,pitch:0,roll:0}};
  let current=structuredClone(originalPose);
  const controller=new AbortController();
  const options={camera:()=>({getSnapshot:()=>structuredClone(current),
    setPosition:(p:typeof current.position)=>{current.position=p;},setAngles:(a:typeof current.angles)=>{current.angles=a;}}),
    surface:()=>({earthGrid:{...frame,schemaVersion:'vectoplan-earth-grid-frame.v1',axisConvention:'x-east-y-up-z-north',horizontalMapping:'vectoplan-periodic-equirectangular'},surfaceCellY:new Map([['0:0',12]])}),
    spawn:{x:0,y:0,z:0},synchronize:()=>{},signal:controller.signal,
    publication:()=>{refreshes++;return new Promise<void>(resolve=>{resolveRefresh=resolve;});}};
  const nonce='00000000-0000-4000-8000-000000000000';
  const send=(data:Record<string,unknown>,origin='https://project.example',source:unknown=parent)=>{
    const event=new Event('message');Object.assign(event,{origin,source,data:{protocol:'vectoplan-mobile-device/1',nonce,project_public_id:'project-a',...data}});events.dispatchEvent(event);
  };
  const measurement=()=>{const value=sample(90);value.position.timestamp_ms=Date.now();value.orientation.timestamp_ms=Date.now();return value;};
  try {
    assert.equal(createMobileWalk(options),null);
    dom.documentElement.dataset.clientSource='mobile';
    const walk=createMobileWalk(options)!;
    send({type:'init',mobile:true},'https://wrong.example');send({type:'measurement',active:true,follow:true,sample:measurement()});
    assert.equal(walk.update(),false);assert.deepEqual(current,originalPose);
    send({type:'init',mobile:true});
    send({type:'measurement',active:true,follow:true,sample:measurement()},'https://project.example',{});
    assert.equal(walk.update(),false);
    send({type:'measurement',active:true,follow:true,sample:measurement()});
    assert.equal(walk.update(),true);assert.equal(current.position.y,13.65);
    const applied=structuredClone(current);tick+=2000;
    assert.equal(walk.update(),true);assert.deepEqual(current,applied);
    send({type:'publication',revision:'one'});walk.update();walk.update();assert.equal(refreshes,1);
    send({type:'publication',revision:'two'});walk.update();assert.equal(refreshes,1);
    resolveRefresh();await new Promise(resolve=>setImmediate(resolve));tick+=6000;walk.update();assert.equal(refreshes,2);
    controller.abort();assert.deepEqual(current,originalPose);assert.equal(walk.update(),false);
    resolveRefresh();await new Promise(resolve=>setImmediate(resolve));
    send({type:'measurement',active:true,follow:true,sample:measurement()});assert.equal(walk.update(),false);
  } finally {
    controller.abort();
    for(const [key,descriptor] of Object.entries(originals))if(descriptor)Object.defineProperty(globalThis,key,descriptor);else Reflect.deleteProperty(globalThis,key);
  }
});
