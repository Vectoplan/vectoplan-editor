import assert from 'node:assert/strict';
import test from 'node:test';
import type { RuntimeChunkContent } from '../src/frontend/runtime/world/chunk_content';
import { sampleCellAtLocalCoordinates } from '../src/frontend/runtime/world/chunk_content';
import { terrainCellShape, terrainCellTriangles, terrainHeightAt, terrainBlockingBounds, intersectTerrainCell, type TerrainCellShape } from '../src/frontend/runtime/world/terrain_surface';
import { trimTerrainSurfaceCells } from '../src/frontend/scene/terrain_surface_geometry';
import { raycastFromOriginDirection } from '../src/frontend/targeting/raycast';
import { createTerrainOsmOverlay, projectMapFrame, osmGeometryUvs, osmTilePoint, osmWorldTilePoint, TERRAIN_OSM_ZOOM } from '../src/frontend/scene/terrain_osm_overlay';
import * as THREE from 'three';
import berlin from './fixtures/berlin_terrain_cut_cells.json';
import { createBlockCollisionQuery } from '../src/frontend/runtime/physics/block_collision_query';

test('project-only map uses local metres east and north without any parcel', () => {
  const frame = projectMapFrame(new URLSearchParams('lon=11.576124&lat=48.137154'))!;
  const [x,y] = osmWorldTilePoint(0, 0, frame);
  const [tx,ty] = osmTilePoint(11.576124, 48.137154, TERRAIN_OSM_ZOOM);
  assert.ok(Math.hypot(tx-x, ty-y) < 1e-8);
  const [east, north] = osmWorldTilePoint(50, 50, frame);
  assert.ok(east > x && north < y && Math.abs(east-x-(y-north)) < .01);
  for (const query of ['lat=48','lon=11&lat=', 'lon=0&lat=0.00002','lon=181&lat=48','lon=11&lat=89']) {
    assert.equal(projectMapFrame(new URLSearchParams(query)), null);
  }
});

function chunkFixture(): RuntimeChunkContent {
  const size=4,cells=Array(size**3).fill(0);
  for(let z=0;z<size;z++)for(let y=0;y<3;y++)for(let x=0;x<size;x++)cells[x+size*(y+size*z)]=1;
  const entry={blockTypeId:'system_terrain_humus',cellValue:1,solid:true,breakable:true,placeable:true,paletteIndex:0,metadata:{}};
  return {chunkKey:'0:0:0',chunkX:0,chunkY:0,chunkZ:0,chunkSize:size,cellSize:1,cells,palette:[entry],
    paletteByCellValue:new Map([[1,entry]]),raw:{metadata:{terrainSurface:{schemaVersion:'terrain-cut-cells.v1',cornerHeights:Array.from({length:25},(_,i)=>2.2+(i%5)*.1)}}}} as unknown as RuntimeChunkContent;
}
const shape:TerrainCellShape={x:0,y:0,z:0,heights:[.2,.8,.8,.2]};

test('steep terrain remains a complete surface across vertical chunks and hides internal cut faces',()=>{
  const base=chunkFixture(),size=4;
  const height=(x:number)=>.2+3.2*x;
  const occupied=(x:number,y:number,z:number)=>x>=0&&x<size&&z>=0&&z<size&&y>=0&&y<Math.ceil(height(x+1));
  let area=0,triangles=0;
  for(let cy=0;cy<4;cy++) {
    const corners=Array.from({length:25},(_,i)=>height(i%5));
    const chunk={...base,chunkY:cy,cells:Array.from({length:64},(_,i)=>occupied(i%4,cy*4+Math.floor(i/4)%4,Math.floor(i/16))?1:0),
      raw:{metadata:{terrainSurface:{schemaVersion:'terrain-cut-cells.v1',cornerHeights:corners}}}} as RuntimeChunkContent;
    const mesh=trimTerrainSurfaceCells(chunk,occupied);
    for(const part of mesh.surfaces){
      const p=part.geometry.getAttribute('position');
      for(let i=0;i<p.count;i+=3){
        if([i,i+1,i+2].every(j=>Math.abs(p.getY(j)-height(p.getX(j)))<1e-5)) {
          area+=Math.abs((p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i)))/2;
          triangles++;
        } else {
          // Only outer world walls/floor remain, never internal cube fins.
          assert.ok([0,4].some(edge=>[i,i+1,i+2].every(j=>Math.abs(p.getX(j)-edge)<1e-6||Math.abs(p.getZ(j)-edge)<1e-6))
            || [i,i+1,i+2].every(j=>p.getY(j)===0));
        }
      }
      part.geometry.dispose();
    }
  }
  assert.ok(triangles>32);assert.ok(Math.abs(area-16)<1e-5,`projected surface area ${area}`);
});

