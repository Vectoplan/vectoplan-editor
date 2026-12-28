// 05.11 · The grid contains survey points, not render triangles. X follows the
// building axis, Y points up and Z runs across it. All input lengths are mm.
(function(root){
"use strict";
const ids=["point","cable","fabric","foil","screen"];
const products={
  point:{code:"H11",name:"Pilkington Planar",title:"Punktglas",color:"#87bfce",
    url:"https://www.pilkington.com/en/my/commercial-applications/glass-applications/glass-structure",
    note:"Punktgehaltene Scheiben. Vier symbolische Halter je Viereck, drei je Dreieck. Bohrungen, Überkopfverglasung und Anschlüsse gesondert prüfen."},
  cable:{code:"H12",name:"seele · East End Gateway",title:"Seilnetz",color:"#609ab8",
    url:"https://seele.com/project/cable-facade-penn-station",
    note:"Projektreferenz für Seilglas. Randreaktionen, Vorspannung und Verformung sind offen. Die dargestellten Seile folgen den Rasterkanten."},
  fabric:{code:"H15",name:"Birdair · PTFE",title:"Textile Membran",color:"#d5dfe6",
    url:"https://www.birdair.com/technology/tensile-architecture/tensile-durability/",
    note:"PTFE-beschichtetes Glasfasergewebe. Die sichtbare Fläche ist ein Entwurf. Formfindung, Vorspannung und Zuschnitt bleiben Fachplanung."},
  foil:{code:"H16",name:"Vector Foiltec · Texlon",title:"ETFE-Kissen",color:"#71a6c3",
    url:"https://www.vector-foiltec.com/wp-content/uploads/2024/01/HPD_Texlon-System_2023-11.pdf#page=1",
    note:"Zwei Folienlagen und eine Luftkammer je Kissen als Modellannahme. Drei Druckbilder. Luftversorgung, Randklemmen und Betriebsdruck prüfen."},
  screen:{code:"Z10",name:"Serge Ferrari · Frontside 381",title:"Freier Schirm",color:"#b87a50",
    url:"https://www.sergeferrari.com/en/projects/building-of-music/",
    note:"Tenseo Frontside 381 als Materialreferenz für eine eigenständige Außenhaut. Das Glasdach darunter bleibt erhalten. Abstand und Befestigung prüfen."}
};
const {abs,max,hypot}=Math;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const normal=(a,b,c)=>cross(sub(b,a),sub(c,a));
const dist=(a,b)=>hypot(...sub(a,b));
const round=x=>Math.round(x*1000)/1000;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const address=(i,j)=>"R"+(j+1)+"-F"+(i+1);
const corners=p=>[p[0],p[2],p[8],p[6]];
const check=(ok,message="Sonderfläche oder Feldzuordnung prüfen.")=>{if(!ok)throw Error(message)};
function unit(v){
  const n=hypot(...v);check(n>1e-7,"Zusammengefallene Kante oder Fläche.");return mul(v,1/n);
}
function linear([a,b,c,d],u,v){return mix(mix(a,b,u),mix(d,c,u),v)}
function triangle([a,b,c,d],u,v){
  return u>=v?add(mix(a,b,u),mul(sub(c,b),v)):add(mix(a,d,v),mul(sub(c,d),u));
}
function pane(points,shape){
  const q=corners(points);
  if(shape==="flat"){
    const n=unit(normal(q[0],q[1],q[2]));
    q[3]=sub(q[3],mul(n,dot(sub(q[3],q[0]),n)));
  }
  return q;
}
function samples(fn){return seq(9,k=>fn(k%3/2,Math.floor(k/3)/2))}
// Interpolate the supplied midpoints, not the control polygon of a Bézier surface.
function curve(a,m,b,t){
  return add(add(mul(a,(1-t)*(1-2*t)),mul(m,4*t*(1-t))),mul(b,t*(2*t-1)));
}
function point(p,u,v){
  return curve(curve(p[0],p[1],p[2],u),curve(p[3],p[4],p[5],u),curve(p[6],p[7],p[8],u),v);
}
function grid(points,n=4){return seq(n+1,j=>seq(n+1,i=>point(points,i/n,j/n)))}
function measure(points){
  const [a,b,c,d]=corners(points),norm=unit(normal(a,b,c)),ref=normal(a,b,d);
  check(dot(normal(a,c,d),norm)>0&&dist(b,c)>1e-6&&dist(c,d)>1e-6&&dist(a,d)>1e-6,
    "Ungültiger Feldrand. Teilung oder Punktfolge prüfen.");
  const pts=grid(points);
  let planar=0,split=0,area=0;
  // Compare a single plane through the first three corners with a pair of
  // triangles along AC and the interpolated surface at the same parameters.
  for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){
    const p=pts[j][i],u=i/4,v=j/4;
    planar=max(planar,abs(dot(sub(p,a),norm)));
    const q=triangle([a,b,c,d],u,v);
    split=max(split,dist(p,q));
    if(i&&j){
      const o=pts[j-1][i-1],s=normal(o,pts[j-1][i],p),t=normal(o,p,pts[j][i-1]);
      check(dot(s,ref)>0&&dot(t,ref)>0,"Gefaltete oder entartete Teilfläche. Punktfolge prüfen.");
      area+=(hypot(...s)+hypot(...t))/2;
    }
  }
  return {planar,split,area:area/1e6,flat:(hypot(...normal(a,b,c))+hypot(...normal(a,c,d)))/2e6,
    warp:abs(dot(sub(d,a),norm))};
}
const integral=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const tuple=(x,n)=>Array.isArray(x)&&x.length===n;
const vector=p=>tuple(p,3)&&p.every(x=>Number.isFinite(x)&&abs(x)<=1e6);
const textField=x=>typeof x==="string"&&x.trim().length>0&&x.length<=100&&!/[\x00-\x1f]/.test(x);
function external(doc,system){
  check(doc&&doc.schema==="vp-special-surface/1"&&doc.unit==="mm"&&doc.axes==="local-XYZ",
    "Erwartet wird vp-special-surface/1 in mm mit lokalen XYZ-Koordinaten.");
  check(Object.keys(doc).every(k=>["name","schema","axes","unit","role","points","voids","revision"].includes(k))&&
    textField(doc.name)&&textField(doc.revision),"Quelle, Revision und Datenfelder prüfen.");
  check(doc.role===(system==="screen"?"screen":"roof"),"Rolle prüfen. Z10 verwendet screen, die anderen Systeme roof.");
  const p=doc.points,w=p?.[0]?.length,h=p?.length;
  check(Array.isArray(p)&&integral(w,3,65)&&integral(h,3,65)&&w%2&&h%2&&
    (w-1)*(h-1)<=1024&&p.every(row=>tuple(row,w)&&row.every(vector)),
    "Ungerade Anzahl Zeilen und Spalten mit XYZ-Punkten erforderlich. Maximal 256 Felder.");
  const voids=doc.voids;
  check(Array.isArray(voids)&&voids.length<(w-1)*(h-1)/4&&new Set(voids).size===voids.length,"Öffnungsliste prüfen.");
  const cells=[];
  for(let j=0;j<h-1;j+=2)for(let i=0;i<w-1;i+=2){
    const key=address(i/2,j/2),points=seq(9,k=>p[j+Math.floor(k/3)][i+k%3]);
    cells.push({key,points,fixed:voids.includes(key)});
  }
  check(cells.filter(c=>c.fixed).length===voids.length,"Öffnung außerhalb des Rasters.");
  return cells;
}
function parse(raw,system){
  check(typeof raw==="string"&&new TextEncoder().encode(raw).length<=98304,"Datei auf 96 KiB begrenzen.");
  let doc;
  try{doc=JSON.parse(raw.replace(/^\uFEFF/,""))}catch{throw Error("JSON-Datei nicht lesbar.")}
  for(const cell of external(doc,system))measure(cell.points);
  return doc;
}
function basis(r){
  return JSON.stringify([r.kind,r.pattern,r.path,r.depth,r.ring,r.partyEdges||[],r.count,r.rise,r.grid,r.system,r.roofSystem]);
}
function matches(scene,r){
  return !!r&&r.kind==="conservatory"&&!r.volumes&&scene.basis===basis(r);
}
function settings(id){
  return {shape:["point","cable"].includes(id)?"flat":"formed",tolerance:15,
    height:({point:0,cable:0,foil:200,fabric:150,screen:450})[id],edits:{}};
}
function snapshot(proposal,index){
  const row=proposal.variant.buildings[index],base=proposal.recipe;
  const r={...base,path:row.path,ring:row.ring,depth:row.depth,partyEdges:row.partyEdges||[],
    params:{...base.params,facade:true},stage:"technical"};
  check(r.kind==="conservatory"&&!r.volumes,"Wintergarten mit parametrischem Tragwerk erforderlich.");
  const origin=r.path[0],dx=r.path[1][0]-origin[0],dz=r.path[1][1]-origin[1],L=hypot(dx,dz),axis=[dx/L,dz/L];
  const frame={axis,roof:[],walls:[]};
  const {parts}=root.VPRecipes.build(r);
  for(const {body,key} of parts){
    if(!/^(panel|window|end)-/.test(key))continue;
    const v=body.mesh_mm.vertices.map(([x,y,z])=>[round((x-origin[0])*axis[0]+(z-origin[1])*axis[1]),
      round(y+body.preview_base_mm),round((z-origin[1])*axis[0]-(x-origin[0])*axis[1])]);
    const [,i,j]=key.split("-").map(Number);
    if(key.startsWith("panel-"))frame.roof.push({key:address(i-1,j-1),q:v.slice(0,4)});
    else if(key.startsWith("window-")){
      const a=j?1:0;frame.walls.push([v[a],v[4+a],v[7-a],v[3-a]]);
    }else{
      const k=v.length/2,edge=v.slice(i*k,(i+1)*k);
      for(let t=2;t<edge.length-1;t++){
        const a=edge[t],b=edge[t+1];
        frame.walls.push([[a[0],120,a[2]],[b[0],120,b[2]],b,a]);
      }
    }
  }
  check(frame.roof.length&&frame.roof.length<=512,"Maximal 512 Dachfelder. Abschnitt verkleinern.");
  const scene={type:"special",version:1,basis:basis(r),frame,faces:[]};
  for(const id of ids)scene[id]={product:{name:products[id].name},native:settings(id),useImport:false};
  return {origin,scene,active:"foil",basis:scene.basis};
}
function config(v){return v.useImport?v.imported.settings:v.native}
function withFile(value,doc){
  const {active:id}=value,next=structuredClone(value),v=next.scene[id];
  const prior=v.imported;
  if(prior&&prior.doc.name===doc.name&&prior.doc.revision===doc.revision){
    check(JSON.stringify(prior.doc)===JSON.stringify(doc),"Quelle und Revision identisch, Geometrie geändert. Neue Revision anfordern.");
  }else{
    v.imported={doc:structuredClone(doc),settings:settings(id)};
  }
  v.useImport=true;
  model(next.scene,id);
  return next;
}
function cells(scene,id,v=scene[id]){
  if(v.useImport)return external(v.imported.doc,id);
  const {height}=config(v);
  return scene.frame.roof.map(({key,q})=>({key,points:samples((u,w)=>{
    const p=linear(q,u,w),bulge=16*u*(1-u)*w*(1-w);
    p[1]+=id==="screen"?height*(1+.4*bulge):height*bulge;
    return p;
  })}));
}
function model(scene,id){
  const v=scene[id],s=config(v),list=cells(scene,id),all=new Set(list.map(c=>c.key));
  const stats={flat:0,formed:0,area:0,planar:0,split:0,open:0,blocked:0,covered:0,units:0,edge:0};
  const edges=new Map();
  check(Object.keys(s.edits).every(key=>all.has(key)),"Bearbeitetes Feld liegt außerhalb des Rasters.");
  for(const cell of list){
    check(!cell.fixed||!Object.hasOwn(s.edits,cell.key),"Importierte Öffnung ist gesperrt.");
    cell.finish=cell.fixed?"open":s.edits[cell.key]||"clear";
    cell.metrics=measure(cell.points);
    if(cell.finish==="open"){stats.open++;continue}
    const m=cell.metrics;
    stats.covered++;
    stats.units+=s.shape==="tri"?2:1;
    stats.flat+=m.flat;stats.formed+=m.area;
    stats.planar=max(m.planar,stats.planar);stats.split=max(m.split,stats.split);
    const q=pane(cell.points,s.shape);
    stats.area+=s.shape==="formed"?m.area:s.shape==="tri"?m.flat:
      (hypot(...normal(q[0],q[1],q[2]))+hypot(...normal(q[0],q[2],q[3])))/2e6;
    cell.blocked=s.shape!=="formed"&&(s.shape==="flat"?m.planar:m.split)>s.tolerance+1e-6;
    if(cell.blocked)stats.blocked++;
    for(let i=0;i<4;i++){
      const a=q[i],b=q[(i+1)%4],mid=cell.points[[1,5,7,3][i]];
      const curved=s.shape==="formed"&&dist(mid,mix(a,b,.5))>1e-5;
      const key=[a.join(","),b.join(",")].sort().join("/")+(curved?"/"+mid.join(","):"");
      if(!edges.has(key))edges.set(key,curved?seq(5,k=>curve(a,mid,b,k/4)):[a,b]);
    }
  }
  for(const line of edges.values())for(let j=1;j<line.length;j++)stats.edge+=dist(line[j-1],line[j])/1000;
  return {id,s,list,stats,edges,blocked:stats.blocked>0||!stats.covered};
}
function validate(value,assert){
  const {scene,active,origin}=value,f=scene.frame;
  const meta=JSON.parse(scene.basis);
  assert(ids.includes(active)&&scene.type==="special"&&scene.version===1&&scene.basis===value.basis&&
    meta[0]==="conservatory"&&JSON.stringify(origin)===JSON.stringify(meta[2][0])&&tuple(scene.faces,0)&&
    tuple(f.axis,2)&&f.axis.every(Number.isFinite)&&abs(hypot(...f.axis)-1)<1e-6);
  const quad=q=>tuple(q,4)&&q.every((p,i)=>vector(p)&&dist(p,q[(i+1)%4])>1e-6)&&hypot(...normal(q[0],q[1],q[2]))>1;
  assert(Array.isArray(f.roof)&&integral(f.roof.length,1,512)&&f.roof.every(c=>/^R[1-9]\d?-F[1-9]\d{0,2}$/.test(c.key)&&quad(c.q))&&
    new Set(f.roof.map(c=>c.key)).size===f.roof.length&&Array.isArray(f.walls)&&integral(f.walls.length,1,1100)&&f.walls.every(quad));
  for(const id of ids){
    const v=scene[id];
    assert(v.product.name===products[id].name&&typeof v.useImport==="boolean"&&(!v.useImport||v.imported));
    for(const imported of v.imported?[false,true]:[false]){
      const draft={...v,useImport:imported},s=config(draft);
      assert(integral(s.tolerance,1,150)&&integral(s.height,id==="foil"||id==="screen"?1:0,1200)&&
        (["point","cable"].includes(id)?["flat","tri","formed"].includes(s.shape):s.shape==="formed")&&
        s.edits&&typeof s.edits==="object"&&!Array.isArray(s.edits));
      const rows=imported?external(v.imported.doc,id):f.roof;
      const keys=new Set(rows.filter(r=>!r.fixed).map(r=>r.key));
      assert(Object.entries(s.edits).every(([key,t])=>keys.has(key)&&(t==="open"||id==="foil"&&["light","dense"].includes(t))));
      if(imported)for(const r of rows)measure(r.points);
    }
  }
  assert(!model(scene,active).blocked);
}
function* geometry(item,map,solid,glass,color){
  const {scene,active:id,origin}=item.value,f=scene.frame,plan=model(scene,id);
  const {s}=plan,[dx,dz]=f.axis,ink="#233e53",p=products[id];
  const world=([x,y,z])=>map([origin[0]+dx*x-dz*z,origin[1]+dz*x+dx*z,y],item.row.storey);
  function face([a,b,c,d],hex,batch=solid){
    const col=color(hex),A=world(a),C=world(c);
    batch.xyz.push(...A,...world(b),...C,...A,...C,...world(d));
    for(let i=0;i<6;i++)batch.rgb.push(...col);
  }
  function bar(a,b,width,hex=ink){
    const v=unit(sub(b,a)),u=mul(unit(cross(v,abs(v[1])<.9?[0,1,0]:[1,0,0])),width/2);
    for(const w of [u,cross(u,v)])face([sub(a,w),sub(b,w),add(b,w),add(a,w)],hex);
  }
  function fitting(x,w){
    const [a,y,z]=x;
    face([[a-w,y+8,z-w],[a+w,y+8,z-w],[a+w,y+8,z+w],[a-w,y+8,z+w]],"#243646");
    bar([a,y-110,z],[a,y+12,z],w*.68,"#687887");
  }
  let n=0;
  for(const q of f.walls){
    face(q,"#7daebe",glass);
    bar(q[2],q[3],50);bar(q[0],q[3],30);
    if(++n%48===0)yield;
  }
  if(id==="screen")for(const {q} of f.roof)face(q,"#b8d5dc",glass);
  for(const cell of plan.list){
    if(cell.finish==="open")continue;
    const q=pane(cell.points,s.shape),tone=cell.finish==="dense"?"#536a83":cell.finish==="light"?"#c2dfe9":p.color;
    const batch=id==="fabric"||id==="screen"?solid:glass;
    if(s.shape==="formed"){
      const pts=grid(cell.points);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const surface=[pts[j][i],pts[j][i+1],pts[j+1][i+1],pts[j+1][i]];
        if(id==="screen"){
          const [a,b,c,d]=surface;
          face([a,mix(a,b,.68),mix(d,c,.68),d],tone);
        }else face(surface,tone,batch);
      }
    }else{
      face(q,tone,batch);
      if(s.shape==="tri")bar(q[0],q[2],16);
    }
    if(id==="point"){
      for(const [u,v] of s.shape==="tri"?[[.14,.06],[.94,.09],[.94,.86],[.06,.14],[.86,.94],[.06,.91]]:
        [[.075,.075],[.925,.075],[.925,.925],[.075,.925]])
        fitting(s.shape==="formed"?point(cell.points,u,v):triangle(q,u,v),75);
    }
    if(id==="foil"){
      // A second chord layer for the local cushion. For a supplied surface,
      // only the authored layer is known and no underside is invented.
      if(!scene[id].useImport)face(q,"#c9e6ef",glass);
      if(cell.finish!=="clear"){
        const stripes=cell.finish==="light"?3:7;
        for(let i=1;i<=stripes;i++){
          const u=i/(stripes+1);
          for(let j=0;j<4;j++)bar(point(cell.points,u,j/4),point(cell.points,u,(j+1)/4),24,"#f1f5ef");
        }
      }
    }
    if(++n%12===0)yield;
  }
  const nodes=new Set();
  for(const line of plan.edges.values()){
    for(let i=1;i<line.length;i++)bar(line[i-1],line[i],id==="point"?12:id==="foil"?65:id==="cable"?26:38);
    if(id==="cable")for(const a of [line[0],line.at(-1)]){
      const key=a.join(",");
      if(!nodes.has(key)){fitting(a,52);nodes.add(key)}
    }
    if(++n%64===0)yield;
  }
}
root.VPFacadeSpecial={ids,products,address,samples,point,corners,measure,config,snapshot,parse,withFile,
  cells,model,validate,matches,geometry,linear,pane};
})(globalThis);
