import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {checkedWorldPreview,checkedGeographicPreview,createMobileScanPreview} from '../src/frontend/scene/mobile_scan_preview';
const frame={schemaVersion:'vectoplan-earth-grid-frame.v1',axisConvention:'x-east-y-up-z-north',
  horizontalMapping:'vectoplan-periodic-equirectangular',worldWidthCells:40000000,worldHeightCells:20000000,
  metersPerCell:1,centralMeridianDegrees:0,storageOrigin:{x:12,y:0,z:15}};
const value=()=>({schema:'vectoplan-world-preview/1',project_public_id:'project-a',scan_id:'scan-a',revision:1,
  source_revision:'source-a',frame_receipt_id:'authority-a',frame:structuredClone(frame),registration_status:'candidate',
  publication_confirmed:false,points:[[1,2,3]],colors:[[50,150,200]]});
test('only a matching authoritative world frame can place a preview',()=>{
  assert.ok(checkedWorldPreview(value(),frame));
  assert.equal(checkedWorldPreview({...value(),schema:'vectoplan-live-display/1'},frame),null);
  assert.equal(checkedWorldPreview(value(),{...frame,metersPerCell:2}),null);
  assert.equal(checkedWorldPreview(value(),{...frame,storageOrigin:{x:13,y:0,z:15}}),null);
  assert.equal(checkedWorldPreview({...value(),points:[[NaN,1,2]]},frame),null);
  assert.equal(checkedWorldPreview({...value(),points:Array(1601).fill([1,2,3])},frame),null);
});
test('one bounded draw object is replaced and disposed, with no model mutation',()=>{
  const parent=new THREE.Group(),surface={earthGrid:structuredClone(frame)},renderer=createMobileScanPreview(parent,()=>surface);
  const first=value();renderer.apply(first);assert.equal(parent.children.length,1);
  const object=parent.children[0] as THREE.Points;let disposed=0;object.geometry.addEventListener('dispose',()=>disposed++);
  renderer.apply(first);assert.equal(parent.children[0],object);
  renderer.apply({...first,revision:2});assert.equal(parent.children.length,1);assert.equal(disposed,1);
  assert.equal(parent.children[0].userData.displayOnly,true);
  surface.earthGrid.storageOrigin.y=5;renderer.update();assert.equal(parent.children.length,0);
  renderer.dispose();renderer.apply(first);assert.equal(parent.children.length,0);
});
const geo=()=>({schema:'vectoplan-geographic-scan-candidate/1',scan_id:'scan-a',project_public_id:'project-a',revision:1,
  source_revision:'a'.repeat(64),registration_status:'candidate',publication_confirmed:false,uncertainty_m:3,
  horizontal_crs:'EPSG:4326',vertical_crs:'EPSG:7837',points:[[0,0,41]],colors:[[50,150,200]]});
test('geographic preview uses the loaded origin, map projection and NHN height',()=>{
  const surface={...frame,metersPerCell:2,storageOrigin:{x:12,y:3,z:15}};
  const result=checkedGeographicPreview(geo(),surface)!;
  assert.ok(result);assert.equal(result.points[0][1],17.5);
  assert.equal(checkedGeographicPreview({...geo(),vertical_crs:'EPSG:4979'},surface),null);
  assert.equal(checkedGeographicPreview({...geo(),points:[[181,0,41]]},surface),null);
  assert.equal(checkedGeographicPreview({...geo(),uncertainty_m:NaN},surface),null);
  assert.equal(checkedGeographicPreview({...geo(),publication_confirmed:true},surface),null);
  assert.equal(checkedGeographicPreview({...geo(),source_revision:'unknown'},surface),null);
});
test('geographic conversion runs on receipt and is invalidated on frame replacement',()=>{
  const parent=new THREE.Group(),surface={earthGrid:structuredClone(frame)},renderer=createMobileScanPreview(parent,()=>surface);
  const value=geo();renderer.apply(value);const object=parent.children[0] as THREE.Points;
  const buffer=object.geometry.getAttribute('position');const bytes=buffer.array.byteLength;
  value.points[0][0]=100;renderer.update();assert.equal(buffer.array.byteLength,bytes);
  assert.equal(parent.children[0],object); // copied GPU data, no retained mutable input
  surface.earthGrid.centralMeridianDegrees=10;renderer.update();assert.equal(parent.children.length,0);
  renderer.dispose();renderer.apply(geo());assert.equal(parent.children.length,0);
});