test('surface normals use the shared DGM field and mining still exposes a closed side',()=>{
  const base=chunkFixture(),n=new THREE.Vector3(-.1,1,0).normalize();
  const chunk={...base,raw:{metadata:{terrainSurface:{...base.raw.metadata.terrainSurface as object,
    cornerNormals:Array.from({length:25},()=>n.toArray()).flat()}}}} as RuntimeChunkContent;
  const built=trimTerrainSurfaceCells(chunk);
  for(const part of built.surfaces){
    const p=part.geometry.getAttribute('position'),normals=part.geometry.getAttribute('normal');
    for(let i=0;i<p.count;i++) if(Math.abs(p.getY(i)-(2.2+p.getX(i)*.1))<1e-5)
      if(normals.getY(i)>0) assert.ok(Math.abs(normals.getX(i)-n.x)<1e-6);
    part.geometry.dispose();
  }
  const removed={...chunk,cells:chunk.cells.map((v,i)=>i===9?0:v)};
  const mined=trimTerrainSurfaceCells(removed);
  assert.ok(mined.surfaces.some(part=>{
    const p=part.geometry.getAttribute('position'),n=part.geometry.getAttribute('normal');
    return Array.from({length:p.count},(_,i)=>i).some(i=>p.getX(i)===1&&p.getY(i)>2&&n.getX(i)>.9);
  }));
  mined.surfaces.forEach(part=>part.geometry.dispose());
});

test('cut terrain closes a wedge with the exact continuous volume',()=>{
  let volume=0;
  for(const {points:[a,b,c]} of terrainCellTriangles(shape)) {
    for(const p of [a,b,c])assert.ok(p.y>=0&&p.y<=1);
    volume+=(a.x*(b.y*c.z-b.z*c.y)+a.y*(b.z*c.x-b.x*c.z)+a.z*(b.x*c.y-b.y*c.x))/6;
  }
  assert.ok(Math.abs(volume-.5)<1e-6);
});

test('surface crossing a block boundary is clipped at the true slope, without a staircase',()=>{
  const crossing:TerrainCellShape={...shape,heights:[.5,1.5,1.5,.5]};
  const triangles=terrainCellTriangles(crossing);
  assert.ok(triangles.some(t=>t.points.some(p=>p.x===.5&&p.y===1)));
  assert.ok(triangles.every(t=>t.points.every(p=>p.y<=1)));
  const low=intersectTerrainCell(crossing,{x:.25,y:3,z:.5},{x:0,y:-1,z:0},0,10);
  assert.ok(low);assert.ok(Math.abs(low.distance-2.25)<1e-6);
});

test('steep terrain crossing several cell floors has no self-intersecting side fins',()=>{
  for(const heights of [[-3,2,2,-3],[2,-3,-3,2],[-3,-3,2,2],[2,2,-3,-3]] as [number,number,number,number][]){
    for(let y=-3;y<2;y++){
      const steep={x:0,y,z:0,heights};
      for(const triangle of terrainCellTriangles(steep)){
        for(const weights of [[1/3,1/3,1/3],[.1,.8,.1],[.8,.1,.1],[.1,.1,.8]]){
          const point=triangle.points.reduce((p,v,i)=>({x:p.x+v.x*weights[i],y:p.y+v.y*weights[i],z:p.z+v.z*weights[i]}),{x:0,y:0,z:0});
          assert.ok(point.y<=terrainHeightAt(steep,point.x,point.z)+1e-6,JSON.stringify({steep,point,triangle}));
          assert.ok(point.y>=y-1e-6&&point.y<=y+1+1e-6);
        }
      }
    }
  }
});

test('picking hits the visible slope and skips the empty part of the routing cube',()=>{
  const hit=intersectTerrainCell(shape,{x:.5,y:2,z:.5},{x:0,y:-1,z:0},0,10);
  assert.ok(hit);assert.ok(Math.abs(hit.distance-1.5)<1e-6);assert.ok(hit.normal.y>0);
  assert.equal(intersectTerrainCell(shape,{x:-1,y:.9,z:.5},{x:1,y:0,z:0},0,10),null);
});

