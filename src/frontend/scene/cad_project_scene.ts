import * as T from "three";
import {cadCollisions} from "./cad_collision";
import {cadWorldEdit} from "../world_edit/cad_body";
import type {SceneRuntimeHandle} from "./scene_runtime";
import {M, contract, geometry, readPattern, levels, calculation, sharedRoof} from "./cad_profiles";
import {buildSolarLayout, createSolarMesh, solarFaces} from "../world_edit/systems/solar/layout";

type Body = {id:string; storey:string; body:unknown; transform?:Record<string,number>};
type Snapshot = {revision:number; districtStudy?:unknown; filecloudPending?:boolean; linework?:unknown[]; storeys:{id:string; elevationMm:number; heightMm?:number; floorBuildUpMm?:number}[]; bodies:Body[]; planScale?:number[]};
type Vertex = [number,number,number];

function buildingFinishes(spec?:{levelIds?:string[];floorBuildUps?:(number|null)[]}, finishes?:Map<string,number>) {
  return spec?.levelIds?.map((id:string,i:number)=>spec.floorBuildUps?.[i]??finishes?.get(id))??spec?.floorBuildUps;
}

// Model space is Chunk X/Z. Edits are expressed in the metric, north-up plan.
// The anchor cancels out because rotation, shear and scaling pivot around the body.
function placeBody(row:Body,elevation:number,scale:number[]) {
  const [m] = readPattern({format:contract,unit:"mm",bodies:[row.body]},true);
  const [sx,sz]=scale, edit=row.transform ?? {};
  const points=geometry(m).points_mm.map(([x,z])=>[x*sx,z*sz]);
  const mid=(k:number)=> (Math.min(...points.map(p=>p[k]))+Math.max(...points.map(p=>p[k])))/2;
  const cx=mid(0),cz=mid(1),theta=(edit.rotation??0)*Math.PI/180;
  const skew=Math.tan((edit.skewX??0)*Math.PI/180),c=Math.cos(theta),s=Math.sin(theta);
  const at=([x,h,z]:Vertex):Vertex=>{
    const v=(z-cz)*(edit.scaleY??1), u=(x-cx)*(edit.scaleX??1)+v*skew;
    return [cx+u*c-v*s+(edit.translateX??0),h,cz+v*c+u*s+(edit.translateY??0)];
  };
  const project=([x,z]:number[])=>{
    const [u,,v]=at([x*sx,0,z*sz]);return [u,v];
  };
  return {id:row.id,m,points,at,edit,project,base:elevation+m.preview_base_mm};
}

