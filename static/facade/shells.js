// 05.9 · Independent outer layers on the existing office frame or stadium ring.
(function(root){
"use strict";
const haver="https://www.haverboecker.com/de/produkte/drahtgewebeprodukte/architekturgewebe/gewebetypen/doka-mono/";
const catalog={
  base:{code:"–",name:"Nur Grundfassade",tone:"#5d758c",note:"Fassade A oder B mit allen bisher bearbeiteten Feldern."},
  open:{code:"H00",name:"Freier Umlauf",tone:"#637c8d",note:"Offene Randzone ohne raumschließende Wand. Sicherungen separat festlegen."},
  linius:{code:"Z01",name:"Renson Linius L.050.00",tone:"#7f8994",step:50,
    url:"https://dam.renson.net/m/6b0399eb17ace300/original/BR_B2B_Linius_de.pdf#page=17",
    note:"Feste Aluminiumlamellen. Variable Abstände mit den Haltern L.050.13 und L.050.14."},
  zetra:{code:"Z02",name:"WAREMA Zetra 80 Z",tone:"#ae7b46",blade:80,
    url:"https://newsroom.warema.com/de/pressemitteilungen/warema-group/presse/harmonische-fassaden-raffstore-lamelle-und-rollladen-profile-im-geradlinigen-design.html",
    note:"80 mm breite Raffstorelamellen. Paket, Führungen und Antrieb als Entwurfsreserve. Windsteuerung offen."},
  mono1591:{code:"Z03",name:"HAVER DOKA-MONO 1591",tone:"#26798b",porosity:.79,url:haver,
    note:"Drahtgewebe mit ca. 79 % offener Gewebefläche. Ränder, Spannung und Befestigung gesondert prüfen."},
  mono1601:{code:"Z03",name:"HAVER DOKA-MONO 1601",tone:"#485978",porosity:.51,url:haver,
    note:"Drahtgewebe mit ca. 51 % offener Gewebefläche. Ränder, Spannung und Befestigung gesondert prüfen."},
  vent:{code:"Z04",name:"Permasteelisa · Korridor",tone:"#397ab0",
    url:"https://www.permasteelisagroup.com/historic-project/commerzbank-tower/",
    note:"Belüftetes Prinzip nach dem Commerzbank Tower. Außenverglasung mit Luftöffnungen und Sonnenschutz im Zwischenraum. Projektreferenz."},
  ccf:{code:"Z05",name:"Permasteelisa CCF",tone:"#4c618d",
    url:"https://www.permasteelisagroup.com/expertise/technologies-and-specialisms/closed-cavity-facade/",
    note:"Geschlossene Einheit aus Innen- und Außenscheibe mit kontrollierter Trockenluft. Ersetzt A/B im Modell. Versorgung und Überwachung planen."}
};
const railing={code:"Z09",name:"Q-railing Easy Glass Smart",url:"https://q-railing.com/de-ch/gelaender/systeme/easy-glass-smart/"};
const suite={code:"H08",name:"Schüco FWS 50",url:"https://www.schueco.com/de/verarbeiter/produkte/fassaden/pfosten-riegel-fassaden/fws-50"};
const options={office:["base","linius","zetra","mono1591","mono1601","vent","ccf"],
  park:["open","mono1591","mono1601","linius"],stadium:["open","mono1591","mono1601","linius"]};
const positions=["parked","half","down"];
const ids=s=>options[s.mode];
const id=s=>s.selected[s.mode];
const key=(mode,k)=>mode+"/"+k;
function defaults(k){
  return {gap:k==="vent"?800:k==="ccf"?200:k==="zetra"?150:300,
    step:50,position:"down",guard:true,omit:[]};
}
function create(mode){
  return {version:"shells/1",mode,selected:{office:"base",park:"mono1591",stadium:"mono1601"},configs:{},loge:null};
}
const config=s=>s.configs[key(s.mode,id(s))]||defaults(id(s));
function change(s,action){
  const next=structuredClone(s);
  if(action.mode)next.mode=action.mode;
  if(action.id)next.selected[next.mode]=action.id;
  if(Object.hasOwn(action,"loge"))next.loge=action.loge;
  if(action.settings)next.configs[key(next.mode,id(next))]={...config(next),...action.settings};
  return next;
}
const isPrimary=s=>s.mode==="office"&&id(s)!=="ccf";
function signature(r){
  const {facade,...params}=r.params||{};
  return [r.kind,r.pattern,r.path,r.depth,r.ring,r.rise,r.count,r.grid,r.system,r.roofSystem,r.partyEdges||[],
    Object.keys(params).sort().map(k=>[k,params[k]])];
}
function matches(scene,r){
  return r?.kind==="stadium"&&!r.volumes&&JSON.stringify(signature(r))===JSON.stringify(scene.form);
}
function stadium(proposal,index){
  const r={...proposal.recipe,...proposal.variant.buildings[index],stage:"technical"};
  if(r.kind!=="stadium"||r.count!==4||r.volumes)throw Error("Viergeschossiges Stadionmuster erforderlich.");
  const origin=r.path[0],built=root.VPRecipes.build(r);
  const sectors=built.zones.filter(z=>/^sector-\d+$/.test(z.key)),n=sectors.length;
  if(n<8||n>96||sectors.some((z,i)=>z.key!=="sector-"+i||z.ring.length!==4))
    throw Error("Sektorzuordnung am Tragwerk prüfen.");
  const edges=sectors.map(({ring:[a,b],access})=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
    return {w,nx:dz/w,nz:-dx/w,x:b[0]-origin[0],z:b[1]-origin[1],access};
  });
  const faces=[];
  for(let l=0;l<3;l++)edges.forEach(({x,z,nx,nz,w,access},i)=>{
    // Adjacent offset planes meet on a shared mitre, also at the 0/last seam.
    const inset=other=>(nx*other.nz-nz*other.nx)/(1+nx*other.nx+nz*other.nz);
    faces.push({base:[x,l*r.rise,z,nx,nz],size:[w,r.rise],sector:i,
      left:inset(edges[(i+1)%n]),right:inset(edges[(i+n-1)%n]),access:l===0&&!!access});
  });
  const form=signature(r),basis=JSON.stringify(form);
  return {origin,basis,active:"ring",scene:{version:1,type:"stadium",basis,form,faces,sectors:n,
    ring:{product:{name:"Stadionumlauf"}},layers:create("stadium")}};
}
function validate(scene,check){
  const s=scene.layers,arena=scene.type==="stadium",n=scene.sectors;
  const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  check(s.version==="shells/1"&&(arena?s.mode==="stadium":["office","park"].includes(s.mode))&&
    Object.entries(options).every(([mode,list])=>list.includes(s.selected[mode]))&&
    (s.loge===null||arena&&int(s.loge,0,n-1))&&s.configs&&typeof s.configs==="object"&&!Array.isArray(s.configs));
  if(arena){
    check(scene.version===1&&int(n,8,96)&&Array.isArray(scene.faces)&&scene.faces.length===3*n&&
      scene.ring?.product?.name==="Stadionumlauf"&&scene.basis===JSON.stringify(scene.form));
    scene.faces.forEach((f,i)=>{
      const [x,y,z,nx,nz]=f.base,[w,h]=f.size;
      check(f.sector===i%n&&[x,y,z,nx,nz,w,h,f.left,f.right].every(Number.isFinite)&&
        Math.max(Math.abs(x),Math.abs(z))<1e6&&Math.abs(Math.hypot(nx,nz)-1)<.00001&&
        Math.max(Math.abs(f.left),Math.abs(f.right))<3&&w>=100&&w<1e6&&int(h,3500,8000)&&
        y===Math.floor(i/n)*h&&typeof f.access==="boolean"&&(!f.access||i<n));
    });
  }
  for(const [name,c] of Object.entries(s.configs)){
    const [mode,k]=name.split("/");
    check(Object.hasOwn(options,mode)&&options[mode].includes(k)&&key(mode,k)===name&&
      (arena?mode==="stadium":mode!=="stadium")&&int(c.gap,100,1500)&&
      (k!=="vent"||c.gap>=500)&&(k!=="ccf"||c.gap<=300)&&[50,75,100].includes(c.step)&&
      positions.includes(c.position)&&typeof c.guard==="boolean"&&Array.isArray(c.omit)&&
      c.omit.length<=scene.faces.length&&c.omit.every(i=>int(i,0,scene.faces.length-1))&&
      (!["ccf","vent","open","base"].includes(k)||!c.omit.length));
  }
}
// Rectangles use face coordinates. Cut the complete entrance out of every outer layer.
function rectangles(f,park){
  const [w,h]=f.size;
  if(f.access)return [];
  if(!f.door)return [[0,0,w,h]];
  const [x,,dx,dy]=f.door,H=park?h:dy;
  return [[0,0,x,h],[x,H,dx,h-H],[x+dx,0,w-x-dx,h]].filter(r=>r[2]>.01&&r[3]>.01);
}
const area=rects=>rects.reduce((sum,[,,w,h])=>sum+w*h/1e6,0);
// Join only unambiguous end-to-start neighbours at the same storey.
// The facade tangent is (nz,-nx). Re-entrant court corners shorten the skin.
function mitres(faces){
  const starts=new Map(),ends=new Map();
  function keyAt(f,t){
    const [x,y,z,nx,nz]=f.base;
    return [Math.round((x+t*nz)*10),Math.round((z-t*nx)*10),y,f.size[1]].join("/");
  }
  function put(map,key,f){map.set(key,map.has(key)?null:f)}
  for(const f of faces){
    put(starts,keyAt(f,0),f);put(ends,keyAt(f,f.size[0]),f);
  }
  return faces.map(f=>{
    const [,,,nx,nz]=f.base;
    function shift(other){
      if(!other)return 0;
      const [,,,u,v]=other.base;
      const dot=nx*u+nz*v;
      return dot<-.9?0:(nz*u-nx*v)/(1+dot);
    }
    return [shift(ends.get(keyAt(f,0))),shift(starts.get(keyAt(f,f.size[0])))];
  });
}
function model(scene,s,active){
  const k=id(s),c=config(s),p=catalog[k],open=s.mode!=="office",arena=s.mode==="stadium";
  const blind=["vent","ccf","zetra"].includes(k),skip=new Set(c.omit);
  const corners=arena?null:mitres(scene.faces);
  const drive=s.mode==="park"&&!scene.faces.some(f=>f.door)?
    scene.faces.findIndex(f=>f.base[1]===0&&f.size[0]>=3400):-1;
  const m={primary:0,outer:0,free:0,passage:0,guard:0,porous:0,vents:0,cavity:0,shade:0,blades:0,units:0};
  const faces=scene.faces.map((f,i)=>{
    const [w,h,sill,head]=f.size,loge=arena&&s.loge===f.sector&&i>=2*scene.sectors;
    const rects=rectangles(i===drive?{...f,door:[(w-3400)/2,0,3400,h]}:f,s.mode==="park"),net=area(rects);
    const guard=open&&!loge&&f.base[1]>0&&c.guard;
    const coated=!skip.has(i)&&!["base","open"].includes(k);
    let primary=open&&!loge?0:net;
    if(isPrimary(s)){
      const bays=f[active];
      for(let j=0;j<bays.length;j+=2)if(bays[j+1]===8)primary-=(bays[j]-(bays[j-2]||0))*(head-sill)/1e6;
    }
    const [left,right]=arena?[-f.left,-f.right]:corners[i];
    const skin=coated?rects.map(([x,y,W,H])=>{
      const a=x===0?left*c.gap:0,b=Math.abs(x+W-w)<.01?right*c.gap:0;
      return [x+a,y,W+b-a,H];
    }):[];
    if(skin.some(r=>r[2]<=0))throw Error("Abstand für einen kurzen Abschnitt zu groß. Kleineren Abstand wählen.");
    // Only the ventilated reference has head and sill slots. CCF is one sealed assembly.
    const outer=skin.map(([x,y,W,H])=>{
      const slot=k==="vent"?Math.min(120,H/4):0;
      return [x,y+slot,W,H-2*slot];
    });
    const outside=area(outer);
    m.primary+=primary;m.free+=net-primary;m.passage+=w*h/1e6-net;
    m.outer+=outside;m.porous+=outside*(p.porosity||0);
    if(guard)m.guard+=w/1000;
    if(k==="vent"||k==="ccf"){
      const full=area(skin);
      m.vents+=full-outside;m.cavity+=(net+full)*.5*c.gap/1000;
    }
    if(blind)m.shade+=outside*({parked:0,half:.5,down:1})[c.position];
    for(const [,,W,H] of outer){
      m.units+=Math.ceil(W/(arena?2400:1500));
      if(k==="linius")m.blades+=Math.floor(H/c.step)*W/1000;
    }
    return {i,f,rects,outer,guard,loge,primary,access:f.access||!!f.door||i===drive};
  });
  return {s,k,c,p,open,arena,blind,m,faces};
}
// Render both layers from the same clipped rectangles used for quantities.
// The display resolution of the mesh weave is independent of the wire diameter.
function* draw(plan,part,plane,glass,vertex,quad){
  const {p,k,c,blind,arena}=plan,{f,guard,loge,rects,outer}=part;
  const [w]=f.size,gap=c.gap,ink="#2c4657",edge="#b9c9cf";
  function glazing(x,y,W,H,d,color,n){
    const step=W/n,b=Math.min(step/4,H/4,25);
    plane(x,y,W,b,d,ink);plane(x,y+H-b,W,b,d,ink);
    for(let i=0;i<n;i++){
      const u=x+i*step;
      plane(u,y+b,b,H-2*b,d,ink);plane(u+step-b,y+b,b,H-2*b,d,ink);
      plane(u+b,y+b,step-2*b,H-2*b,d,color,glass);
    }
  }
  if(guard){
    plane(0,200,w,100,-60,ink);
    plane(0,300,w,1000,-60,"#b8e4ed",glass);
    plane(0,1300,w,40,-60,edge);
  }
  if(loge)for(const r of rects)glazing(...r,0,"#62b6d2",Math.ceil(r[2]/1500));
  for(const [j,[x,y,W,H]] of outer.entries()){
    const n=Math.ceil(W/(arena?2400:1500));
    if(k==="ccf"){
      const [u,,width]=rects[j];
      glazing(...rects[j],0,"#9dbed0",n);
      for(const v of [y,y+H])
        quad(vertex(u,v,0),vertex(u+width,v,0),vertex(x+W,v,gap),vertex(x,v,gap),ink);
      for(let t=0;t<=n;t++){
        const a=u+t*width/n,b=x+t*W/n;
        quad(vertex(a,y,0),vertex(a,y+H,0),vertex(b,y+H,gap),vertex(b,y,gap),ink);
      }
    }
    if(k==="vent"||k==="ccf")glazing(x,y,W,H,gap,"#adcbdc",n);
    else{
      for(let j=0;j<=n;j++)plane(x+Math.max(0,Math.min(W-40,j*W/n-20)),y,Math.min(W,40),H,gap-32,ink);
    }
    if(p.porosity){
      // Square weave at a coarser scale. The union of the strips leaves p of the area open.
      const fill=1-Math.sqrt(p.porosity),cols=Math.min(160,Math.ceil(W/280)),rows=Math.min(48,Math.ceil(H/280));
      for(let i=0;i<cols;i++)plane(x+W*i/cols,y,W*fill/cols,H,gap,p.tone);
      for(let i=0;i<rows;i++)plane(x,y+H*i/rows,W,H*fill/rows,gap+2,p.tone);
    }else if(k==="linius"){
      const rows=Math.floor(H/c.step);
      for(let i=0;i<rows;i++)plane(x,y+c.step*i,W,34,gap,p.tone);
    }
    if(blind){
      const d=k==="zetra"?gap:gap/2;
      const height=H*({parked:0,half:.5,down:1})[c.position];
      plane(x,y+H-Math.min(H,120),W,Math.min(H,120),d,ink);
      for(let i=120;i<height;i+=80)plane(x,y+H-i-Math.min(55,height-i),W,Math.min(55,height-i),d,"#bf9c71");
    }
    yield;
  }
}
root.VPFacadeShells={catalog,railing,suite,positions,ids,id,config,create,change,isPrimary,stadium,matches,validate,model,draw};
})(globalThis);