test('physics contact follows the player footprint instead of the entire cube height',()=>{
  const bounds=terrainBlockingBounds(shape,{min:{x:.1,y:0,z:.1},max:{x:.3,y:2,z:.6}});
  assert.ok(bounds);assert.ok(Math.abs(bounds.max.y-.38)<1e-6);
});

test('shared collision query permits the empty portion above a cut cell',()=>{
  const query=createBlockCollisionQuery({
    getCollisionCell:cell=>({kind:cell.x===0&&cell.y===0&&cell.z===0?'solid':'air',loaded:true,solid:cell.x===0&&cell.y===0&&cell.z===0}),
    getBlockingBounds:(_,bounds)=>terrainBlockingBounds(shape,bounds),
  });
  assert.equal(query.getBlockingBlockAabbsForAabb({min:{x:.1,y:.5,z:.1},max:{x:.3,y:1.8,z:.6}}).collides,false);
  const contact=query.getBlockingBlockAabbsForAabb({min:{x:.1,y:.2,z:.1},max:{x:.3,y:1.8,z:.6}});
  assert.equal(contact.collides,true);assert.ok(Math.abs(contact.blockingAabbs[0].max.y-.38)<1e-6);
});

test('only the terrain surface is cut; mining removes it and reveals regular blocks',()=>{
  const chunk=chunkFixture();
  assert.equal(terrainCellShape(chunk,0,1,0),null);
  assert.ok(terrainCellShape(chunk,0,2,0));
  const built=trimTerrainSurfaceCells(chunk);
  assert.equal(built.chunk.cells[8],0);assert.equal(built.chunk.cells[4],1);
  assert.ok(built.surfaces.length>0);
  const removed={...chunk,cells:chunk.cells.map((v,i)=>i===8?0:v)};
  assert.equal(terrainCellShape(removed,0,2,0),null);
  assert.equal(terrainCellShape(removed,0,1,0),null);
  for(const part of built.surfaces)part.geometry.dispose();
});

test('DDA uses exact cut geometry for both workspace camera rays',()=>{
  const chunk=chunkFixture();
  const hit=raycastFromOriginDirection({origin:{x:.5,y:3.5,z:.5},direction:{x:0,y:-1,z:0},chunkSize:4,
    sampler:(_,address)=>sampleCellAtLocalCoordinates(chunk,address),options:{maxDistance:4,maxSteps:32,stepSize:.1}});
  assert.ok(hit.hit);assert.equal(hit.sourceCell?.worldY,2);
  assert.ok(Math.abs(hit.position!.y-2.25)<1e-6);
});

test('explicitly placed terrain blocks stay full cubes after snapshot reload',()=>{
  const chunk=chunkFixture();
  const updated={...chunk,source:'snapshot',raw:{...chunk.raw,metadata:{terrainSurface:{...chunk.raw.metadata.terrainSurface as object,fullCellIndices:[8]}}}} as RuntimeChunkContent;
  assert.equal(terrainCellShape(updated,0,2,0),null);
  assert.ok(terrainCellShape(updated,1,2,0));
});

test('OSM raster coordinates preserve north/south and east/west orientation',()=>{
  assert.deepEqual(osmTilePoint(0,0,0),[.5,.5]);
  const berlin=osmTilePoint(13.4,52.52,16),east=osmTilePoint(13.41,52.52,16),north=osmTilePoint(13.4,52.53,16);
  assert.ok(east[0]>berlin[0]);assert.ok(north[1]<berlin[1]);
});

test('OSM UVs retain centimetre detail at Berlin latitude and agree at chunk seams',()=>{
  const frame=berlin.earthGrid;
  const point=osmWorldTilePoint(0,0,frame);
  const origin:[number,number]=[Math.floor(point[0]),Math.floor(point[1])];
  const a=new THREE.BufferGeometry();
  a.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.01,0,.01,16,0,16],3));
  const uv=osmGeometryUvs(a,new THREE.Matrix4(),frame,origin);
  assert.ok(uv[2]>uv[0]);assert.ok(uv[3]<uv[1]);
  const exact=osmWorldTilePoint(.01,.01,frame);
  assert.ok(Math.abs((uv[2]-(exact[0]-origin[0]))*256)<.0001);
  assert.ok(Math.abs((uv[3]-(exact[1]-origin[1]))*256)<.0001);
  const neighbour=new THREE.BufferGeometry();
  neighbour.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));
  const adjacent=osmGeometryUvs(neighbour,new THREE.Matrix4().makeTranslation(16,0,16),frame,origin);
  assert.deepEqual(Array.from(adjacent),Array.from(uv.slice(4)));
  assert.equal(TERRAIN_OSM_ZOOM,19);
  a.dispose();neighbour.dispose();
});

