// Parameter graph shared by the standalone CAD workspace and the project editor.
// Authoring coordinates and member endpoints are always in mm. Never execute a
// stored expression or infer the original construction from a tessellation.
(function(root) {
"use strict";
const version=1;
const kinds=["office","hall","culture","school","university","conservatory","tower","stadium"];
const operations=["axis","column","beam","frame","truss","panel","brace","void","court","terrain","loft","lattice"];
const validKey=s=>typeof s==="string"&&/^[a-zA-Z0-9_-]{1,60}$/.test(s);
const requireValid=(ok,msg)=>{if(!ok)throw Error(msg||"Unbekannter oder beschädigter Bauteilstand.")};
const clone=v=>JSON.parse(JSON.stringify(v));
const recipes=()=>root.VPRecipes||require("./design_recipes.js");
// Sweep a sequence of sections along a local axis. Keep the four stations
// editable; outer and inner rings share station planes, including the end rims.
function solid(mesh,label,role,material="concrete"){
  const bounds=[0,1,2].map(i=>{
    const v=mesh.vertices.map(p=>p[i]);return [Math.min(...v),Math.max(...v)];
  });
  const [[x,X],[y,Y],[z,Z]]=bounds;
  requireValid(bounds.flat().every(Number.isFinite)&&Y<=120000&&y>=-20000&&y<=100000&&Y>y,"Höhenbereich prüfen.");
  return {design:"box",role,label,preview_base_mm:y,height_mm:Y-y,
    center_mm:[(x+X)/2,(z+Z)/2],width_mm:Math.min(1e5,Math.max(10,X-x)),depth_mm:Math.min(1e5,Math.max(10,Z-z)),
    mesh_mm:{vertices:mesh.vertices.map(([a,h,b])=>[a,h-y,b]),faces:mesh.faces},
    preview_color:({timber:"#c98e5d",steel:"#4d7289",concrete:"#a3bbce"})[material],
    material_ref:material==="timber"?"engineered_wood":material,
    sides:4,radius_mm:0,slope_mm:0,turn_deg:0,shear_x_mm:0,shear_z_mm:0,twist_deg:0,top_pct:100};
}
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const length=v=>Math.hypot(...v);
const scale=(v,s)=>v.map(x=>x*s);
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const unit=v=>scale(v,1/length(v));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function loft({a,b,base=0,height,depth,width=0,params={}}){
  const stations=params.stations||[[0,1,1,0,0],[.35,1.3,1,.12,0],[.7,1,.85,.16,0],[1,.55,.5,.1,0]];
  const n=32,hollow=width>0,layers=hollow?2:1,vertices=[],faces=[];
  const vec=delta(b,a),[u,v]=unit(vec);
  requireValid(length(vec)>=100&&length(vec)<=1e5&&stations.length>=2&&stations.length<=32&&
    stations[0][0]===0&&stations.at(-1)[0]===1&&width>=0,"Achse oder Profilstationen prüfen.");
  for(const [i,[t,sz,sy,offset,angle]] of stations.entries()){
    const D=depth*sz,H=height*sy,theta=angle*Math.PI/180;
    requireValid((!i||t>stations[i-1][0])&&Math.min(D,H)>2*width+10&&Math.max(D,H)<1e5&&
      (!i||Math.abs(angle-stations[i-1][4])<90),"Station "+(i+1)+" · Maße, Drehung oder Wandstärke prüfen.");
    const [x,z]=mix(a,b,t);
    for(let layer=0;layer<layers;layer++)for(let j=0;j<n;j++){
      const q=2*Math.PI*j/n,cz=Math.cos(q);
      const side=cz*(D/2-width*layer),up=Math.sin(q)*(H/2-width*layer)*(params.wing?1-.62*cz:1);
      const w=side*Math.cos(theta)-up*Math.sin(theta);
      vertices.push([x-v*w,base+height*(.5+offset)+side*Math.sin(theta)+up*Math.cos(theta),z+u*w]);
    }
  }
  const at=(i,k,j)=>n*(layers*i+k)+j%n,last=stations.length-1;
  for(let i=0;i<last;i++)for(let k=0;k<layers;k++)for(let j=0;j<n;j++){
    const f=[at(i,k,j),at(i+1,k,j),at(i+1,k,j+1),at(i,k,j+1)];
    faces.push(k?f.reverse():f);
  }
  for(const i of [0,last]){
    if(hollow)for(let j=0;j<n;j++){
      const f=[at(i,0,j),at(i,0,j+1),at(i,1,j+1),at(i,1,j)];
      faces.push(i?f.reverse():f);
    }else{
      const f=Array.from({length:n},(_,j)=>at(i,0,j));faces.push(i?f.reverse():f);
    }
  }
  return {parts:[{key:"loft",zone:"shape",body:solid({vertices,faces},"Profilverlauf","body")}],
    zones:[],metrics:{stations:stations.length},warnings:[]};
}
// Bilinear sampling uses the actual selected 3D faces, including their tilt
// and twist. Adjoining faces share members at coincident endpoints.
function lattice({surface,system,width,depth,params={}}){
  const n=params.divisions??4;
  requireValid(Number.isInteger(n)&&n>=1&&n<=24&&["steel","timber","concrete"].includes(system)&&
    width>=10&&width<=4000&&depth>=10&&depth<=4000&&Array.isArray(surface)&&surface.length>0&&surface.length<=96,
    "Eine bis 96 Flächen und gültige Querschnitte wählen.");
  const parts=[],seen=new Set();
  function bar(key,p,q){
    const quant=v=>v.map(x=>Math.round(x*100)/100);
    const a=quant(p),b=quant(q),id=[a.join(),b.join()].sort().join("/");
    if(seen.has(id))return;
    seen.add(id);
    const d=delta(b,a);
    requireValid(length(d)>1&&parts.length<5000,"Rasterabstand oder Anzahl der Felder prüfen.");
    const e=unit(d),side=unit(cross(Math.abs(e[1])>.99?[1,0,0]:[0,1,0],e)),up=cross(e,side);
    const vertices=[a,b].flatMap(o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      o.map((x,i)=>x+.5*(u*width*side[i]+v*depth*up[i]))));
    const faces=[[3,2,1,0],[4,5,6,7],...[0,1,2,3].map(i=>[i,(i+1)%4,(i+1)%4+4,i+4])];
    parts.push({key,zone:"surface",body:solid({vertices,faces},"Flächenraster","beam",system),
      member:{a,b,width,depth,system}});
  }
  surface.forEach((face,k)=>{
    requireValid([3,4].includes(face.length)&&face.every(p=>p.length===3&&p.every(Number.isFinite)),"Dreiecke oder Vierecke auswählen.");
    const [a,b,c,d]=face;
    const point=(i,j)=>d?mix(mix(a,b,i/n),mix(d,c,i/n),j/n):a.map((x,t)=>x+((b[t]-x)*i+(c[t]-x)*j)/n);
    for(let i=0;i<=n;i++)for(let j=0;j<=(d?n:n-i);j++){
      const o=point(i,j),key="f"+k+"-"+i+"-"+j;
      if(d?i<n:i+j<n)bar(key+"-u",o,point(i+1,j));
      if(d?j<n:i+j<n)bar(key+"-v",o,point(i,j+1));
      if(d?params.diagonal&&i<n&&j<n:i+j<n)bar(key+"-d",point(i+1,j),point(i,j+1));
    }
  });
  return {parts,zones:[],metrics:{members:parts.length},warnings:["Auflager, Knoten und Aussteifung prüfen."]};
}
function generate(recipe){
  requireValid(recipe&&(!recipe.version||recipe.version===version)&&
    (recipe.op?operations.includes(recipe.op):kinds.includes(recipe.kind)),"Diese Musterversion wird nicht unterstützt.");
  if(recipe.op==="loft")return loft(recipe);
  if(recipe.op==="lattice")return lattice(recipe);
  return recipe.op?recipes().tool(recipe):recipe.stage==="form"?recipes().forms(recipe):recipes().build(recipe);
}
function ref(f){
  requireValid(f?.version===version&&validKey(f.key)&&/^(site_q[a-z0-9]{11,32}_\d{1,3}|manual_[a-z0-9]{1,36})$/.test(f.scope));
  const name="design_"+f.scope.replace(/^site_/,"")+"_k_"+f.key.replace(/_/g,"_u").replace(/-/g,"_d");
  requireValid(name.length<=180);return name;
}
function bind(parts,recipe,scope,revision=1){
  if(recipe.kind==="stadium"&&recipe.count===1&&recipe.version!==1)
    recipe={...recipe,count:recipes().defaults.stadium[0]};
  const used=new Set();
  requireValid(Array.isArray(parts)&&parts.length>0&&parts.length<=5000&&
    Number.isSafeInteger(revision)&&revision>=1&&(!recipe.version||recipe.version===version));
  return parts.map(({key,zone,body,member,dependencies},i)=>{
    const feature={version,scope,key,zone,revision};
    const id=ref(feature);
    requireValid(validKey(zone)&&!used.has(id),"Doppelte Bauteilkennung oder ungültige Zone.");
    used.add(id);
    if(!i)feature.recipe=clone({...recipe,version});
    if(member)feature.member=clone(member);
    if(dependencies?.length)feature.dependencies=dependencies.slice();
    return {...body,feature};
  });
}
function relative(feature,project,scope=feature.scope){
  const f=clone(feature);
  f.scope=scope;
  if(f.recipe){
    if(f.recipe.planOrigin)f.recipe.planOrigin=project(f.recipe.planOrigin);
    for(const k of ["path","ring"])if(f.recipe[k])f.recipe[k]=f.recipe[k].map(project);
    for(const k of ["a","b"])if(f.recipe[k])f.recipe[k]=project(f.recipe[k]);
    for(const volume of f.recipe.volumes||[])volume.mesh.vertices=volume.mesh.vertices.map(([x,y,z])=>{
      const [u,v]=project([x,z]);return [u,y,v];
    });
    if(f.recipe.surface)f.recipe.surface=f.recipe.surface.map(face=>face.map(([x,y,z])=>{
      const [u,v]=project([x,z]);return [u,y,v];
    }));
  }
  if(f.member)for(const k of ["a","b"]){
    const [x,y,z]=f.member[k],[u,v]=project([x,z]);f.member[k]=[u,y,v];
  }
  return f;
}
// Recipe coordinates share a single vertical datum. CAD bodies and structural
// axes use the local construction floor. Never bake this offset into vertices.
function atStorey(body,storey_id,offsetMm){
  const feature={...body.feature},from=feature.offsetMm||0;
  const delta=from-offsetMm;
  if(offsetMm){
    feature.baseStorey=feature.baseStorey||body.storey_id;
    feature.offsetMm=offsetMm;
  }else{
    delete feature.baseStorey;delete feature.offsetMm;
  }
  const shift=y=>Math.round((y+delta)*1e6)/1e6;
  if(feature.member&&delta){
    const move=([x,y,z])=>[x,shift(y),z];
    const {a,b}=feature.member;
    feature.member={...feature.member,a:move(a),b:move(b)};
  }
  return {...body,storey_id,feature,preview_base_mm:delta?shift(body.preview_base_mm):body.preview_base_mm};
}
function recipeDatum(body){
  return body.feature?.baseStorey?atStorey(body,body.feature.baseStorey,0):body;
}
const appearance=["label","material_ref","preview_color","wallHatch","texture","opacity_pct","tile_mm","roughness_pct","metal_pct","glass_faces"];
function shape(b){
  return [b.design,b.role,b.center_mm,b.width_mm,b.depth_mm,b.height_mm,b.preview_base_mm,
    b.mesh_mm?.vertices,b.mesh_mm?.faces,b.free_points_mm,b.path_mm,b.path_width_mm,b.slope_mm,b.turn_deg];
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// A changed form may be promoted only after the regenerated profiles
// reproduce every vertex. Authored openings and mass settings remain local.
function fit(bodies){
  const anchor=bodies.find(b=>b.feature.recipe)?.feature;
  if(anchor?.recipe?.stage!=="form"||anchor.recipe.volumes||anchor.recipe.op||bodies.some(b=>b.mass||b.automatic||b.glass_faces?.length||b.role!=="body"))return null;
  const recipe=recipes().fitForms(anchor.recipe,bodies);
  if(!recipe)return null;
  const normalized=bind(generate(recipe).parts,recipe,anchor.scope,anchor.revision);
  const indexed=new Map(bodies.map(b=>[b.feature.key,b]));
  for(const b of normalized){
    const original=indexed.get(b.feature.key);
    for(const k of appearance)if(k in original)b[k]=original[k];
    if(original.feature.fixed)b.feature.fixed=true;
  }
  return {recipe,bodies:normalized};
}
function changed(local,base){
  return local.feature.modified||local.feature.fixed||!equal(shape(local),shape(base))||
    appearance.some(k=>!equal(local[k],base[k]));
}
function initial(bodies){
  const f=bodies.find(b=>b.feature.recipe)?.feature;
  requireValid(f,"Das ursprüngliche Muster fehlt. Einzelteile können weiter bearbeitet werden.");
  return bind(generate(f.recipe).parts,f.recipe,f.scope,f.revision);
}
// Three-way merge. Never overwrite local geometry or resurrect deleted parts.
// If a constraint is incompatible the caller must reject the entire transaction.
function reconcile(current,next,external=new Set()){
  const byKey=items=>new Map(items.map(b=>[ref(b.feature),b]));
  const old=byKey(initial(current)),live=byKey(current),fresh=byKey(next);
  requireValid(live.size===current.length&&fresh.size===next.length);
  const defs=[],keep=new Set(),conflicts=[],removed=[],added=[],updated=[];
  const recipe=next.find(b=>b.feature.recipe)?.feature.recipe;
  const revision=Math.max(...current.map(b=>b.feature.revision))+1;
  for(const [id,b] of live)if(!fresh.has(id)){
    if(!old.has(id)||external.has(id)||changed(b,old.get(id)))conflicts.push(b.feature.key+" · würde entfallen");
    else removed.push(id);
  }
  for(const [id,n] of fresh){
    const b=live.get(id),base=old.get(id),key=n.feature.key;
    if(base&&!b){
      if(!equal(shape(n),shape(base)))conflicts.push(key+" · bereits gelöscht");
      continue;
    }
    const def={...n,feature:{...n.feature,revision}};
    delete def.feature.recipe;
    if(!b)added.push(id);
    else if(!base)conflicts.push(key+" · unbekannte Herkunft");
    else{
      const moving=!equal(shape(n),shape(base));
      const manual=external.has(id)||b.feature.modified||!equal(shape(b),shape(base));
      const fixed=b.feature.fixed;
      if(fixed)def.feature.fixed=true;
      if((manual||fixed)&&moving)conflicts.push(key+(fixed?" · fixiert":" · Geometrie geändert"));
      if(manual){
        keep.add(id);def.feature.modified=true;delete def.feature.member;
      }
      for(const k of appearance){
        const local=!equal(b[k],base[k]),remote=!equal(n[k],base[k]);
        if(remote&&(fixed||local&&!equal(n[k],b[k])))conflicts.push(key+" · "+k);
        if(local)def[k]=b[k];
      }
      if(moving||appearance.some(k=>!equal(def[k],b[k])))updated.push(id);
    }
    defs.push(def);
  }
  if(!defs.length)conflicts.push("Kein Bauteil verbleibt");
  else defs[0].feature.recipe=recipe;
  return {defs,keep,conflicts:[...new Set(conflicts)],removed,added,updated};
}
function graph(bodies){
  const nodes=[],members=[],ids=new Map(),unresolved=[];
  // Compare against the persisted instance, never the uncommitted parameter
  // preview. A removed shell or support must not reappear in a reference mesh.
  const live=bodies.filter(b=>b.feature).map(recipeDatum);
  const anchor=live.find(b=>b.feature.recipe)?.feature;
  const scope=anchor?.scope||live[0]?.feature.scope;
  const present=new Set(live.map(b=>b.feature.key));
  requireValid(present.size===live.length&&live.every(b=>b.feature.scope===scope)&&
    live.filter(b=>b.feature.recipe).length<=1,"Für das Stabmodell genau eine Mustergruppe auswählen.");
  const expected=new Map((anchor?initial(live):[]).map(b=>[b.feature.key,b]));
  const axis=m=>m&&[m.a,m.b,m.width,m.depth,m.system];
  for(const [key,b] of expected)if(!present.has(key))
    unresolved.push({id:ref(b.feature),key,role:b.role,reason:"deleted"});
  function node(p){
    const key=p.join(",");
    if(!ids.has(key)){ids.set(key,nodes.length);nodes.push(p)}
    return ids.get(key);
  }
  for(const body of live){
    const {feature:f,role,material_ref}=body,original=expected.get(f.key);
    const issue=reason=>unresolved.push({id:ref(f),key:f.key,role,reason});
    if(!original){issue("unverified");continue}
    if(f.modified||!equal(shape(body),shape(original))||!equal(axis(f.member),axis(original.feature.member))||
        !equal(f.dependencies,original.feature.dependencies)||f.zone!==original.feature.zone||
        f.member&&material_ref!==original.material_ref){
      issue("modified");continue;
    }
    if(!f.member){
      if(role!=="area")issue("surface");
      continue;
    }
    const {a,b,width,depth,system}=f.member;
    members.push({id:ref(f),key:f.key,zone:f.zone,revision:f.revision,start:node(a),end:node(b),width,depth,system,material_ref,
      length:Math.hypot(...a.map((x,i)=>x-b[i])),dependencies:f.dependencies||[]});
  }
  const stale=!anchor||unresolved.some(item=>item.reason!=="surface");
  const coverage={state:stale?"stale":members.length?"partial":"open",expected:expected.size,
    present:live.length,omitted:unresolved.filter(item=>item.reason!=="surface").length};
  const result={schema:"vp-skeleton/1",unit:"mm",up:"Y",scope,revision:anchor?.revision,coverage,nodes,members,unresolved,
    analysis:"open",missing:["supports","connections","loads","stability","sections","fire","acoustics"]};
  if(!stale&&anchor.recipe.kind==="university"&&anchor.recipe.stage==="technical")
    result.referenceMesh=recipes().studyMesh(anchor.recipe);
  return result;
}
const api={version,kinds,operations,bind,generate,ref,initial,relative,atStorey,recipeDatum,reconcile,graph,changed,fit};
if(typeof module==="object"&&module.exports)module.exports=api;
root.VPFeatures=api;
})(globalThis);