export function cadBody(row:Body, elevation:number, scale:number[], finishes?:Map<string,number>, assembly?:any,
    placement=placeBody(row,elevation,scale),cuts?:unknown) {
  const {m,points,at,edit,project,base}=placement,[sx,sz]=scale;
  const coords:number[]=[];
  let mesh;
  if(m.mesh_mm){
    mesh={vertices:m.mesh_mm.vertices.map(([x,y,z])=>at([x*sx,y,z*sz])),faces:m.mesh_mm.faces};
    for(const face of mesh.faces)for(const tri of M.triangles(mesh,face)){
      for(const i of tri)coords.push(...mesh.vertices[i]);
    }
  }else{
    const rings:Vertex[][]=levels(points,m).map(r=>r.map(at));
    const bottom=rings[0],top=rings.at(-1),stride=bottom.length/points.length;
    const path=points.map(([x,z])=>new T.Vector2(x,-z));
    for(const [a,b,d] of T.ShapeUtils.triangulateShape(path,[])){
      coords.push(...bottom[d*stride],...bottom[b*stride],...bottom[a*stride],
        ...top[a*stride],...top[b*stride],...top[d*stride]);
    }
    for(let k=1;k<rings.length;k++){
      const a=rings[k-1],b=rings[k];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        coords.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
      }
    }
  }
  if(!coords.length || !coords.every(Number.isFinite) || !Number.isFinite(elevation))throw Error("CAD geometry");
  const planner=(globalThis as any).VPPlan;
  const free=m.mesh_mm&&(m.mass||m.glass_faces?.length)&&(globalThis as any).VPMass;
  const planned=!!(planner&&m.automatic&&planner.matches(m.automatic,m.free_points_mm));
  const floorBuildUps=buildingFinishes(m.storeys,finishes);
  const [ox,oz]=m.free_points_mm?.[0]??[0,0];
  const mapRoof=([x,z,h]:number[])=>at([x*sx,h+m.roof_config.bearing_mm,z*sz]);
  const buffer:T.BufferGeometry=free?free.geometry(T,M,m,
    ([x,y,z]:Vertex)=>at([x*sx,y,z*sz]).map(n=>n/1000),[],{},cuts):assembly?planner.roofGeometry(T,assembly,mapRoof):planned?planner.geometry(T,m.automatic,{...m.storeys,floorBuildUps},
    ([x,z]:number[],h:number)=>at([(ox+x)*sx,h,(oz+z)*sz]).map(n=>n/1000)):new T.BufferGeometry();
  if(!planned&&!assembly&&!free){
    buffer.setAttribute("position",new T.Float32BufferAttribute(coords.map(n=>n/1000),3));
    buffer.computeVertexNormals();
  }
  const opacity=m.opacity_pct!=null ? m.opacity_pct/100 : m.material_ref==="glass" ? .48 : 1;
  const material=new T.MeshStandardMaterial({color:planned||assembly?0xffffff:m.preview_color,vertexColors:planned||!!assembly,
    roughness:(m.roughness_pct??75)/100,metalness:(m.metal_pct??0)/100,
    transparent:opacity<1,opacity,side:T.DoubleSide});
  const solid=new T.Mesh(buffer,free?free.materials(T):planned&&planner.materials?planner.materials(T,buffer,material):material);
  if(free)material.dispose();
  solid.name="cad:"+row.id;
  solid.userData={cadReference:row.id,label:m.label,storey:row.storey,params:{height:m.height_mm,mesh:!!m.mesh_mm,
    role:m.role,arrayMember:m.array_member,wallHatch:m.wallHatch||(m.material_ref==="concrete"?"concrete":"masonry"),
    planGeometry:planned?{origin:m.free_points_mm[0],world:project,
      finishes:floorBuildUps}:undefined,
    roofGeometry:m.roof_link?.length?mesh:undefined,roofDetails:assembly?{assembly,mapRoof}:undefined,
    support:m.roof_link?.length===1?m.roof_link[0].id:null,
    supports:m.roof_link?.map((link:{id:string})=>link.id),transform:edit,scale,
    storeys:m.storeys,automatic:m.automatic,ring:m.free_points_mm,path:m.path_mm,depth:m.path_width_mm,linked:!!(m.roof_link?.length||m.route_ref),roof:!!m.roof_config,config:m.roof_config,pv:!!m.solar,base:m.preview_base_mm,color:m.preview_color}};
  solid.position.y=1+base/1000; // same +1 ground cell as CAD walls
  solid.scale.set(1/sx,1,1/sz);
  solid.receiveShadow=true;
  solid.castShadow=opacity>.5;
  if(mesh && m.solar && m.role==="roof"){
    const pv=m.solar,calc=calculation(assembly?planner.roofSkin(assembly,mapRoof):mesh);
    const selectedFaces=solarFaces(calc).filter((_,i)=>!Array.isArray(pv.faceIndices)||pv.faceIndices.includes(i)).map(f=>f.id);
    const layout=buildSolarLayout(calc,{...pv,selectedFaces,metricScale:{x:1,y:1,z:1}});
    const modules=createSolarMesh(layout,pv.module);
    if(modules)solid.add(modules);
  }
  return solid;
}

export function disposeCad(group:T.Group) {
  group.removeFromParent();
  group.traverse(object=>{
    if(object instanceof T.InstancedMesh)object.dispose();
    if(object instanceof T.Mesh || object instanceof T.LineSegments){
      object.geometry.dispose();
      for(const material of [object.material].flat())material.dispose();
    }
  });
  group.clear();
}