test('project-only ground reuses cached tiles on terrain arrival, then releases the flat meshes',async()=>{
  const original={document:globalThis.document,window:globalThis.window,Image:globalThis.Image};
  class Element {
    style={};dataset={};childNodes:any[]=[];
    append(...children:any[]){this.childNodes.push(...children);}
    replaceChildren(){this.childNodes.length=0;}
    addEventListener(){} remove(){}
  }
  class Raster {
    onload:Function|null=null;
    set src(url:string){queueMicrotask(()=>this.onload?.());}
  }
  Object.assign(globalThis,{document:{createElement:()=>new Element()},window:{setTimeout,clearTimeout},Image:Raster});
  let overlay:ReturnType<typeof createTerrainOsmOverlay>|undefined;
  try {
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(45,1,.05,500);
    camera.position.set(0,60,-10);camera.lookAt(0,1,0);
    const frame=projectMapFrame(new URLSearchParams('lon=11.576124&lat=48.137154'))!;
    let meshes: THREE.Mesh[]=[];
    const placeholder={...frame,centralMeridianDegrees:0,storageOrigin:{x:0,z:0}};
    overlay=createTerrainOsmOverlay({host:new Element() as any,scene,projectFrame:frame,
      getFrame:()=>placeholder,getCamera:()=>camera,getMeshes:()=>meshes});
    await new Promise(resolve=>setImmediate(resolve));
    const flat=[...scene.children] as THREE.Mesh[];
    assert.ok(flat.length>0&&flat.length<=25);
    assert.ok(flat.every(tile=>tile.position.y===1 && tile.userData.terrainOsmOverlay));
    assert.equal((flat[0].material as THREE.Material).polygonOffsetFactor,0);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(90,90).rotateX(-Math.PI/2));
    ground.position.y=1; scene.add(ground); meshes=[ground];
    overlay.update();
    assert.ok(flat.every(tile=>!tile.parent));
    assert.ok(ground.children.some(layer=>flat.some(tile=>tile.material===(layer as THREE.Mesh).material)));
    meshes=[];overlay.update();
    assert.equal(ground.children.length,0);
    assert.ok(scene.children.length>1);
    overlay.destroy();overlay=undefined;
    assert.equal(scene.children.length,1);
  } finally {overlay?.destroy();Object.assign(globalThis,original);}
});

