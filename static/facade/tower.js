// 05.8 · Floor contours belong to the tower. Catalog grids and exceptions belong to each façade.
(function(root){
"use strict";
const ids=["fws","udc","el60","yww"];
const fills={F02:"Festglas",F04:"Öffnungsflügel",F01:"Opak",F07:"Lüftung"};
const style={F02:"#8dc2d8",F04:"#00867d",F01:"#526476",F07:"#aa6628"};
const address=(l,s,c)=>"L"+(l+1)+"-S"+(s+1)+"-F"+(c+1);
const round=x=>Math.round(x*100)/100;
function form(r){
  return [r.kind,r.pattern,r.path,r.depth,r.count,r.rise,r.grid,r.system,r.roofSystem,r.partyEdges||[],
    r.ring,r.params?.twist];
}
function matches(scene,r){
  return !!r&&r.kind==="tower"&&!r.volumes&&JSON.stringify(scene.form)===JSON.stringify(form(r));
}
function snapshot(proposal,index){
  const row=proposal.variant.buildings[index],base=proposal.recipe;
  const r={...base,ring:row.ring,path:row.path,depth:row.depth,partyEdges:row.partyEdges||[],stage:"form"};
  if(r.kind!=="tower"||r.volumes)throw Error("Für den Vergleich ist ein parametrisches Hochhaus erforderlich.");
  const origin=r.path[0],levels=[],rise=r.rise;
  const result=root.VPRecipes.forms(r);
  for(const part of result.parts){
    const body=part.body,n=body.mesh_mm.faces[0].length,pts=body.mesh_mm.vertices;
    const ring=i=>pts.slice(i,i+n).map(([x,,z])=>[round(x-origin[0]),round(z-origin[1])]);
    if(!/^tower-\d+$/.test(part.key)||![4,8].includes(n)||pts.length%n||body.preview_base_mm!==levels.length*rise)
      throw Error("Abschnitt des Hochhauses nicht eindeutig.");
    for(let i=0;i<pts.length-n;i+=n)levels.push([ring(i),ring(i+n)]);
  }
  if(levels.length!==r.count)throw Error("Anzahl der Geschosskonturen prüfen.");
  return {frame:{rise,levels},origin,form:form(r)};
}
function create(snap,data,previous){
  const scene={type:"tower",version:1,catalog:data.catalog,basis:data.designBasis,
    frame:snap.frame,form:snap.form,faces:[],steps:data.steps,sloping:data.sloping};
  for(const v of data.variants){
    const old=previous?.scene[v.id],edits=old?.edits||{};
    if(Object.keys(edits).length&&JSON.stringify(v.counts)!==JSON.stringify(old.counts))
      throw Error("Das Raster hat sich geändert. Einzeländerungen im alten Raster zuerst prüfen.");
    const [l,s,c]=old?.focus||[0,0,0];
    scene[v.id]={product:v.product,counts:v.counts,settings:v.settings,edits:{...edits},floors:{...old?.floors},blocked:v.blocked,
      soffit:old?.soffit===true,focus:[l,s,Math.min(c,v.counts[l][s]-1)]};
  }
  return {origin:snap.origin,basis:data.designBasis,active:previous?.active||(scene.udc.blocked?"fws":"udc"),scene};
}
function validCell(v,l,s,c){
  return [l,s,c].every(x=>Number.isInteger(x)&&x>=0)&&c<v.counts[l]?.[s];
}
function validate(value,check){
  const {active,scene}=value,{levels,rise}=scene.frame;
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  check(scene.type==="tower"&&scene.version===1&&scene.catalog==="tower/1"&&Array.isArray(scene.faces)&&
    !scene.faces.length&&ids.includes(active)&&scene[active].blocked===false&&integer(rise,2200,8000)&&
    Array.isArray(levels)&&integer(levels.length,1,80));
  const n=levels[0][0].length;
  check(integer(n,4,8)&&levels.every(level=>Array.isArray(level)&&level.length===2&&
    level.every(r=>Array.isArray(r)&&r.length===n&&r.every(p=>Array.isArray(p)&&p.length===2&&
      p.every(x=>Number.isFinite(x)&&Math.abs(x)<=150000)))));
  for(const id of ids){
    const v=scene[id],p=v.product,{pair,band,pitch,every}=v.settings;
    check(v.soffit===undefined||typeof v.soffit==="boolean");
    check(typeof v.blocked==="boolean"&&typeof p.name==="string"&&p.name.length<=100&&
      p.code===({fws:"H08",udc:"H09",el60:"H09",yww:"H10"})[id]&&Number.isFinite(p.sightMm)&&p.sightMm>=10&&p.sightMm<=150&&
      /^#[a-f0-9]{6}$/i.test(p.swatch)&&integer(pair,1,p.code==="H09"?2:1)&&integer(band,200,1400)&&
      integer(pitch,800,2000)&&integer(every,0,12)&&Array.isArray(v.counts)&&v.counts.length===levels.length);
    let total=0;
    for(const row of v.counts){
      check(Array.isArray(row)&&row.length===n&&row.every(c=>integer(c,1,500)&&c%pair===0));
      for(const c of row)total+=c;
    }
    check(total<=32000&&Array.isArray(v.focus)&&v.focus.length===3&&validCell(v,...v.focus)&&
      v.edits&&typeof v.edits==="object"&&!Array.isArray(v.edits));
    check(v.floors&&typeof v.floors==="object"&&!Array.isArray(v.floors));
    for(const [key,every] of Object.entries(v.floors))
      check(/^[1-9]\d?$/.test(key)&&Number(key)<=levels.length&&integer(every,0,12));
    for(const [key,fill] of Object.entries(v.edits)){
      const m=/^L([1-9]\d?)-S([1-8])-F([1-9]\d{0,2})$/.exec(key);
      check(m&&validCell(v,m[1]-1,m[2]-1,m[3]-1)&&Object.hasOwn(fills,fill));
    }
  }
}
function kind(v,l,s,c){
  const every=v.floors[l+1]??v.settings.every;
  return v.edits[address(l,s,c)]||(every&&(c+1)%every===0?"F04":"F02");
}
function side(frame,l,s){
  const [lo,hi]=frame.levels[l],k=(s+1)%lo.length;
  return [lo[s],lo[k],hi[s],hi[k]];
}
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function dimensions(frame,v,l,s){
  const [a,b,c,d]=side(frame,l,s),n=v.counts[l][s];
  return {bottom:length(a,b)/n,top:length(c,d)/n};
}
// Count like modules by their two widths, edge positions and fillings. This is a
// design grouping, not a workshop identity for twisted or inclined glazing.
function inventory(frame,v){
  const counts={F01:0,F02:0,F04:0,F07:0},types=new Map(),pair=v.settings.pair;
  const sizes=v.counts.map((row,l)=>row.map((n,s)=>dimensions(frame,v,l,s)));
  let fields=0,bandM2=0;
  const steps=new Set(frame.levels.map(([bottom],l)=>
    l&&JSON.stringify(frame.levels[l-1][1])!==JSON.stringify(bottom)?l:-1));
  function type(l,s,start,delta){
    const size=sizes[l][s],n=v.counts[l][s];
    let key=[Math.round(size.bottom),Math.round(size.top),start===0,start+pair===n,
      l===frame.levels.length-1,steps.has(l),steps.has(l+1)].join("/");
    for(let i=0;i<pair;i++)key+="/"+kind(v,l,s,start+i);
    if(!delta)return types.get(key);
    const count=(types.get(key)||0)+delta;
    if(count)types.set(key,count);else types.delete(key);
  }
  v.counts.forEach((row,l)=>row.forEach((n,s)=>{
    fields+=n;
    const {bottom,top}=sizes[l][s],h=v.settings.band;
    bandM2+=n*h*(bottom+(top-bottom)*h/(2*frame.rise))/1e6;
    for(let c=0;c<n;c++){
      counts[kind(v,l,s,c)]++;
      if(c%pair===0)type(l,s,c,1);
    }
  }));
  function edit(l,s,c,fill){
    if(!validCell(v,l,s,c)||fill!==null&&!Object.hasOwn(fills,fill))throw Error("Ungültiges Fassadenfeld.");
    const start=c-c%pair,key=address(l,s,c);
    type(l,s,start,-1);counts[kind(v,l,s,c)]--;
    if(fill===null)delete v.edits[key];else v.edits[key]=fill;
    counts[kind(v,l,s,c)]++;type(l,s,start,1);
  }
  // Floor rhythms affect just one storey. A fixed individual pane always wins.
  function floor(l,every){
    if(!Number.isInteger(l)||!v.counts[l]||every!==null&&(!Number.isInteger(every)||every<0||every>12))
      throw Error("Ungültiges Geschoss oder Öffnungsraster.");
    function adjust(delta){
      v.counts[l].forEach((n,s)=>{
        for(let c=0;c<n;c++){
          counts[kind(v,l,s,c)]+=delta;
          if(c%pair===0)type(l,s,c,delta);
        }
      });
    }
    adjust(-1);
    if(every===null)delete v.floors[l+1];else v.floors[l+1]=every;
    adjust(1);
  }
  const repeats=(l,s,c)=>type(l,s,c-c%pair,0);
  return {edit,floor,repeats,counts,types,fields,modules:fields/pair,bandM2,sizes};
}

// Partition the upper contour by its existing field axes. Subtract the lower
// convex ring one half-plane at a time, consuming each outside piece once.
function* soffits(frame,v){
  for(let l=1;l<frame.levels.length;l++){
    const lower=frame.levels[l-1][1],upper=frame.levels[l][0];
    if(upper.every((p,i)=>length(p,lower[i])<.001))continue;
    const center=upper.reduce(([x,z],[a,b])=>[x+a/upper.length,z+b/upper.length],[0,0]);
    const line=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const signed=ring=>ring.reduce((sum,[x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length];return sum+x*b-z*a;
    },0)/2;
    const orientation=Math.sign(signed(lower));
    for(let i=0;i<upper.length;i++){
      const a=upper[i],b=upper[(i+1)%upper.length],n=v.counts[l][i];
      for(let j=0;j<n;j++){
        let inside=[center,line(a,b,j/n),line(a,b,(j+1)/n)];
        for(let k=0;k<lower.length&&inside.length>2;k++){
          const [x,z]=lower[k],[X,Z]=lower[(k+1)%lower.length];
          const distance=([u,w])=>orientation*((X-x)*(w-z)-(Z-z)*(u-x));
          const rest=[],outside=[];
          for(let m=0;m<inside.length;m++){
            const p=inside[m],q=inside[(m+1)%inside.length],d=distance(p),e=distance(q);
            (d<0?outside:rest).push(p);
            if((d<0)!==(e<0)){
              const hit=line(p,q,d/(d-e));outside.push(hit);rest.push(hit);
            }
          }
          inside=rest;
          const area=Math.abs(signed(outside));
          if(area>.001)yield {level:l,field:address(l,i,j),points:outside,area};
        }
      }
    }
  }
}

// Interpolate each corner between the two matching floor edges. At a terrace
// or overhang the next section starts on its own independent bottom ring.
function* geometry(item,point,solid,glass,color){
  const {scene,origin,active}=item.value,v=scene[active],p=v.product,{frame}=scene;
  const {rise,levels}=frame,{band,pair}=v.settings,sight=p.sightMm,unit=p.code==="H09",windowWall=p.code==="H10";
  const world=(q,y)=>point([origin[0]+q[0],origin[1]+q[1],y],item.row.storey);
  const ink="#243744",edge="#bdcbd3",trim=windowWall?"#dbc9b3":"#819aa7";
  let produced=0;
  if(v.soffit)for(const {points,level} of soffits(frame,v)){
    const ring=points.map(p=>world(p,level*rise-3));
    const rgb=color(produced%2?"#bcc6cc":"#a8b7c0");
    for(let j=2;j<ring.length;j++){
      solid.xyz.push(...ring[0],...ring[j],...ring[j-1]);
      solid.rgb.push(...rgb,...rgb,...rgb);
    }
    if(++produced%96===0)yield;
  }
  for(let l=0;l<levels.length;l++)for(let s=0;s<v.counts[l].length;s++){
    const [a,b,c,d]=side(frame,l,s),n=v.counts[l][s],h=l===levels.length-1?rise-200:rise;
    const A=world(a,l*rise),B=world(b,l*rise),C=world(c,(l+1)*rise),D=world(d,(l+1)*rise);
    const width=(length(a,b)+length(c,d))/(2*n);
    const at=(x,y)=>{
      const u=x/n,t=y/rise;
      return A.map((r,j)=>(r+(B[j]-r)*u)*(1-t)+(C[j]+(D[j]-C[j])*u)*t);
    };
    function face(x,y,X,Y,hex,batch=solid){
      if(x>=X||y>=Y)return;
      const rgb=color(hex),q=at(x,y),r=at(X,Y);
      batch.xyz.push(...q,...at(X,y),...r,...q,...r,...at(x,Y));
      for(let i=0;i<6;i++)batch.rgb.push(...rgb);
    }
    const rail=unit?sight/2:sight;
    if(windowWall){
      face(0,0,n,band-rail,"#bfad99");
      face(0,band-rail,n,band,ink);
    }
    face(0,h-rail,n,h,unit?ink:trim);
    if(h<rise)face(0,h,n,rise,ink);
    const top=h-rail;
    for(let i=0;i<n;i++){
      const fill=kind(v,l,s,i);
      const left=i+sight/(2*width),right=i+1-sight/(2*width);
      const joint=unit&&i%pair===0;
      if(!windowWall){
        face(left,0,right,band-rail,p.swatch);
        face(left,band-rail,right,band,ink);
      }
      face(i,windowWall?band:0,left,top,joint?edge:ink);
      face(right,windowWall?band:0,i+1,top,ink);
      if(fill==="F01"||fill==="F07"){
        if(fill==="F01")face(left,band,right,top,p.swatch);
        else for(let j=0;j<8;j++){
          const y=band+(top-band)*j/8;
          face(left,y,right,y+28,edge);
          face(left,y+28,right,band+(top-band)*(j+1)/8,ink);
        }
      }else if(fill==="F04"){
        const rim=Math.min(36/width,(right-left)/4);
        face(left,band,left+rim,top,edge);face(right-rim,band,right,top,edge);
        face(left+rim,band,right-rim,band+36,edge);face(left+rim,top-36,right-rim,top,edge);
        face(left+rim,band+36,right-rim,top-36,"#4fb8b4",glass);
      }else face(left,band,right,top,windowWall?"#a4ced5":"#77b3ce",glass);
      if(++produced%96===0)yield;
    }
  }
}
root.VPFacadeTower={ids,fills,style,address,matches,snapshot,create,validate,kind,side,inventory,geometry,soffits};
})(globalThis);