export async function buildCadScene(data:Snapshot,signal:AbortSignal){
  if(!Array.isArray(data.bodies)||data.bodies.length>5000||!Array.isArray(data.storeys))throw Error("CAD scene");
  const elevations=new Map(data.storeys.map(s=>[s.id,s.elevationMm]));
  const scale=data.planScale??[1,-1]; // earlier north-up project drafts
  if(scale.length!==2||!scale.every(n=>Number.isFinite(n)&&Math.abs(n)>1e-6))throw Error("CAD scale");
  const group=new T.Group();
  group.name="cad-project";
  group.userData.revision=data.revision;
  group.userData.districtStudy=data.districtStudy;
  const draft=(globalThis as any).VPDraft;
  group.userData.linework=data.linework||[];
  group.userData.storeys=data.storeys;
  const levels=new Map(data.storeys.map(s=>[s.id,draft?.finish(s)??s.floorBuildUpMm]));
  group.userData.groundRise=data.storeys.find(s=>s.elevationMm===0)?.heightMm;
  const planner=(globalThis as any).VPPlan;
  const details=new Map<string,any>();
  if(planner?.roofLayers){
    const hosts=new Map(data.bodies.map(item=>[item.id,item.body as any]));
    const targets=data.bodies.filter(item=>(item.body as any)?.roof_config);
    let next=0;
    async function prepare(){
      while(next<targets.length){
        signal.throwIfAborted();
        const item=targets[next++],roof=item.body as any;
        const support=hosts.get(roof.roof_link?.[0]?.id);
        const detail=await planner.roofLayers(roof.roof_config,support,"/editor/api/cad/automation/roof/calculate",signal);
        if(detail)details.set(item.id,detail);
      }
    }
    await Promise.all(Array.from({length:Math.min(3,targets.length)},prepare));
  }
  let start=performance.now();
  async function pause(){
    await new Promise(resolve=>setTimeout(resolve,0));
    start=performance.now();
  }
  const elevation=(item:Body)=>elevations.get(item.storey)??0;
  try{
    // Resolve overlaps in metric plan space before any body is meshed.
    // Reuse the same validated placements for rendering and collisions.
    const masses=new Map<Body,ReturnType<typeof placeBody>>();
    for(const item of data.bodies){
      const body=item.body as any;
      if(!body?.mesh_mm||!body.mass)continue;
      if(performance.now()-start>6)await pause();
      signal.throwIfAborted();
      masses.set(item,placeBody(item,elevation(item),scale));
    }
    const assembly=masses.size?(globalThis as any).VPMass?.assembly?.(M,[...masses.values()]):null;
    for(const item of data.bodies){
      if(performance.now()-start>6)await pause();
      signal.throwIfAborted();
      const placement=masses.get(item);
      group.add(cadBody(item,elevation(item),scale,levels,details.get(item.id),placement,
        placement?assembly?.cuts(item.id):undefined));
    }
    const facades=(globalThis as any).VPFacadeProject;
    const moved=(transform:object|undefined|null)=>transform&&Object.entries(transform)
      .some(([k,v])=>v!==(k==="scaleX"||k==="scaleY"?1:0));
    const gables=new Map<string,unknown[]>();
    for(const {id,body,transform} of data.bodies){
      const links=(body as any)?.roof_link;
      if(links?.length!==1||moved(transform)||!details.has(id))continue;
      const blocks=details.get(id).blocks.filter((b:{role:string})=>b.role==="gable");
      if(blocks.length)gables.set(links[0].id,blocks);
    }
    const hosts=data.bodies.map(({id,body,transform})=>{
      const m=body as any;
      if(!m?.automatic)return {id,feature:m?.feature,transformed:!!transform};
      if(moved(transform))return {};
      const floorBuildUps=buildingFinishes(m.storeys,levels);
      return {id,gables:gables.get(id),body:{...m,storeys:{...m.storeys,floorBuildUps}}};
    });
    group.userData.facadeHosts=hosts;
    if(facades&&group.userData.linework.some((row:any)=>row.study?.rules?.facadeDesign)){
      await facades.addToEditor(T,group,group.userData.linework,hosts,([x,z,y]:number[],id:string)=>
        [x!/1000,1+((elevations.get(id)??0)+y!)/1000,z!/1000],signal);
      signal.throwIfAborted();
    }
    draft?.renderThree(T,group,group.userData.linework,([x,z,y]:number[],id:string)=>
      [x!/1000,1.008+((elevations.get(id)??0)+y!)/1000,z!/1000]);
    return group;
  }catch(error){disposeCad(group);throw error}
}