test('legacy OSM starts automatically with attribution and retains its map through camera changes and remesh',async()=>{
  const elements:any[]=[],images:any[]=[];
  const original={document:globalThis.document,window:globalThis.window,Image:globalThis.Image};
  class Element {
    style:any={};dataset:any={};children:any[]=[];listeners=new Map<string,Function>();checked=false;
    constructor(readonly tag:string){elements.push(this);}
    append(...children:any[]){this.children.push(...children);}
    replaceChildren(...children:any[]){this.children=children;}
    get childNodes(){return this.children;}
    setAttribute(){} addEventListener(name:string,fn:Function){this.listeners.set(name,fn);} remove(){}
  }
  class FakeImage { onload:Function|null=null;onerror:Function|null=null;src='';constructor(){images.push(this);} }
  Object.assign(globalThis,{document:{createElement:(tag:string)=>new Element(tag),createTextNode:(text:string)=>text},
    window:{setTimeout,clearTimeout},Image:FakeImage});
  let overlay:ReturnType<typeof createTerrainOsmOverlay>|undefined;
  try {
    const parent=new THREE.Group();
    const make=()=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(16,1,16));mesh.position.set(8,.5,8);parent.add(mesh);return mesh;};
    let source=make(),meshes=[source];
    const camera=new THREE.PerspectiveCamera(55,1,.1,2000);camera.position.set(8,45,40);camera.lookAt(8,0,8);
    overlay=createTerrainOsmOverlay({host:new Element('host') as any,getFrame:()=>berlin.earthGrid,getCamera:()=>camera,getMeshes:()=>meshes});
    assert.equal(elements.find(e=>e.tag==='input'),undefined);
    assert.equal(elements.find(e=>e.className==='terrain-map-control'),undefined);
    const link=elements.find(e=>e.className==='terrain-map-attribution');
    assert.equal(link.children[0].textContent,'© OpenStreetMap');
    assert.equal(link.children[0].href,'https://www.openstreetmap.org/copyright');
    assert.match(link.style.cssText,/right:12px;bottom:10px/);
    assert.ok(images.length>0&&images.length<=4);
    for(const image of images)image.onload?.();
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(source.children.length>0);
    const first=source.children[0] as THREE.Mesh;
    const material=first.material;
    const uvs=Array.from(first.geometry.getAttribute('uv').array);
    const requestCount=images.length;
    camera.position.set(17,70,80);camera.lookAt(8,0,8);overlay.update();
    assert.equal((source.children[0] as THREE.Mesh).material,material);
    parent.remove(source);const previous=source;source=make();meshes=[source];
    overlay.update(); // No elapsed 250-ms/1-s timer and no network response.
    assert.equal(previous.children.length,0);
    assert.ok(source.children.length>0);
    assert.equal((source.children[0] as THREE.Mesh).material,material);
    assert.deepEqual(Array.from((source.children[0] as THREE.Mesh).geometry.getAttribute('uv').array),uvs);
    assert.equal(images.length,requestCount);
    assert.ok(images.every(image=>image.src.includes('/19/')));
    for(const image of images)image.onload?.();
  } finally {
    overlay?.destroy();for(const image of images)image.onerror?.();Object.assign(globalThis,original);
  }
});

test('a failed configured map style loads OSM in the same request slot and keeps it during remeshing', async () => {
  const images:any[] = [], elements:any[] = [];
  const original = { document:globalThis.document, window:globalThis.window, Image:globalThis.Image };
  class Element {
    style:any = {}; dataset:any = {}; children:any[] = [];
    constructor(readonly tag:string) { elements.push(this); }
    append(...values:any[]) { this.children.push(...values); }
    replaceChildren(...children:any[]) { this.children=children; }
    get childNodes() { return this.children; }
    setAttribute() {} addEventListener() {} remove() {}
  }
  class FakeImage { onload:Function|null=null; onerror:Function|null=null; src=''; constructor() { images.push(this); } }
  Object.assign(globalThis, { document:{createElement:(tag:string)=>new Element(tag)}, window:{setTimeout,clearTimeout}, Image:FakeImage });
  let overlay:ReturnType<typeof createTerrainOsmOverlay>|undefined;
  try {
    const parent = new THREE.Group();
    const make = () => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(16,1,16)); mesh.position.set(8,.5,8); parent.add(mesh); return mesh; };
    let source = make();
    const camera = new THREE.PerspectiveCamera(55,1,.1,2000); camera.position.set(8,45,40); camera.lookAt(8,0,8);
    overlay = createTerrainOsmOverlay({host:new Element('host') as any, getFrame:()=>berlin.earthGrid,
      getCamera:()=>camera, getMeshes:()=>[source], provider:{id:'configured-light',label:'Light',
        tileUrl:'https://style.example.invalid/{z}/{x}/{y}.png',
        attribution:{label:'Configured source',url:'https://style.example.invalid/attribution'}}});
    assert.ok(images.length>0 && images.length<=4);
    for (const image of images) {
      assert.ok(images.filter(entry=>entry.onload).length<=4, 'fallback must share the four concurrent request slots');
      if (image.src.includes('style.example.invalid')) image.onerror?.(); else image.onload?.();
      await new Promise(resolve=>setImmediate(resolve));
    }
    assert.ok(images.some(image=>image.src.startsWith('https://tile.openstreetmap.org/19/')));
    assert.ok(source.children.length>0);
    const material = (source.children[0] as THREE.Mesh).material;
    assert.ok(material.map.image.src.startsWith('https://tile.openstreetmap.org/'));
    const requests = images.length;
    parent.remove(source); source = make(); overlay.update();
    assert.equal((source.children[0] as THREE.Mesh).material, material);
    assert.equal(images.length, requests);
    assert.equal(elements.find(element=>element.className==='terrain-map-attribution').dataset.activeProviders, 'osm');
  } finally { overlay?.destroy(); images.forEach(image=>image.onerror?.()); Object.assign(globalThis,original); }
});