// Swap rendering and physical surfaces together. Commands target the same
// versioned design snapshot as CAD, never a second set of voxel placements.
export function connectCadScene(scene:T.Scene, projectId:string, worldId:string, grant:string, signal:AbortSignal,
    ui?:{root:HTMLElement;runtime:SceneRuntimeHandle}) {
  const path="/editor/api/cad/projects/"+encodeURIComponent(projectId)+"/worlds/"+encodeURIComponent(worldId)+"/scene";
  let active:T.Group|null=null, timer:ReturnType<typeof setTimeout>, etag="";
  let current:AbortController|null=null, visible=false;
  const ticket=new URLSearchParams(globalThis.location?.hash.slice(1)).get("cad_publication");
  const notice=ui?document.createElement("button"):null;
  if(notice&&ui){
    notice.type="button";notice.hidden=true;notice.dataset.editorUiInteractive="true";
    notice.style.cssText="position:absolute;right:16px;bottom:56px;z-index:25;border:1px solid #d59c37;border-radius:8px;padding:8px 12px;color:#684300;background:#fff5da;pointer-events:auto;font:600 12px system-ui";
    notice.setAttribute("aria-live","polite");
    notice.onclick=async()=>{
      if(!active||notice.disabled)return;
      notice.disabled=true;
      try{await save({revision:active.userData.revision,retryDelivery:true})}
      catch{notice.textContent="Ablage offen · Projekt über die App neu öffnen"}
      finally{notice.disabled=false}
    };
    ui.root.append(notice);
    signal.addEventListener("abort",()=>notice.remove(),{once:true});
  }
  const drafting=grant.startsWith("rw.")&&ui?(globalThis as any).VPDraft?.editor(T,ui,()=>active,save,signal):null;
  const tools=grant.startsWith("rw.")&&ui?cadWorldEdit(ui.root,ui.runtime,scene,()=>active,save,signal):null;
  const planner=(globalThis as any).VPPlan;
  if(planner&&tools){
    const create=async(createPlan:any)=>{
      if(!active||!visible)throw Error("Gemeinsames Projektmodell wird geladen.");
      const revision=active.userData.revision;
      const {ring,base,count,rise,roofType,overhang,pitch}=createPlan;
      const request={contract_version:"cad-roof-calculation-request/0.1",roof_type:roofType,
        footprint:{outer_ring_mm:ring},parameters:{pitch_deg:pitch,eaves_height_mm:base+count*(rise+(createPlan.automatic?.options?.slab??200)),
          ridge_direction:"auto",roof_skin_thickness_mm:200,overhang_mm:{default_mm:overhang}}};
      const response=await fetch("/editor/api/cad/automation/roof/calculate",{method:"POST",signal,
        headers:{"Content-Type":"application/json"},body:JSON.stringify(request)});
      const result=await response.json();
      if(!result.ok)throw Error(result.message||"Bitte eine andere Dachform wählen.");
      await save({revision,createPlan:{...createPlan,roof:sharedRoof(result,request)}});
    };
    planner.saveBuilding=create;
    signal.addEventListener("abort",()=>{if(planner.saveBuilding===create){delete planner.saveBuilding;delete planner.groundRise;delete planner.storeys}},{once:true});
  }
  async function save(command:Record<string,unknown>){
    const res=await fetch(path,{method:"POST",signal,headers:{"X-CAD-Access":grant,
      ...(ticket?{"X-Vectoplan-Filecloud-Access":ticket}:{}),
      "Content-Type":"application/json"},body:JSON.stringify(command)});
    if(!res.ok&&res.status!==409)throw Error(res.status===422?
      "Maße oder gemeinsame Dachauflage prüfen.":"Speichern fehlgeschlagen. Projektzugriff prüfen.");
    if(signal.aborted)return;
    clearTimeout(timer);
    current?.abort();current=null;
    if(res.ok)window.parent.postMessage({type:"vectoplan:cad-model-changed"},"*");
    if(command.retryDelivery)etag="";
    await refresh();
    if(res.status===409)throw Error("Das Modell wurde geändert. Bitte den Körper erneut auswählen.");
  }
  async function refresh(){
    if(!visible||signal.aborted||current)return;
    const controller=new AbortController();
    current=controller;
    try{
      const response=await fetch(path,{signal:controller.signal,cache:"no-store",
        headers:{"X-CAD-Access":grant,...(etag?{"If-None-Match":etag}:{})}});
      if(controller.signal.aborted||response.status===304)return;
      if(response.status===401||response.status===403||response.status===404){
        if(notice)notice.hidden=true;
        if(active)disposeCad(active);
        active=null;etag="";delete scene.userData.cadCollision;
      }
      if(!response.ok)throw Error("CAD "+response.status);
      const data:Snapshot=await response.json();
      controller.signal.throwIfAborted();
      if(notice){
        notice.hidden=!data.filecloudPending;
        notice.disabled=!grant.startsWith("rw.");
        notice.textContent="Core v"+data.revision+" gespeichert · Ablage offen"+
          (notice.disabled?"":ticket?" · Erneut versuchen":" · Projekt über die App neu öffnen");
      }
      if(active && active.userData.revision>=data.revision){
        if(active.userData.revision===data.revision)etag=response.headers.get("ETag")??"";
        return;
      }
      const next=await buildCadScene(data,controller.signal);
      if(controller.signal.aborted){disposeCad(next);return}
      if(active)disposeCad(active);
      scene.add(next);
      active=next;
      highlightModel();
      drafting?.sync();
      if(planner){planner.groundRise=next.userData.groundRise;planner.storeys=data.storeys}
      scene.userData.cadCollision=cadCollisions(next);
      etag=response.headers.get("ETag")??"";
    }catch(error){
      if(!controller.signal.aborted)console.warn("CAD-Modell konnte nicht aktualisiert werden.",error);
    }finally{
      if(current===controller){
        current=null;
        if(visible&&!signal.aborted)timer=setTimeout(refresh,8000);
      }
    }
  }
  function show(value:boolean){
    if(visible===value||signal.aborted)return;
    visible=value;
    tools?.(visible);
    drafting?.show(visible);
    clearTimeout(timer);
    if(value)void refresh();
    else {current?.abort();current=null;if(notice){notice.hidden=true;etag=""}}
  }
  type Selection={sourceId:string;local?:string;level?:number};
  let targets:Selection[]=[];
  function highlightModel(){
    if(!active)return;
    for(const child of active.children){
      if(!(child instanceof T.Mesh)||!child.userData.cadReference)continue;
      const matches=targets.filter(t=>t.sourceId===child.userData.cadReference);
      const colors=child.geometry.getAttribute("color");
      if(colors&&child.userData.originalColors){
        colors.array.set(child.userData.originalColors);
        delete child.userData.originalColors;
        colors.needsUpdate=true;
      }
      (child.material[0]??child.material).emissive?.setHex(0);
      if(!matches.length)continue;
      if(!colors||matches.some(t=>!t.local)){
        (child.material[0]??child.material).emissive?.setHex(0x9b5100);
        continue;
      }
      child.userData.originalColors=colors.array.slice();
      for(const row of child.geometry.userData.ranges??[]){
        for(const part of row.parts){
          if(!matches.some(t=>t.level===row.level&&t.local===part.key))continue;
          for(let i=part.start;i<part.end;i++)colors.setXYZ(i,1,.28,.015);
        }
      }
      colors.needsUpdate=true;
    }
  }
  if(typeof window!=="undefined")window.addEventListener("message",e=>{
    if(e.source!==window.parent||e.data?.type!=="vectoplan:locate"||!Array.isArray(e.data.refs))return;
    targets=e.data.refs.filter((r:Selection)=>typeof r?.sourceId==="string");
    highlightModel();
  },{signal});
  if(typeof window!=="undefined")window.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&targets.length){targets=[];highlightModel()}
  },{signal});
  if(typeof window!=="undefined"&&window.parent!==window)window.parent.postMessage({type:"vectoplan:locate-ready"},"*");
  if(ui)window.addEventListener("message",e=>{
    if(e.source!==window.parent||e.data?.type!=="vectoplan:cad-model-changed"||!visible)return;
    clearTimeout(timer);
    void refresh();
  },{signal});
  signal.addEventListener("abort",()=>{
    delete scene.userData.cadCollision;
    clearTimeout(timer);
    current?.abort();
    if(active)disposeCad(active);
    active=null;
  },{once:true});
  return show;
}
