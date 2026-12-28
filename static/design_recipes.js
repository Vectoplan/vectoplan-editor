// Shared by CAD and Editor. Model coordinates are X/Y/Z in mm, Y up. Construction
// axes use [X,Z]. Every recipe produces ordinary editable bodies with local keys.
(function(root) {
"use strict";
const minimum = {
  office:[18000,12000], hall:[18000,12000], culture:[24000,16000],
  school:[24000,16000], university:[28000,18000], conservatory:[6000,4000],
  tower:[15000,15000], stadium:[44000,30000]
};
const materials = {
  form:["generic","#e1dfd7"], accent:["generic","#adbfca"], plinth:["generic","#859ba8"],
  steel:["steel","#496474"], timber:["engineered_wood","#bd885a"],
  concrete:["reinforced_concrete","#aab4bc"], masonry:["brick","#ad765e"],
  glass:["glass","#8db8c9"], skin:["aluminium","#cad5da"], floor:["concrete","#dadad1"],
  drywall:["drywall","#e8e3d8"]
};
const {abs, sin, cos, PI, hypot, min, max, round, ceil, floor} = Math;
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,t)=>a.map(v=>v*t), mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const unit=v=>mul(v,1/(hypot(...v)||1));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const clamp=(v,lo,hi)=>max(lo,min(hi,v));
const range=n=>Array.from({length:n},(_,i)=>i);
const quant=v=>round(v*100)/100;
const box=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
const flat=([x,z],h)=>[x,h,z];
const area=ring=>abs(ring.reduce((s,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0))/2;
function check(test,message) {
  if(!test)throw new Error(message);
}
function number(value,lo,hi,name) {
  check(Number.isFinite(value)&&value>=lo&&value<=hi,name+" muss zwischen "+lo+" und "+hi+" liegen.");
  return value;
}
function integer(value,lo,hi,name){
  check(Number.isInteger(value),name+" muss ganzzahlig sein.");
  return number(value,lo,hi,name);
}
function point(p) {
  check(Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&abs(n)<1e10),"Ungültiger Achspunkt.");
  return p;
}
function system(value,wall=false){
  check(["steel","timber","concrete"].includes(value)||wall&&value==="masonry",
    value==="masonry"?"Mauerwerk ist nur für gerade Wandfelder vorgesehen. Für Stäbe und gekrümmte Bauteile ein passendes System wählen.":"Unbekanntes Tragsystem.");
  return value;
}
// All sections are conceptual envelopes. Keep physical axes separate from faces.
const sections={
  steel:{column:[260,260],beam:[180,300],chord:[160,180],web:[95,95]},
  timber:{column:[340,340],beam:[240,480],chord:[220,300],web:[150,180]},
  concrete:{column:[360,360],beam:[300,520],chord:[250,320],web:[180,200]}
};
function extrude(points,offset) {
  const n=points.length, normal=cross(sub(points[1],points[0]),sub(points[2],points[0]));
  check(abs(dot(normal,offset))>.001,"Eine Bauteilfläche würde zusammenfallen.");
  const cap=range(n);
  if(dot(normal,offset)>0)cap.reverse();
  return {vertices:points.concat(points.map(p=>add(p,offset))),
    faces:[cap,cap.map(i=>i+n).reverse(),...cap.map((a,i)=>{
      const b=cap[(i+1)%n];return [b,a,a+n,b+n];
    })]};
}
// A closed I section with triangulated caps. Do not fan-triangulate the
// concave perimeter across the recesses. Member dimensions remain envelopes.
function steelProfile(start,U,V,dir){
  const cap=[[-1,-1],[1,-1],[1,-.86],[.055,-.86],[.055,.86],[1,.86],
    [1,1],[-1,1],[-1,.86],[-.055,.86],[-.055,-.86],[-1,-.86]]
    .map(([u,v])=>add(start,add(mul(U,u),mul(V,v))));
  const end=[[0,1,3],[1,2,3],[0,3,10],[0,10,11],[10,3,4],[10,4,9],
    [8,9,7],[9,4,7],[4,6,7],[4,5,6]];
  const mesh=extrude(cap,dir);
  mesh.faces.splice(0,2,...end.map(t=>[...t].reverse()),...end.map(t=>t.map(i=>i+cap.length)));
  return mesh;
}
// Ordered, convex profiles. Use triangles between profiles because one side
// of a twisted volume need not lie in a plane.
function loft(rings){
  const n=rings[0].length,cap=range(n),last=n*(rings.length-1);
  const faces=[cap,cap.map(i=>i+last).reverse()];
  for(let k=0;k<last;k+=n)for(let i=0;i<n;i++){
    const a=k+i,b=k+(i+1)%n;
    faces.push([b,a,a+n],[b,a+n,b+n]);
  }
  return {vertices:rings.flat(),faces};
}
// Separation axes of the two convex polyhedra: face normals and all
// nonparallel edge pairs. Touching a boundary does not violate the clearance.
// The check covers the physical rectangular member, including inclined braces.
function clashes(parts,zones){
  const issues=[];
  for(const zone of zones){
    if(!zone.keepClear)continue;
    const origin=flat(zone.ring[0],zone.base);
    const region=[zone.base,zone.top].flatMap(h=>zone.ring.map(q=>sub(flat(q,h),origin)));
    const up=[0,1,0],n=zone.ring.length;
    const sides=range(n).map(i=>unit(sub(region[(i+1)%n],region[i])));
    const normals=[up,...sides.map(v=>cross(v,up))];
    for(const {member,body,key} of parts){
      if(!member)continue;
      const pts=body.mesh_mm.vertices.map(p=>sub(add(p,[0,body.preview_base_mm,0]),origin));
      const axes=[1,3,4].map(i=>unit(sub(pts[i],pts[0])));
      function separate(dir){
        const a=pts.map(p=>dot(p,dir)),b=region.map(p=>dot(p,dir));
        return max(...a)<=min(...b)+.05||max(...b)<=min(...a)+.05;
      }
      if(normals.some(separate)||axes.some(separate))continue;
      if(axes.some(a=>[up,...sides].some(b=>{
        const v=cross(a,b);
        return hypot(...v)>1e-8&&separate(unit(v));
      })))continue;
      issues.push({key,zone:zone.key,message:key+" schneidet die Freihaltezone „"+zone.label+"“."});
    }
  }
  return issues;
}
// Fit-out geometry is versioned independently so a saved study can still be
// replayed for the three-way merge. Lengths in mm, all points in frame axes.
function accessLayout(span,depth,rise,bay){
  // Place both flights between transverse girders. The landing faces the
  // same aisle as the doors. The lift sits alongside the stair in deep bays.
  const width=4200,run=ceil(rise/360)*270+1100;
  if(depth>=run+1600&&bay>=width+400&&span>=width+3100){
    return {start:min(span-width-2700,bay/2+300-width/2),width,front:depth-run-350,run,side:false};
  }
  // Narrow wings have the lift beyond the half-landing.
  const length=run+1900;
  if(depth>=3350&&span>=length+3500){
    return {start:520,width:length,front:depth-2600,run:2250,side:true};
  }
  return null;
}
function access(d,key,group,at,a,y,rise,slab,level,last){
  const {start,width,front,run,side}=a;
  const point=side?(u,v)=>at(start+v,front+u):(u,v)=>at(start+u,front+v);
  const height=side?width-1900:run;
  const prefix=key+"-access-",base=y+slab,head=y+rise-(last?200:0);
  const boxAt=(x,z,X,Z)=>box(x,z,X,Z).map(q=>point(...q));
  const tread=(id,ring,h,t,name)=>d.plate(prefix+id,group,ring,h,t,name,"concrete","slab");
  const wall=(id,u,v,U,V,name)=>d.wall(prefix+id,group,point(u,v),point(U,V),base,head,110,name,"concrete");
  const shaft=side?[0,height+100,1840,height+1800]:[2350,100,4100,1850];
  const [x,z,X,Z]=shaft;
  wall("lift-back",x,Z,X,Z,"Aufzug · Schacht");
  wall("lift-right",X,z,X,Z,"Aufzug · Schacht");
  if(side){
    wall("lift-front",x,z,X,z,"Aufzug · Schacht");
    wall("lift-jamb-a",x,z,x,z+350,"Aufzug · Zugang");
    wall("lift-jamb-b",x,Z-350,x,Z,"Aufzug · Zugang");
  }else{
    wall("lift-left",x,z,x,Z,"Aufzug · Schacht");
    wall("lift-jamb-a",x,z,x+375,z,"Aufzug · Zugang");
    wall("lift-jamb-b",X-375,z,X,z,"Aufzug · Zugang");
  }
  const gap=side?[[x,z+350],[x,Z-350]]:[[x+375,z],[X-375,z]];
  d.wall(prefix+"lift-door",group,point(...gap[0]),point(...gap[1]),base,min(head,base+2100),65,"Aufzug · Schiebetür","skin");
  const stairs=boxAt(0,0,2200,height);
  d.plan.push({type:"lift",ring:boxAt(...shaft),y:base},{type:"stairs",ring:stairs,y:base});
  wall("stair-end",0,height,2200,height,"Treppe · Podestwand");
  wall("stair-side",2200,0,2200,height,"Treppe · Wange");
  if(last)return;
  const n=ceil(rise/360),step=rise/(2*n),length=height-1100;
  for(let i=0;i<n;i++){
    const v=i*length/n,V=(i+1)*length/n;
    tread("up-"+i,boxAt(0,v,1050,V),base+(i+1)*step-130,130,"Treppe · Antritt");
    tread("return-"+i,boxAt(1150,v,2200,V),base+rise-i*step-130,130,"Treppe · Austritt");
  }
  tread("landing",boxAt(0,length,2200,height),base+rise/2-160,160,"Treppe · Zwischenpodest");
}
// Cut only the opening actually used by the stair and lift. Keep the deck
// continuous under the entry and around the small shaft.
function accessDeck(d,key,group,rect,at,a,y,t,name,material="floor"){
  if(!a||!y)return d.plate(key,group,rect,y,t,name,material);
  const {start,width,front,run,side}=a;
  const hole=box(start,front,start+width,front+run).map(q=>at(...q));
  const bounds=r=>[min(...r.map(p=>p[0])),min(...r.map(p=>p[1])),max(...r.map(p=>p[0])),max(...r.map(p=>p[1]))];
  const [x,z,X,Z]=bounds(rect),[l,b,r,h]=bounds(hole);
  check(l>x&&r<X&&b>z&&h<Z,"Erschließungskern außerhalb der Geschossplatte.");
  for(const [i,[u,v,U,V]] of [[x,z,l,Z],[l,z,r,b],[r,z,X,Z],[l,h,r,Z]].entries()){
    d.plate(key+(i?"-cut-"+i:""),group,box(u,v,U,V),y,t,name,material);
  }
  if(!side&&run>1950)d.plate(key+"-infill",group,box(start+2250,front+1950,start+width,front+run).map(q=>at(...q)),y,t,name,material);
}

// Follow both edges of a sloping or rotated facade. Each panel has its
// own closed mesh. The jambs are shared by neighbouring panes on a run.
function facadeRun(d,key,group,label,a,b,stops=[]){
  const length=max(hypot(...sub(b[0],a[0])),hypot(...sub(b[3],a[3])));
  if(length<1)return;
  const half=min(25/length,.18);
  const height=min(a[2][1]-a[1][1],b[2][1]-b[1][1]);
  const sill=d.skinStyle==="full"?50:min(d.skinStyle==="band"?1000:800,height*.35);
  const at=t=>a.map((p,i)=>mix(p,b[i],t));
  function panel(id,lo,hi,bottom,top,glass,name){
    const cuts=[lo,hi].map(at);
    const section=h=>{
      const [[p,q],[s,r]]=cuts.map(([u,v,w,x])=>{
        const i=mix(u,x,h),j=mix(v,w,h);
        return glass?[mix(i,j,.22),mix(i,j,.78)]:[i,j];
      });
      return [p,q,r,s];
    };
    const lower=section(bottom),upper=section(top);
    const ring=lower.map(([x,,z])=>[x,z]);
    if(dot(cross(sub(lower[1],lower[0]),sub(lower[2],lower[0])),[0,1,0])>0){
      lower.reverse();upper.reverse();
    }
    const y=min(...lower.map(p=>p[1])),t=max(...upper.map(p=>p[1]))-y;
    d.plan.push({type:glass?"glass":"wall",ring,y,t});
    d.emit(key+"-"+id,group,"wall",label+" · "+name,glass?"glass":"skin",loft([lower,upper]),{},true);
  }
  const low=sill/height,high=1-50/height;
  panel("sill",0,1,0,low,false,sill===50?"Fußriegel":"Brüstung");
  panel("head",0,1,high,1,false,"Riegel");
  const posts=[[0,half],...stops.map(([a,b])=>[max(0,a-half),min(1,b+half)]),[1-half,1]];
  const runs=[];
  for(const [lo,hi] of posts.sort((p,q)=>p[0]-q[0])){
    const last=runs.at(-1);
    if(last&&lo-last[1]<100/length)last[1]=max(last[1],hi);
    else runs.push([lo,hi]);
  }
  let index=0;
  for(const [i,[lo,hi]] of runs.entries()){
    if(i){
      const prev=runs[i-1][1],n=ceil((lo-prev)*length/1500);
      for(let j=0;j<n;j++){
        const left=prev+(lo-prev)*j/n,right=prev+(lo-prev)*(j+1)/n;
        if(j)panel("post-"+index++,left-half,left+half,low,high,false,"Pfosten");
        panel("pane-"+index++,left+(j?half:0),right-(j<n-1?half:0),low,high,true,"Glasfeld");
      }
    }
    panel("post-"+index++,lo,hi,low,high,false,hi-lo>2.1*half?"Trennwandanschluss":"Pfosten");
  }
}

function drawing({path,depth,ring,partyEdges=[],interior,skinStyle,planFrame,fitOut}){
  const detail=fitOut===2,curtains=[],contacts=[],plan=[];
  check(Array.isArray(path)&&path.length===2,"Eine gerade Achse mit zwei Endpunkten wählen.");
  const [a,b]=path.map(point),L=hypot(...sub(b,a)),D=number(depth,10,100000,"Tiefe in mm");
  number(L,10,100000,"Achslänge in mm");
  const u=unit(sub(b,a)),v=[-u[1],u[0]];
  if(ring){
    check(Array.isArray(ring)&&ring.length===4,"Das Muster benötigt ein rechteckiges Baufeld.");
    const local=ring.map(p=>sub(point(p),a)).map(q=>[dot(q,u),dot(q,v)+D/2]);
    check(local.every(([x,z])=>min(abs(x),abs(L-x))<3&&min(abs(z),abs(D-z))<3)&&
      abs(area(local)-L*D)<3*(L+D),"Achse und Tiefe passen nicht zum Baufeld.");
  }
  check(Array.isArray(partyEdges)&&partyEdges.every(i=>Number.isInteger(i)&&i>=0&&i<4),"Anbaukante prüfen.");
  // Edge order of the parcel solver: right, far, left, near. Resolve it from
  // geometry as well, so a mirrored local frame keeps the correct party wall.
  const closed=new Set(partyEdges.map(i=>{
    if(!ring)return i;
    const q=sub(mix(ring[i],ring[(i+1)%4],.5),a),x=dot(q,u),z=dot(q,v)+D/2;
    return abs(L-x)<3?0:abs(D-z)<3?1:abs(x)<3?2:3;
  }));
  const world=([x,y,z])=>[a[0]+u[0]*x+v[0]*(z-D/2),y,a[1]+u[1]*x+v[1]*(z-D/2)].map(quant);
  const plane=([x,z])=>{const [X,,Z]=world([x,0,z]);return [X,Z]};
  const parts=[],zones=[],warnings=[],metrics={memberLength:0,memberEnvelopeVolume:0,openChecks:true};
  const ids=new Set(),domains=new Set(),bands=[],fit=[];
  // Keep the frame's own axes. Identical floors share one solved room strip
  // but retain separate CAD keys and elevations.
  function rooms(zone,span,depth,at,base,top,exterior=false,edges={}){
    if(!interior||top-base<1900||span<2400||depth<2950)return;
    const w=floor(span),h=floor(depth);
    let index=bands.findIndex(([a,b])=>a===w&&b===h);
    if(index<0){index=bands.length;bands.push([w,h])}
    if(edges.junction&&interior!==true){
      const layout=interior.layouts?.[index];
      if(layout)edges.ends=layout.cuts.map(x=>edges.junction(at(x,layout.aisle),at(x,h),top-base));
    }
    fit.push({index,zone,at,base,top,exterior,edges});
  }
  function partitions(){
    if(!interior||interior===true)return;
    check(JSON.stringify(interior.bands)===JSON.stringify(bands)&&interior.layouts?.length===bands.length,
      "Geometrie geändert. Im Grundstück den Grundriss neu generieren.");
    metrics.rooms=0;
    for(const [k,{index,zone,at,base,top,exterior,edges}] of fit.entries()){
      const layout=interior.layouts[index];
      if(!layout)continue;
      const {aisle,cuts,doors}=layout,[span,depth]=bands[index];
      check(cuts.length===doors.length+1&&cuts[0]===0&&cuts.at(-1)===span&&aisle>0&&aisle<depth,
        "Raumstreifen prüfen.");
      const label="Innenwand · "+interior.room+" · ",id="plan-"+k+"-";
      const panel=(name,a,b,text,lo=base)=>wall(id+name,zone,at(...a),at(...b),lo,top,110,text,"drywall");
      const partition=(key,x,text,index)=>{
        const end=edges.ends?.[index];
        if(!end)return panel(key,[x,aisle],[x,depth],text);
        plan.push({type:"wall",ring:end.low,y:base,t:top-base});
        emit(id+key,zone,"wall",text,"drywall",loft([end.low.map(p=>flat(p,base)),end.high.map(p=>flat(p,top))]));
      };
      for(const [i,[from,to]] of doors.entries()){
        const x=cuts[i],end=cuts[i+1],name=label+(++metrics.rooms);
        check(x<from&&from<to&&to<end,"Türposition im Raumprogramm prüfen.");
        if(detail){
          const ring=box(x,aisle,end,depth).map(q=>at(...q));
          if(edges.ends){ring[2]=edges.ends[i+1].tip;ring[3]=edges.ends[i].tip}
          plan.push({type:"room",ring,y:base,name:interior.room});
          plan.push({type:"door",ring:[at(from,aisle),at(to,aisle),at(from,aisle+to-from)],y:base});
          contacts.push({point:i===0&&edges.first?at(x,aisle):at(x,depth),y:base});
        }
        if(i||!edges.first)partition("cross-"+i,x,name,i);
        panel("left-"+i,[i||!edges.first?x+55:x,aisle],[from,aisle],name+" · Flur");
        panel("right-"+i,[to,aisle],[end===span&&edges.last?end:end-55,aisle],name+" · Flur");
        if(top-base>2150)panel("head-"+i,[from,aisle],[to,aisle],name+" · Türsturz",base+2100);
      }
      if(!edges.last)partition("end",span,label+"Abschluss",doors.length);
      if(detail)contacts.push({point:at(span,edges.last?aisle:depth),y:base});
      if(!detail||!exterior)panel("back",[0,depth+55],[span,depth+55],label+"Rückwand");
    }
    check(metrics.rooms,"Keine passenden Raumstreifen. Grundfläche oder Muster ändern.");
    warnings.push("Grundrissvorentwurf mit Türöffnungen. Erschließung, Tragwerksanschlüsse und Rettungswege prüfen.");
  }
  function zone(key,label,system,points,base,top,properties={}) {
    check(!domains.has(key)&&top>base,"Zonenbezeichnung oder Höhe prüfen.");
    domains.add(key);
    zones.push({key,label,system,ring:points.map(plane),base:quant(base),top:quant(top),...properties});
  }
  // Post-and-transom infill. Partition ends take priority over the module
  // grid. A wider opaque connection piece carries the 110 mm wall finish.
  function curtain({key,group,ring,y,t,label,massive}){
    const [a,b,c,e]=ring;
    const start=mix(a,e,.5),end=mix(b,c,.5),span=hypot(...sub(end,start));
    const u=unit(sub(end,start)),v=[-u[1],u[0]];
    const opaque=massive?"masonry":"skin",endWidth=massive?350:50;
    if(span<2*endWidth+150){
      plate(key,group,ring,y,t,label,opaque,"wall",true);
      return;
    }
    const joints=[{x:0,r:endWidth}],hits=[],blind=[];
    for(const p of contacts){
      if(p.y<y-5||p.y>=y+t)continue;
      const delta=sub(p.point,start),x=dot(delta,u);
      if(abs(dot(delta,v))<(massive?180:100)&&x>0&&x<span)hits.push(x);
    }
    // Protect the sides of stairwells and lift shafts next to a facade.
    for(const p of plan){
      if((p.type!=="lift"&&p.type!=="stairs")||p.y<y-5||p.y>=y+t)continue;
      const corners=p.ring.map(q=>sub(q,start));
      if(min(...corners.map(q=>abs(dot(q,v))))>650)continue;
      const xs=corners.map(q=>dot(q,u));
      const l=min(...xs),h=max(...xs);
      if(l>=span||h<=0)continue;
      blind.push([l,h]);
    }
    for(const x of hits.sort((a,b)=>a-b)){
      const prev=joints.at(-1),r=massive?170:85;
      if(x-prev.x<prev.r+r+70){
        if(!prev.x)prev.r=max(prev.r,x+r);
        else blind.push([x-r,x+r]);
      }else if(span-x<endWidth+r+70)blind.push([x-r,x+r]);
      else joints.push({x,r});
    }
    joints.push({x:span,r:endWidth});
    const frame=[];
    for(let i=1;i<joints.length;i++){
      const lo=joints[i-1].x,hi=joints[i].x,n=ceil((hi-lo)/1500);
      frame.push(joints[i-1]);
      for(let j=1;j<n;j++)frame.push({x:lo+(hi-lo)*j/n,r:massive?120:25});
    }
    frame.push(joints.at(-1));
    const field=(id,lo,hi,base,top,m,name)=>{
      const point=(p,q,x)=>x<=0?p:x>=span?q:mix(p,q,(x-dot(sub(p,start),u))/dot(sub(q,p),u));
      const section=[point(a,b,lo),point(a,b,hi),point(e,c,hi),point(e,c,lo)];
      // Reduce the pane thickness independently of the face of the frame.
      if(m==="glass"){
        const [p,q,r,s]=section;
        const inset=massive?.44:.28;
        section.splice(0,4,mix(p,s,inset),mix(q,r,inset),mix(q,r,1-inset),mix(p,s,1-inset));
      }
      plate(key+"-"+id,group,section,base,top-base,label+" · "+name,m,"wall",true);
    };
    const low=skinStyle==="full"?50:skinStyle==="band"?1000:800,high=t-(skinStyle==="band"?450:200);
    field("sill",0,span,y,y+low,opaque,skinStyle==="full"?"Fußriegel":"Brüstung");
    field("head",0,span,y+high,y+t,opaque,massive?"Sturz":"Deckenrand");
    if(low>50)field("rail",0,span,y+low,y+low+50,"skin","Riegel");
    const bottom=y+low+(low>50?50:0);
    for(const [i,{x,r}] of frame.entries()){
      const l=max(0,x-r),h=min(span,x+r);
      field("post-"+i,l,h,bottom,y+high,opaque,massive?"Pfeiler":r>50?"Trennwandanschluss":"Pfosten");
      if(i){
        const prev=frame[i-1];
        const from=prev.x+prev.r;
        if(blind.some(([x,X])=>x<l&&X>from))
          field("panel-"+i,from,l,bottom,y+high,opaque,"Geschlossenes Feld");
        else field("pane-"+i,from,l,bottom,y+high,"glass","Glasfeld");
      }
    }
  }
  function emit(key,group,role,label,material,mesh,extra={},finished=false){
    if(!finished&&material==="glass"&&role==="wall"&&["sample","band"].includes(skinStyle)&&key!=="entry"){
      const levels=[...new Set(mesh.vertices.map(p=>p[1]))].sort((a,b)=>a-b);
      // Only split extrusions with a continuous bottom edge. A triangular
      // curtain panel has to be divided on its parent face, before meshing.
      if(mesh.vertices.length>=8&&levels[1]-levels[0]>1700&&
        (levels.length===2||key.startsWith("window-"))){
        const split=levels[0]+900;
        const cut=fn=>({...mesh,vertices:mesh.vertices.map(([x,y,z])=>[x,fn(y),z])});
        if(skinStyle==="band"){
          emit(key+"-sill",group,role,label+" · Brüstung","skin",cut(y=>min(y,split)));
        }else{
          emit(key+"-lower",group,role,label+" · Unterlicht","glass",cut(y=>min(y,split-70)));
          emit(key+"-rail",group,role,label+" · Riegel","skin",cut(y=>clamp(y,split-70,split)));
        }
        mesh=cut(y=>max(y,split));
      }
    }
    check(domains.has(group)&&!ids.has(key),"Bauteilzuordnung prüfen · "+key);
    ids.add(key);
    check(ids.size<=5000&&mesh.vertices.length<=8192&&mesh.faces.length<=8192,
      "Zu viele Bauteile oder Flächen. Muster vereinfachen oder aufteilen.");
    const pts=mesh.vertices.map(world);
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),zs=pts.map(p=>p[2]);
    const base=clamp(min(...ys),-20000,100000),h=quant(max(...ys)-base);
    check(h>0&&h<=120000&&min(...ys)>=-20000&&max(...ys)<=120000&&
      pts.every(p=>p.every(n=>Number.isFinite(n)&&abs(n)<1e10)),"Ungültige Abmessungen · "+label);
    const vertices=pts.map(([x,y,z])=>[x,quant(y-base),z]);
    const [material_ref,preview_color]=materials[material];
    const body={design:"box",role,label,material_ref,preview_color,
      center_mm:[(max(...xs)+min(...xs))/2,(max(...zs)+min(...zs))/2],
      width_mm:clamp(max(...xs)-min(...xs),10,100000),depth_mm:clamp(max(...zs)-min(...zs),10,100000),
      height_mm:h,preview_base_mm:base,radius_mm:0,turn_deg:0,sides:4,slope_mm:0,
      top_pct:100,twist_deg:0,shear_x_mm:0,shear_z_mm:0,mesh_mm:{vertices,faces:mesh.faces}};
    if(material==="glass"){
      body.opacity_pct=skinStyle==="full"?24:38;
      if(skinStyle==="full")body.preview_color="#65adb1";
    }
    if(role==="wall"&&["timber","steel","concrete","masonry","drywall"].includes(material))body.wallHatch=material;
    if(role==="area")body.opacity_pct=18;
    parts.push({key,zone:group,body,...extra});
  }
  function bar(key,group,label,kind,start,end,material,section,dependencies=[],across=[1,0,0]){
    const [width,depth]=section,dir=sub(end,start),length=hypot(...dir);
    check(length>=1,"Stab ohne Länge · "+key);
    const axis=unit(dir);
    // Vertical columns take their orientation from the parent frame.
    const side=hypot(axis[0],axis[2])<1e-12?across:unit(cross([0,1,0],axis));
    const U=mul(side,width/2),V=mul(cross(axis,side),depth/2);
    const cap=[sub(sub(start,U),V),sub(add(start,U),V),add(add(start,U),V),add(sub(start,U),V)];
    if(detail&&kind==="column")plan.push({type:"column",ring:cap.map(([x,,z])=>[x,z]),y:start[1],t:end[1]-start[1]});
    const member={a:world(start),b:world(end),width,depth,system:material};
    metrics.memberLength+=length/1000;
    metrics.memberEnvelopeVolume+=length*width*depth/1e9;
    const mesh=planFrame?.sections===2&&material==="steel"?steelProfile(start,U,V,dir):extrude(cap,dir);
    emit(key,group,kind,label,material,mesh,{member,dependencies});
  }
  function plate(key,group,ring,y,t,label,material="floor",role="slab",finished=false){
    if(detail&&interior!==true){
      const massive=material==="masonry"&&interior&&label!=="Anbauwand";
      if(!finished&&role==="wall"&&(material==="glass"||massive)&&ring.length===4&&t>1500&&key!=="entry"){
        curtains.push({key,group,ring,y,t,label,massive});return;
      }
      if(role==="wall"||role==="slab"&&!key.includes("-access-"))
        plan.push({type:role==="slab"?"deck":material==="glass"?"glass":"wall",ring,y,t});
    }
    emit(key,group,role,label,material,extrude(ring.map(q=>flat(q,y)),[0,t,0]),{},finished);
  }
  function wall(key,group,start,end,y,top,width,label,material="glass"){
    const [dx,dz]=unit(sub(end,start));
    const off=[-dz*width/2,dx*width/2];
    plate(key,group,[sub(start,off),sub(end,off),add(end,off),add(start,off)],y,top-y,label,material,"wall");
  }
  function form(key,label,ring,base,top,mesh,material="form",properties={}){
    zone(key,label,"form",ring,base,top,properties);
    emit(key,key,"body",label,material,mesh||extrude(ring.map(q=>flat(q,base)),[0,top-base,0]));
  }
  function done(stage="technical"){
    metrics.stage=stage;
    metrics.memberLength=quant(metrics.memberLength);
    metrics.memberEnvelopeVolume=round(metrics.memberEnvelopeVolume*1000)/1000;
    metrics.parts=parts.length;metrics.members=parts.filter(p=>p.member).length;
    if(stage==="technical")warnings.push("Entwurfsstand. Querschnitte, Lasten, Auflager, Verbindungen und Aussteifung sind fachlich zu prüfen.");
    return {parts,zones,warnings,metrics,...(plan.length?{plan}:{}),...(interior?{bands,stripIndices:fit.map(row=>row.index)}:{})};
  }
  return {L,D,closed,world,plane,zone,plan,detail,finishCurtains:()=>curtains.forEach(curtain),emit,bar,plate,wall,form,done,metrics,warnings,parts,zones,rooms,partitions,interior,skinStyle};
}

// Each panel point is a node. Members meet at explicit endpoints, never at
// incidental intersections of the displayed envelopes.
function truss(d,key,group,a,b,height,depth,material,supports=[],drop=t=>depth*.25*abs(2*t-1)){
  const profile=sections[material],length=hypot(...sub(a,b));
  const n=2*clamp(ceil(length/9000),2,5);
  const low=i=>flat(mix(a,b,i/n),height);
  const high=i=>flat(mix(a,b,i/n),height+depth-drop(i/n));
  const beam=(k,name,u,v,section,links=[])=>d.bar(key+"-"+k,group,name,"beam",u,v,material,profile[section],links);
  const seat=supports.length?d.parts.find(p=>p.key===supports[0]).member.width:0;
  const extension=flat(mul(unit(sub(b,a)),seat/2),0);
  for(let i=0;i<=n;i++){
    beam("post-"+i,"Binder · Pfosten",low(i),high(i),"web",i===0?supports.slice(0,1):i===n?supports.slice(1):[]);
    if(i===n)continue;
    beam("top-"+i,"Binder · Obergurt",high(i),high(i+1),"chord");
    const first=i===0,last=i+1===n;
    d.bar(key+"-bottom-"+i,group,"Binder · Untergurt","beam",
      first?sub(low(i),extension):low(i),last?add(low(n),extension):low(i+1),material,
      [max(seat,profile.chord[0]),profile.chord[1]],first?supports.slice(0,1):last?supports.slice(1):[]);
    beam("web-"+i,"Binder · Diagonale",i%2?low(i):high(i),i%2?high(i+1):low(i+1),"web");
  }
  return range(n+1).map(high);
}
function frame(d,key,group,a,b,base,height,material,width,depth,withBeam=true){
  const links=[key+"-left",key+"-right"];
  const across=unit(cross([0,1,0],flat(sub(b,a),0)));
  [a,b].forEach((p,i)=>d.bar(links[i],group,"Rahmenstütze","column",flat(p,base),flat(p,height),material,[width,width],[],across));
  if(withBeam){
    // The frame height is the bearing level (underside of the beam).
    const over=mul(unit(sub(b,a)),width/2),axis=height+depth/2;
    d.bar(key+"-beam",group,"Rahmenriegel","beam",flat(sub(a,over),axis),flat(add(b,over),axis),material,[width,depth],links);
  }
  return links;
}
// A horizontal ring has two through beams and two beams cut between them.
// The same joint works on a rotated rectangle. Keep the beam envelopes
// disjoint and cover the entire bearing at the corner posts.
function ringBeam(d,key,group,label,ring,soffit,material,columnWidth,links){
  const [web,depth]=sections[material].beam,width=max(columnWidth,web),axis=soffit-depth/2;
  for(let i=0;i<4;i++){
    const a=ring[i],b=ring[(i+1)%4],extension=mul(unit(sub(b,a)),(i%2?-1:1)*width/2);
    d.bar(key+i,group,label,"beam",flat(sub(a,extension),axis),flat(add(b,extension),axis),
      material,[width,depth],links(i));
  }
}
function inset(ring,offset){
  // Intersection of the two inward offset edge lines at a convex corner.
  return ring.map((q,i)=>{
    const u=unit(sub(ring[(i+1)%ring.length],q)),v=unit(sub(ring[(i+ring.length-1)%ring.length],q));
    const bisector=add(u,v);
    return add(q,mul(bisector,offset/abs(u[0]*v[1]-u[1]*v[0])));
  });
}
function axes(L,grid,shift=0,margin=300){
  const span=L-2*margin,n=max(2,round(span/grid));
  const xs=range(n+1).map(i=>margin+i*span/n);
  xs[1]+=shift;
  check(xs.every((x,i)=>!i||x-xs[i-1]>=800),"Die zweite Achse liegt zu nahe an der Nachbarachse.");
  return xs;
}
function binderDepth(span,material,H){
  const ratio={steel:12,timber:9,concrete:10}[material];
  return min(H*.36,max(1100,round(span/ratio)));
}
function hallForm(d,{params:p,H,alt,pattern}){
  const {L,D,closed}=d;
  const flip=closed.has(3)||alt&&!closed.has(1),z=v=>flip?D-v:v;
  const office=number(p.wingDepth??round(clamp(D*.26,4200,9000)),3600,D-6000,"Tiefe des Büroflügels in mm");
  const split=D-office,span=split-600,arch=pattern==="third",valley=pattern==="fourth";
  const fall=min(H*.12,span*(alt||arch||valley ? .075 : .045),900);
  const drop=t=>fall*(alt?1-t:arch?(2*t-1)**2:valley?1-abs(2*t-1):abs(2*t-1));
  const divisions=alt?1:arch?8:2;
  const roof=range(divisions+1).map(i=>[0,H-drop(i/divisions),z(split*i/divisions)]);
  const profile=[[0,0,z(0)],[0,0,z(split)],...roof.slice().reverse()];
  const inside=box(0,z(0),L,z(split)),wing=box(0,z(split),L,z(D));
  d.form("hall","Halle",inside,0,H,extrude(profile,[L,0,0]));
  d.form("office","Büroflügel",wing,0,H,undefined,"accent");
  return {flip,z,office,split,span,drop,roof,inside,wing};
}
function hall(d,{grid,system:s,roofSystem:r,params:p,rise,count,H,facade},layout){
  const {L,D,closed}=d;
  check(!closed.has(1)||!closed.has(3),"Halle · an beiden Längsseiten ist die Torzufahrt gesperrt.");
  const {flip,z,office,split,span,drop,roof,inside,wing}=layout;
  const wingSystem=system(p.wingSystem??s);
  const xs=axes(L,grid,number(p.axisShift??0,-12000,12000,"Achsversatz in mm"));
  const col=sections[s].column[0],height=binderDepth(span,r,H),chord=sections[r].chord;
  const pitch=max(...roof.slice(1).map(([,h,v],i)=>abs((h-roof[i][1])/(v-roof[i][2]))));
  const top=H-120-chord[1]*hypot(1,pitch)/2;
  const bearing=top-height,clear=bearing-chord[1]/2;
  const width=number(p.gateWidth??4000,1000,15000,"Torbreite in mm");
  const offset=number(p.gateOffset??round((xs[1]+xs[2])/2),0,L,"Tormitte in mm");
  const bay=xs.findIndex((x,i)=>i>0&&x>=offset);
  check(bay>0&&offset>xs[0],"Tor · Tormitte liegt außerhalb der Randachsen.");
  const left=offset-width/2,right=offset+width/2;
  const distance=min(left-xs[bay-1],xs[bay]-right)-col/2-80;
  const shortage=width+col+160-(xs[bay]-xs[bay-1]);
  check(shortage<=0,"Tor · Feld "+bay+" ist einschließlich Stützen und Randabstand um "+ceil(shortage)+" mm zu schmal.");
  check(distance>=0,"Tor · im Feld "+bay+" fehlen "+ceil(-distance)+" mm seitlicher Platz. Achse oder Tor versetzen.");
  // Use the same headroom as the default gate track in the facade model.
  // An explicit height is checked against the selected track by the comparison.
  const gateHeight=number(p.gateHeight??max(2200,min(4000,Math.floor(clear-550))),2200,clear-250,"Torhöhe in mm");
  d.zone("hall","Halle",s,inside,0,bearing);
  d.zone("clear","Stützenfreier Hallenraum",s,box(500,z(500),L-500,z(split-500)),0,clear,{keepClear:true});
  d.zone("office","Büroflügel",wingSystem,wing,0,H,{levels:count,rise});
  d.zone("roof","Dachtragwerk",r,inside,clear,H);
  d.zone("gate","Tor und Zufahrt",s,box(left,z(0),right,z(2500)),0,gateHeight,{keepClear:true});
  d.plate("hall-floor","hall",inside,0,150,"Hallensohle");
  if(facade){
    d.wall("gate","gate",[left,z(60)],[right,z(60)],150,gateHeight,120,"Hallentor","steel");
    const eaves=H-drop(0)-120;
    d.wall("front-left","hall",[120,z(60)],[left,z(60)],150,eaves,120,"Hallenwand links","skin");
    d.wall("front-right","hall",[right,z(60)],[L-120,z(60)],150,eaves,120,"Hallenwand rechts","skin");
    d.wall("front-head","hall",[left,z(60)],[right,z(60)],gateHeight,eaves,120,"Torsturz","skin");
    d.wall("divider","office",[0,z(split+50)],[L,z(split+50)],0,H-200,100,"Trennung Büro · Halle","concrete");
  }
  let previous;
  xs.forEach((x,i)=>{
    const a=[x,z(300)],b=[x,z(split-300)];
    const supports=frame(d,"frame-"+i,"hall",a,b,0,clear,s,col,col,false);
    const high=truss(d,"truss-"+i,"roof",a,b,bearing,height,r,supports,t=>drop((300+span*t)/split));
    if(previous)high.forEach((p,k)=>d.bar("rail-"+i+"-"+k,"roof","Längsriegel","beam",
      add(previous[k],[chord[0]/2,0,0]),sub(p,[chord[0]/2,0,0]),r,sections[r].web));
    previous=high;
    const section=sections[wingSystem];
    const width=max(section.column[0],section.beam[0]),depth=section.beam[1];
    for(let k=0;k<count;k++){
      const top=(k+1)*rise-(k===count-1?200:0)-depth/2;
      const links=["office-column-"+i+(k?"-"+k:""),"office-inner-"+i+"-"+k];
      const nodes=[z(D-360),z(split+360)];
      nodes.forEach((v,j)=>{
        d.bar(links[j],"office","Bürostütze","column",[x,k*rise+180,v],[x,top-depth/2,v],wingSystem,section.column);
        if(i)d.bar("office-rail-"+i+"-"+k+"-"+j,"office","Büro · Längsträger","beam",
          [xs[i-1]+width/2,top,v],[x-width/2,top,v],wingSystem,[width,depth]);
      });
      d.bar("office-beam-"+i+"-"+k,"office","Büro · Querträger","beam",
        [x,top,z(D-360+width/2)],[x,top,z(split+360-width/2)],wingSystem,[width,depth],links);
    }
  });
  if(facade){
    const roofPoint=(x,i)=>add(roof[i],[x,-120,0]);
    for(let k=0;k<roof.length-1;k++)d.emit("roof-"+k,"roof","roof","Hallendach","skin",extrude(
      [roofPoint(0,k),roofPoint(L,k),roofPoint(L,k+1),roofPoint(0,k+1)],[0,120,0]));
    for(const [x,side] of [[0,2],[L-120,0]]){
      const end=[[x,150,z(0)],[x,150,z(split)],...roof.map((_,i)=>roofPoint(x,i)).reverse()];
      d.emit("end-"+side,"hall","wall","Giebel",closed.has(side)?"concrete":"skin",extrude(end,[120,0,0]));
    }
  }
  for(let i=0;i<count;i++){
    const y=i*rise,head=y+rise-(i===count-1?200:0);
    const at=(u,v)=>[u,z(split+v)];
    const core=d.detail&&d.interior&&count>1?accessLayout(L,office,rise,xs[1]-xs[0]):null;
    accessDeck(d,"office-slab-"+i,"office",box(80,z(split+100),L-80,z(D-80)),at,core,y,180,"Bürodecke "+(i+1));
    if(core&&d.interior!==true)access(d,"office-"+i,"office",at,core,y,rise,180,i,i===count-1);
    const start=core?core.start+core.width+120:600;
    d.rooms("office",L-start-600,office-(d.detail?280:850),(u,v)=>at(start+u,200+v),y+180,head-sections[wingSystem].beam[1],true);
    if(!facade)continue;
    d.wall("office-front-"+i,"office",[0,z(D-40)],[L,z(D-40)],y,head,80,
      "Bürofassade "+(i+1),closed.has(flip?3:1)?"concrete":"glass");
    for(const [x,side] of [[40,2],[L-40,0]])d.wall("office-end-"+i+"-"+side,"office",
      [x,z(split+100)],[x,z(D-80)],y,head,80,"Büroabschluss",closed.has(side)?"concrete":wingSystem);
    if(!d.interior)for(let k=2;k<xs.length-1;k+=2)d.wall("office-bay-"+i+"-"+k,"office",
      [xs[k],z(split+1400)],[xs[k],z(D-360-sections[wingSystem].column[0]/2)],y+180,
      head-sections[wingSystem].beam[1],110,"Bürotrennwand","floor");
  }
  d.plate("office-roof","office",wing,H-200,200,"Bürodach","concrete","roof");
  const near=xs.length-2;
  for(const i of [0,1])d.bar("brace-"+i,"hall","Kreuzverband","beam",
    [xs[near+i],150,z(split-300)],[xs[near+1-i],bearing,z(split-300)],s,sections[s].web);
  Object.assign(d.metrics,{axes:xs.map(quant),gateWidth:width,gateOffset:quant(offset),gateHeight:quant(gateHeight),
    clearHeight:quant(clear),span:quant(span),officeFloors:count,officeArea:quant(office*L*count/1e6)});
  if(height>=H*.36)d.warnings.push("Hallenspannweite und verfügbare Binderhöhe im Schnitt prüfen.");
  d.warnings.push("Büroerschließung, Brandschutz und Torzufahrt bleiben zu planen.");
}

// The active controls overlay one entry of a 1-based JSON object. Older
// recipes only contain the controls. Never discard edits on a smaller ring.
function indexedEdits(p,kind,count,initial,fields,title){
  const saved=p[kind+"Edits"]??{};
  check(typeof saved==="object"&&!Array.isArray(saved),"Einzeländerungen für "+title+" prüfen.");
  for(const [key,value] of Object.entries(saved)){
    check(/^[1-9]\d?$/.test(key)&&+key<=count,
      title+" "+key+" · Einzeländerung liegt außerhalb der gewählten Anzahl ("+count+").");
    check(value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).every(k=>fields.includes(k)),
      title+" "+key+" · Ungültige Einzeländerung.");
  }
  const selected=integer(p[kind+"Index"]??initial,1,count,title);
  const edits=range(count).map(i=>({...saved[i+1]}));
  for(const k of fields)if(Object.hasOwn(p,k))edits[selected-1][k]=p[k];
  return edits;
}

// A continuous height field on a multiply connected domain. Rectangles tile
// the two strips with three and four courtyards. Their common seam is divided
// into a multiple of twelve intervals, so there are no T junctions. Analytical
// controls are independent of both the display and the study discretisation.
function landscape(L,D,p,pattern="standard",single=false){
  const edits=indexedEdits(p,"court",single?1:7,single?1:3,["courtX","courtZ","radiusX","radiusZ"],"Hof");
  const amp=number(p.amplitude??(single?0:800),0,10000,"Anhebung in mm");
  const cells=[];
  for(let row=0;row<(single?1:2);row++){
    const n=single?1:pattern==="third"?4-row:row+3,b=D/(single?1:2),w=L/n;
    for(let i=0;i<n;i++){
      const id=cells.length+1,edit=edits[id-1];
      const rx=edit.radiusX!=null?number(edit.radiusX,100,L,"Hofradius X"):w*(.18+(id%3)*.035);
      const rz=edit.radiusZ!=null?number(edit.radiusZ,100,D,"Hofradius Z"):b*(.19+((id+1)%3)*.027);
      const x=w*(i+.5)+number(edit.courtX??0,-L,L,"Hofversatz X");
      const z=b*(row+.5)+number(edit.courtZ??0,-D,D,"Hofversatz Z");
      const clearance=min(x-i*w-rx,(i+1)*w-x-rx,z-row*b-rz,(row+1)*b-z-rz);
      const web=number(p.minWeb??min(900,.1*min(w,b)),50,5000,"Mindeststeg in mm");
      check(clearance>=web,"Hof "+id+" · Steg zur Feldgrenze um "+ceil(web-clearance)+" mm zu schmal.");
      cells.push({id,x,z,rx,rz,x0:i*w,z0:row*b,w,b,n});
    }
  }
  function height(x,z){
    const u=x/L,v=z/D;
    if(pattern==="alternate")return amp*sin(PI*(u*2+v*.45))**2*sin(PI*u);
    if(pattern==="third"){
      // Each court has its own dome. Both the height and slope decay to
      // zero along the shared edges of the seven roof bays.
      const {x0,z0,w,b}=cells.find(c=>x<=c.x0+c.w+.01&&z<=c.z0+c.b+.01)||cells.at(-1);
      return amp*(sin(PI*(x-x0)/w)*sin(PI*(z-z0)/b))**2;
    }
    if(pattern==="fourth"){
      const ramp=x=>.5+.5*sin(PI*clamp(x,-.5,.5));
      return amp*(.45*ramp((v-.25)*6)+.55*ramp((v-.75)*6))*(.8+.2*cos(2*PI*u));
    }
    return amp*sin(2*PI*u)**2*(.68+.32*cos(PI*(v-.5)));
  }
  function surface(steps=2,bands=3){
    const vertices=[],faces=[],holes=[],map=new Map(),edges=new Map();
    const vertex=q=>{
      const key=q.map(n=>round(n*1e5)).join(",");
      if(!map.has(key))map.set(key,vertices.push(flat(q,height(...q)))-1);
      return map.get(key);
    };
    function triangle(a,b,c){
      faces.push([a,b,c]);
      for(const [i,j] of [[a,b],[b,c],[c,a]])if(!edges.delete(j+"-"+i))edges.set(i+"-"+j,[i,j]);
    }
    for(const {x,z,rx,rz,x0,z0,w,b,n} of cells){
      const rect=box(x0,z0,x0+w,z0+b);
      const outer=rect.flatMap((p,i)=>{
        const segments=steps*(i%2?4:12/n);
        return range(segments).map(k=>mix(p,rect[(i+1)%4],k/segments));
      });
      const hole=outer.map(([u,v])=>{
        const r=hypot((u-x)/rx,(v-z)/rz);
        return [x+(u-x)/r,z+(v-z)/r];
      });
      holes.push(hole);
      let prev=hole.map(vertex);
      for(let j=1;j<=bands;j++){
        const next=hole.map((q,k)=>vertex(mix(q,outer[k],j/bands)));
        for(let i=0;i<prev.length;i++){
          const k=(i+1)%prev.length;
          triangle(prev[i],next[i],next[k]);triangle(prev[i],next[k],prev[k]);
        }
        prev=next;
      }
    }
    return {vertices,faces,holes,edges:[...edges.values()]};
  }
  return {surface,cells,height,amp,area:L*D-cells.reduce((s,c)=>s+PI*c.rx*c.rz,0)};
}
function shell(surface,y,t) {
  const {vertices,faces,edges}=surface,n=vertices.length;
  return {vertices:[y,y+t].flatMap(h=>vertices.map(([x,v,z])=>[x,v+h,z])),
    faces:[...faces,...faces.map(([a,b,c])=>[n+c,n+b,n+a]),...edges.map(([a,b])=>[b,a,a+n,b+n])]};
}
// Closed ring of panels with a constant vertical depth. The bottom and top
// follow exactly the same sampled curve as their adjacent shell.
function band(path,outer,base,top,projectBoth=false) {
  const vertices=[],faces=[],n=path.length*4;
  path.forEach((p,i)=>{
    const q=outer[i],a=4*i,b=(a+4)%n;
    const sample=projectBoth?q:p;
    vertices.push(flat(p,base(p,i)),flat(q,base(sample,i)),flat(q,top(sample,i)),flat(p,top(p,i)));
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      faces.push([a+j,b+j,b+k],[a+j,b+k,a+k]);
    }
  });
  // An outer facade and a courtyard have opposite material sides. Determine
  // the outward orientation locally, before translation to survey coordinates.
  const o=vertices[0],local=vertices.map(p=>sub(p,o));
  if(faces.reduce((sum,[a,b,c])=>sum+dot(local[a],cross(local[b],local[c])),0)<0)
    faces.forEach(f=>f.reverse());
  return {vertices,faces};
}
// Evaluation on the actual triangulated slab, rather than a second
// evaluation of the analytical wave between its mesh vertices.
function meshElevation(mesh,[x,z]){
  for(const [a,b,c] of mesh.faces){
    const [u,y,v]=mesh.vertices[a],B=mesh.vertices[b],C=mesh.vertices[c];
    const dx=B[0]-u,dz=B[2]-v,ex=C[0]-u,ez=C[2]-v,det=dx*ez-ex*dz;
    const s=((x-u)*ez-(z-v)*ex)/det,t=(dx*(z-v)-dz*(x-u))/det;
    if(s>=-1e-8&&t>=-1e-8&&s+t<=1+1e-8)return y+s*(B[1]-y)+t*(C[1]-y);
  }
  throw Error("Hofrand außerhalb der Bodenlandschaft. Stegbreite vergrößern.");
}
function learningPlan(d,p,pattern){
  check(p.campus==null||typeof p.campus==="boolean","Campusauswahl prüfen.");
  const {D}=d,L=p.campus?d.L*.7:d.L;
  const model=landscape(L,D,p,pattern),site=box(0,0,L,D),annexes=[];
  if(p.campus){
    annexes.push(["lab","Laborhaus",box(L+d.L*.07,0,d.L,D*.39)],
      ["library","Bibliothek",box(L+d.L*.1,D*.56,d.L,D)]);
  }
  return {L,D,model,site,annexes};
}
function universityForm(d,{params:p,H,pattern}){
  const plan=learningPlan(d,p,pattern),{model,site,annexes}=plan;
  const mesh=model.surface(),thickness=H-model.amp;
  check(thickness>500,"Die Anhebung überschreitet die Gebäudehöhe.");
  d.form("landscape","Lernlandschaft",site,0,H,shell(mesh,0,thickness),"form",
    {holes:mesh.holes.map(ring=>ring.map(d.plane))});
  for(const [key,name,ring] of annexes)d.form(key,name,ring,0,H,undefined,"accent");
  Object.assign(d.metrics,{courts:model.cells.length,area:quant(model.area/1e6)});
  return {...plan,mesh};
}
function campus(d,annexes,H,s,r,facade){
  for(const [key,name,ring] of annexes){
    d.zone(key,name,s,ring,0,H);
    d.plate(key+"-base",key,ring,0,180,name+" · Bodenplatte");
    d.plate(key+"-roof",key,ring,H-200,200,name+" · Dach",r,"roof");
    const axes=inset(ring,320),soffit=H-200,head=soffit-sections[r].beam[1];
    const [[x,z],,[X,Z]]=ring;
    if(d.detail)d.rooms(key,Z-z-1200,X-x-665,(u,v)=>[x+600+v,z+600+u],180,head,true);
    else d.rooms(key,X-x-1200,Z-z-1200,(u,v)=>[x+600+u,z+600+v],180,head);
    const post=i=>key+"-column-"+i;
    ringBeam(d,key+"-beam-",key,name+" · Riegel",axes,soffit,r,sections[s].column[0],
      i=>[post(i),post((i+1)%4)]);
    const glass=inset(ring,65);
    for(let i=0;i<4;i++){
      const a=axes[i],next=(i+1)%4;
      d.bar(post(i),key,name+" · Stütze","column",flat(a,180),flat(a,head),s,sections[s].column);
      if(facade)d.plate(key+"-front-"+i,key,[ring[i],ring[next],glass[next],glass[i]],180,soffit-180,
        name+" · Fassade",i%2?"glass":s,"wall");
    }
  }
  if(annexes.length)d.warnings.push("Wege zwischen Lernlandschaft, Labor und Bibliothek prüfen.");
}
function university(d,{H,system:s,roofSystem:r,facade},layout,manual=null){
  const {L,D,model,mesh,site,annexes}=layout,base=manual?.base??0,t=manual?.t??260;
  const canopy=H-model.amp-190;
  if(!manual)check(canopy-t>=2400,"Unter dem Dach bleiben weniger als 2,40 m Entwurfshöhe. Anhebung verringern.");
  d.zone("landscape","Lernlandschaft","concrete",site,base,base+t+model.amp,
    {holes:mesh.holes.map(ring=>ring.map(d.plane)),verticalThickness:t});
  d.emit("landscape","landscape","slab","Bodenlandschaft","concrete",shell(mesh,base,t));
  const projected=L*D-mesh.holes.reduce((total,h)=>total+area(h),0);
  Object.assign(d.metrics,{courts:model.cells.length,area:quant(model.area/1e6),meshArea:quant(projected/1e6),
    verticalThickness:t});
  if(manual)return;
  campus(d,annexes,H,s,r,facade);
  d.zone("canopy","Dach über den Höfen","concrete",site,canopy,H,{verticalThickness:190});
  d.emit("canopy","canopy","roof","Wellendach","concrete",shell(mesh,canopy,190));
  d.zone("perimeter","Randstützen",s,site,t,H);
  const y=q=>meshElevation(mesh,q);
  function glassBand(key,zone,name,mesh){
    if(!d.detail||d.interior===true)return d.emit(key,zone,"wall",name,"glass",mesh);
    const pts=mesh.vertices;
    for(let i=0;i<pts.length;i+=4){
      const j=(i+4)%pts.length;
      facadeRun(d,key+"-"+i/4,zone,name,pts.slice(i,i+4),pts.slice(j,j+4));
    }
  }
  if(d.detail)d.plan.push({type:"deck",ring:site,y:0});
  mesh.holes.forEach((hole,i)=>{
    const {id,x,z,rx,rz}=model.cells[i],key="court-"+id;
    d.zone(key,"Lichthof "+id,s,hole,0,H,{keepClear:true,center:d.plane([x,z]),radii:[rx,rz].map(quant)});
    const offset=r=>hole.map(q=>add(q,mul(unit(sub(q,[x,z])),r)));
    const outer=offset(60),back=offset(360);
    if(facade)glassBand(key+"-glass",key,"Hof "+id+" · Glasband",band(hole,outer,q=>y(q)+t,q=>y(q)+canopy));
    // At a support the rim has a level bearing face. Flatten only the
    // adjacent stations. The upper edge still follows the roof mesh.
    const lower=outer.map((q,j)=>min(y(q),y(back[j]))+canopy-180);
    const posts=[];
    for(let k=0;k<4;k++){
      const target=[x+rx*cos(k*PI/2),z+rz*sin(k*PI/2)];
      const distance=p=>hypot(...sub(p,target));
      const j=hole.reduce((best,p,n)=>distance(p)<distance(hole[best])?n:best,0);
      const neighbours=[(j+hole.length-1)%hole.length,j,(j+1)%hole.length];
      const head=min(...neighbours.map(n=>lower[n]));
      neighbours.forEach(n=>{lower[n]=head});
      posts.push({j,q:mix(outer[j],back[j],.5)});
    }
    d.emit(key+"-rim",key,"beam","Hof "+id+" · Randprofil",s,
      band(outer,back,(_,j)=>lower[j],q=>y(q)+canopy,true));
    posts.forEach(({j,q},k)=>d.bar(key+"-post-"+k,"perimeter","Hofstütze "+id,"column",
      flat(q,y(q)+t),flat(q,lower[j]),s,[180,180]));
  });
  d.zone("entry","Zugang",s,box(L*.5-1000,0,L*.5+1000,1200),0,canopy,{fixed:true});
  if(facade){
    const perimeter=site.flatMap((a,i)=>{
      const count=i%2?16:24;
      return range(count).map(j=>mix(a,site[(i+1)%4],j/count));
    });
    glassBand("outer-glass","perimeter","Außenfassade",band(perimeter,
      perimeter.map(([x,z])=>[60+x*(1-120/L),60+z*(1-120/D)]),q=>y(q)+t,q=>y(q)+canopy));
    d.wall("entry","entry",[L*.5-1000,120],[L*.5+1000,120],t,t+2200,90,"Zugang · Schiebetür","glass");
  }
  d.metrics.clearHeight=quant(canopy-t);
  d.warnings.push("Schalendicke ist vertikal gemessen. Neigungen, Durchgangshöhen, Entwässerung und Schalenstatik sind offen.");
}
function studyMesh({path,depth,params={},pattern="standard",resolution=1}){
  const d=drawing({path,depth});
  const {vertices,faces}=learningPlan(d,params,pattern).model.surface(
    integer(resolution,1,3,"Netzauflösung"),2*resolution);
  return {vertices:vertices.map(d.world),faces,unit:"mm",analysis:"open"};
}

function cultureForm(d,{params:p,H,grid,alt,pattern}){
  const {L,D}=d,front=D*.24,rear=D*.82,split=L*.56;
  const fold=number(p.fold??1000,0,min(6000,front-650),"Faltentiefe am Foyer in mm");
  const crystal=pattern==="third",wave=pattern==="fourth",sculpted=crystal||wave;
  const unit=crystal?6:12,n=unit*max(1,round((L-840)/(unit*grid)));
  const xs=sculpted?range(n+1).map(i=>420+(L-840)*i/n):axes(L,grid,0,420);
  const heights=xs.map((_,i)=>{
    const t=i/n;
    if(crystal){
      const bay=min(2,floor(t*3)),peak=[.91,1,.84][bay];
      return H*(.71+(peak-.71)*(1-abs(6*t-2*bay-1)));
    }
    return wave?H*(.78+.22*sin(t*2*PI)**2):H;
  });
  const foot=x=>[x,200,300],tip=(x,i)=>[x,heights[i]-200,300+(i%2?fold:0)];
  const layout={front,rear,split,fold,xs,foot,tip,heights,sculpted};
  if(sculpted){
    // Break the longitudinal section into three faceted volumes or one
    // continuous wave. The same stations set every truss and roof panel.
    const groups=crystal?3:1;
    for(let k=0;k<groups;k++){
      const first=k*n/groups,last=(k+1)*n/groups;
      const strips=range(last-first+1).map(j=>{
        const i=j+first,x=i===0?0:i===n?L:xs[i];
        return [[x,0,300],[x,0,D],[x,heights[i],D],[x,heights[i],tip(x,i)[2]]];
      });
      d.form("hall-"+k,crystal?"Kristall "+(k+1):"Wellenhalle",box(strips[0][0][0],300,strips.at(-1)[0][0],D),
        0,max(...heights.slice(first,last+1)),loft(strips),k%2?"accent":"form");
    }
    return layout;
  }
  const left=alt?front+min(1600,D*.075):front;
  const main=[[0,front],[split,left],[split,rear-(left-front)],[0,rear]];
  d.form("audience",alt?"Fächersaal":"Konzertsaal",main,0,H);
  d.form("stage","Veranstaltungshalle",box(split,front,L,rear),0,H,undefined,"accent");
  d.form("service","Backstage",box(0,rear,L,D),0,H,undefined,"plinth");
  const strips=[0,...xs,L].map((x,i)=>[[x,0,300],[x,0,front],[x,H,front],[x,H,tip(x,clamp(i-1,0,xs.length-1))[2]]]);
  // The axis is X. Reorient the caps of the foyer so the first points outward.
  const foyer=loft(strips);
  if(cross(sub(strips[0][1],strips[0][0]),sub(strips[0][2],strips[0][0]))[0]>0)foyer.faces.forEach(f=>f.reverse());
  d.form("foyer","Gefaltetes Foyer",box(0,300,L,front),0,H,foyer,"accent");
  return {...layout,main};
}
function culture(d,{params:p,H,system:s,roofSystem:r,alt,facade},layout){
  const {L,D}=d,{front,rear,split,fold,xs,foot,tip,main,heights,sculpted}=layout;
  check(p.open==null||typeof p.open==="boolean","Zustand der Trennwand prüfen.");
  const depth=binderDepth(rear-front,r,min(...heights)),chord=sections[r].chord;
  const clear=min(...heights)-200-depth-chord[1];
  const hall=box(0,0,L,D),opening=(rear-front)*.56,edge=front+500;
  const fanAt=x=>alt&&x<split?(main[1][1]-front)*x/split:0;
  const side=(x,far=false)=>[x,far?rear-fanAt(x)-400:front+fanAt(x)+400];
  const audience=alt?[side(1100),side(split-800),side(split-800,true),side(1100,true)]:
    box(1100,front+400,split-800,rear-400);
  d.zone("audience",alt?"Fächersaal":"Konzertsaal",s,audience,0,clear,{keepClear:true});
  d.zone("stage","Bühne und Veranstaltungshalle",s,box(split+800,front+400,L-800,rear-400),0,clear,{keepClear:true});
  d.zone("foyer","Foyer",s,box(0,0,L,front),0,H);
  d.zone("service","Lieferweg · Backstage",s,box(0,rear+350,L,D-200),0,clear,{keepClear:true});
  d.zone("partition","Mobile Trennung",s,box(split-400,edge,split+400,edge+opening),0,clear,{open:!!p.open});
  d.zone("pocket","Parktasche",s,box(split-500,edge+opening,split+500,rear-400),0,clear);
  d.zone("roof","Saalbinder",r,hall,clear,H);
  d.plate("base","audience",hall,0,200,"Kulturbau · Boden");
  d.rooms("foyer",L-2200,front-1600,(u,v)=>[1100+u,front-250-v],200,min(clear,H-500));
  if(alt&&facade)for(const edge of [0,2]){
    const shift=[0,edge===0?300:-300];
    d.wall("acoustic-"+edge,"audience",add(mix(main[edge],main[edge+1],.025),shift),
      add(mix(main[edge],main[edge+1],.975),shift),200,clear,150,"Saalflanke","timber");
  }
  d.plate("stage","stage",box(split+1500,front+1000,split+L*.19,rear-1000),200,600,"Podium","timber");
  const rows=clamp(floor((split-4200)/1000),4,14);
  for(let i=0;i<rows;i++){
    const a=1200+i*(split-4400)/rows,b=1200+(i+1)*(split-4400)/rows;
    const width=x=>alt?650+x/split*(main[1][1]-front):900;
    d.plate("row-"+i,"audience",[[a,front+width(a)],[b,front+width(b)],[b,rear-width(b)],[a,rear-width(a)]],
      200,(rows-i)*130,"Saalstufe "+(i+1),"timber");
  }
  if(facade)for(let i=0;i<4;i++){
    const x=p.open?split+(i-1.5)*155:split,z=p.open?edge+opening:edge+opening*i/4;
    d.wall("partition-"+i,"partition",[x,z],[x,z+opening/4],200,clear,140,"Akustikelement "+(i+1),"timber");
  }
  if(facade){
    d.wall("stage-wall","stage",[200,rear+260],[L-200,rear+260],200,clear,140,"Bühnenrückwand","concrete");
    if(!sculpted)d.wall("service-wall","service",[0,D-100],[L,D-100],200,H-200,200,"Technikrückwand","concrete");
  }
  const col=sections[s].column[0];
  let previous,previousPost;
  for(const [i,x] of xs.entries()){
    const soffit=heights[i]-200,seat=soffit-depth-chord[1];
    const fan=fanAt(x);
    const a=[x,front+fan],b=[x,rear-fan];
    const supports=frame(d,"frame-"+i,"roof",a,b,200,seat,s,col,col,false);
    const high=truss(d,"truss-"+i,"roof",a,b,seat+chord[1]/2,depth,r,supports,()=>0);
    if(previous)high.forEach((v,j)=>d.bar("rail-"+i+"-"+j,"roof","Dachpfette","beam",
      mix(previous[0],previous.at(-1),j/(high.length-1)),v,r,sections[r].web));
    previous=high;
    d.bar("rear-"+i,"roof","Kragarm Backstage","beam",[x,soffit-90,b[1]],[x,soffit-90,D-200],r,[col,180]);
    // Keep bearing planes horizontal. The folded glazing moves independently
    // of the vertical columns and its upper edge meets the roof soffit.
    const clearance=fold*(i%2?1:col/2/(xs[1]-xs[0])),z=min(front-col-100,300+clearance+100);
    const post="inclined-"+i,ends=[[x,200,z+col/2],[x,soffit-180,z+col/2]];
    d.bar(post,"foyer","Foyerstütze","column",...ends,s,[col,col]);
    d.bar("cantilever-"+i,"roof","Foyerträger","beam",[x,soffit-90,z],[x,soffit-90,a[1]],r,[col,180],[post]);
    if(i&&sculpted)d.bar("foyer-brace-"+i,"foyer","Foyerdiagonale","beam",
      previousPost[1-i%2],ends[i%2],s,sections[s].chord);
    previousPost=ends;
    if(!i||!facade)continue;
    const prev=xs[i-1];
    const vertices=[foot(prev),foot(x),tip(x,i),tip(prev,i-1)];
    for(let j=0;j<2;j++){
      const face=(i%2?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]])[j].map(k=>vertices[k]);
      d.emit("facet-"+i+"-"+j,"foyer","wall","Faltung "+i+"."+(j+1),j===i%2?"glass":"skin",
        extrude(face,[0,0,80]));
    }
    const back=sculpted?D:front;
    d.emit("canopy-"+i,"roof","roof",sculpted?"Saalüberdachung":"Foyerdach","skin",extrude(
      [tip(prev,i-1),tip(x,i),[x,soffit,back],[prev,heights[i-1]-200,back]],[0,200,0]));
    if(sculpted)d.emit("service-wall-"+i,"service","wall","Technikrückwand","concrete",extrude(
      [[prev,200,D],[x,200,D],[x,soffit,D],[prev,heights[i-1]-200,D]],[0,0,-200]));
  }
  // Continue the folded profile to both gables. Each side closes the
  // foyer, the hall and the backstage wing with one continuous return.
  if(facade)for(const [id,x,i,sign] of [[0,0,0,1],[1,L,xs.length-1,-1]]){
    const soffit=heights[i]-200;
    const u=x+sign*200,edge=xs[i],z=tip(x,i)[2];
    const side=[foot(x),[x,200,D-200],[x,soffit,D-200],tip(x,i)];
    d.emit("end-"+id,"audience","wall","Saalabschluss","concrete",extrude(side,[sign*200,0,0]));
    d.emit("return-"+id,"foyer","wall","Foyerabschluss","glass",
      extrude([foot(u),foot(edge),tip(edge,i),tip(u,i)],[0,0,80]));
    d.plate("eave-"+id,"roof",box(x,z,edge,sculpted?D:front),soffit,200,"Foyer · Randfeld","skin","roof");
  }
  if(facade&&!sculpted)d.plate("roof","roof",box(0,front,L,D),H-200,200,"Hallendach","skin","roof");
  Object.assign(d.metrics,{opening:quant(p.open?opening:0),clearHeight:quant(clear),fold,rows});
  d.warnings.push("Akustik, Personenströme, Sichtlinien und Bewegungsraum der Trennwand sind offen.");
}

function conservatoryForm(d,{grid,H,alt,pattern}){
  const {L,D}=d,z0=0,z1=D;
  const xs=axes(L,min(grid,3000),0,100),peak=H-40,eaves=peak-min(1800,max(150,peak-2440),D*.15);
  const bays=alt?1:pattern==="third"?8:pattern==="fourth"?4:2;
  const profile=range(bays+1).map(i=>{
    const t=i/bays,factor=pattern==="third"?1-(2*t-1)**2:i%2;
    return [t*D,eaves+(peak-eaves)*factor];
  });
  const outline=[[0,0,z0],[0,0,z1],...profile.slice().reverse().map(([z,h])=>[0,h+40,z])];
  d.form("frame","Wintergarten",box(0,0,L,D),0,H,extrude(outline,[L,0,0]));
  return {z0,z1,xs,peak,eaves,profile};
}
function conservatory(d,{system:s,roofSystem:r,H,facade,pattern},layout){
  const {L,D}=d,{z0,z1,xs,peak,eaves,profile}=layout;
  d.zone("frame","Wintergarten",s,box(0,0,L,D),0,peak);
  d.zone("roof","Dachtragwerk",r,box(0,0,L,D),eaves-360,H);
  const node=(x,[z,h])=>[x,h,z];
  const spans=profile.slice(1).map(([z,h],i)=>{
    const [u,y]=profile[i],slope=(h-y)/(z-u),drop=180*hypot(1,slope);
    return {start:u,end:z,drop,slope,roof:q=>y+slope*(q-u)};
  });
  const roof=z=>spans.find(p=>z<=p.end).roof(z);
  // Use the lower of the adjacent rafter soffits across each 100 mm bearing.
  const support=z=>min(...spans.filter(p=>p.start<=z+50&&p.end>=z-50).map(p=>
    p.roof(clamp(z+(p.slope>0?-50:50),p.start,p.end))-p.drop));
  const seat=z=>support(z)-120;
  d.plate("base","frame",box(0,0,L,D),0,120,"Sockel");
  if(d.detail)d.rooms("frame",L-900,D-384,(u,v)=>[450+u,350+v],120,eaves-350,true);
  else d.rooms("frame",L-900,(pattern==="fourth"?D/2:D)-800,(u,v)=>[450+u,350+v],120,eaves-350);
  for(const [i,x] of xs.entries()){
    const left=i===1?40:xs[i-1],right=i===xs.length-1?L-40:x;
    const columns=pattern==="fourth"?[100,D-100,D/2]:[100,D-100];
    for(const [j,z] of columns.entries()){
      d.bar("post-"+i+"-"+j,"frame","Pfosten","column",[x,120,z],[x,seat(z),z],s,[100,100]);
      if(i&&facade&&j<2){
        const a=j?D-34:0,b=a+34;
        const pane=[[left,120,a],[left,120,b],[left,roof(b),b],[left,roof(a),a]];
        if(d.detail)d.wall("window-"+i+"-"+j,"frame",[left,a+17],[right,a+17],120,min(roof(a),roof(b)),34,"Wintergarten");
        else d.emit("window-"+i+"-"+j,"frame","wall","Glasfeld","glass",extrude(pane,[right-left,0,0]));
      }
    }
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j];
      const {drop,slope}=spans[j-1],gap=90*abs(slope)/hypot(1,slope);
      const axis=z=>[x,roof(z)-drop/2,z];
      d.bar("rafter-"+i+"-"+j,"roof","Sparren","beam",
        axis(j===1?100:a[0]+gap),axis(j===profile.length-1?D-100:b[0]-gap),r,[100,180]);
      if(i&&facade){
        const q=i===1?0:left,u=i===xs.length-1?L:right;
        const panel=[node(q,a),node(u,a),node(u,b),node(q,b)];
        d.emit("panel-"+i+"-"+j,"roof","roof","Glasdachfeld","glass",extrude(panel,[0,40,0]));
      }
    }
  }
  for(const [i,[end]] of profile.entries()){
    const z=clamp(end,100,D-100),axis=support(z)-60;
    d.bar("rail-"+i,"roof","Pfette","beam",[50,axis,z],[L-50,axis,z],r,[100,120]);
  }
  if(facade)for(const [i,x] of [0,L-40].entries()){
    const end=[[x,120,z0],[x,120,z1],...profile.slice().reverse().map(p=>node(x,p))];
    d.emit("end-"+i,"frame","wall","Giebelverglasung","glass",extrude(end,[40,0,0]));
  }
  if(facade)d.warnings.push("Glasdicken, Überkopfverglasung, Anschlüsse und Sonnenschutz prüfen.");
  d.metrics.clearHeight=quant(seat(100)-120);
  if(d.metrics.clearHeight<2000)d.warnings.push("Durchgangshöhe an der Traufe unter 2 m. Gesamthöhe prüfen.");
}

// Rectangular wings are shared by the terraced office and both school layouts.
// Contact walls are opaque. An attached edge remains in place on every level.
function wingsForm(d,{kind,count,rise,alt,pattern,params}){
  const {L,D,closed}=d,school=kind==="school";
  const parts=[],spans={};
  if(!school&&params.bar)parts.push(["office","Büroriegel",0,0,L,D]);
  else if(school&&pattern==="third"||!school&&pattern==="fourth"){
    const w=school?L*.31:D*.31;
    if(school)parts.push(["west","Lernriegel West",0,0,w,D],["east","Lernriegel Ost",L-w,0,L,D],
      ["bridge","Lernbrücke",w,D*.14,L-w,D*.41]);
    else parts.push(["south","Büroriegel Süd",0,0,L,w],["north","Büroriegel Nord",0,D-w,L,D],
      ["bridge","Bürobrücke",L*.39,w,L*.61,D-w]);
    spans.bridge=[count>1?1:0,min(count,2)];
  }else if(school&&pattern==="fourth"){
    const w=L*.32,b=D*.32;
    parts.push(["spine","Lernterrasse",0,D-b,L,D],["west","Lernhaus West",0,0,w,D-b],
      ["east","Lernhaus Ost",L-w,closed.has(3)?0:D*.2,L,D-b]);
    spans.spine=[0,ceil(count/2)];
    spans.east=[0,max(1,count-1)];
  }else if(school){
    const w=L*.225,b=D*.28;
    parts.push(["spine","Lernstraße",0,D-b,L,D]);
    parts.push(["west","Lernhaus West",0,0,w,D-b],["east","Lernhaus Ost",L-w,0,L,D-b]);
    if(alt||closed.has(3))parts.push(["south","Gemeinschaftsbereich",w,0,L-w,b]);
    if(!alt)parts.push(["middle","Lernhaus Mitte",(L-w)/2,closed.has(3)?b:0,(L+w)/2,D-b]);
  }else if(pattern==="third"){
    const x=closed.has(0)?L*.61:0,z=closed.has(3)?0:D*.62;
    parts.push(["main","Büroflügel",x,0,x+L*.39,D],
      ["side","Konferenzflügel",x?0:L*.39,z,x?x:L,z+D*.38]);
  }else if(alt)parts.push(["office","Terrassenbüro",0,0,L,D]);
  else{
    const w=L*.3,b=D*.32;
    parts.push(["west","Westbüro",0,0,w,D],["east","Ostbüro",L-w,0,L,D],
      ["south","Foyer",w,0,L-w,b],["north","Besprechung",w,D-b,L-w,D]);
  }
  const tiers=alt&&!school?min(3,count):1,levels=[];
  const wings=parts.map(([key,name,...bounds])=>{
    const [base,top]=spans[key]||[0,count];
    return {key,name,bounds,base,top};
  });
  for(let i=0;i<tiers;i++){
    const terrace=tiers===1?(alt&&!school ? .1 : 0):i/(tiers-1)*.18;
    const base=ceil(i*count/tiers),top=ceil((i+1)*count/tiers);
    const layer=wings.map(({key,name,bounds,base:from,top:to},k)=>{
      const [x,z,X,Z]=bounds;
      const rect=box(x+(closed.has(2)?0:L*terrace),z+(closed.has(3)?0:D*terrace),
        X-(closed.has(0)?0:L*terrace),Z-(closed.has(1)?0:D*terrace));
      d.form(key+(tiers>1?"-"+i:""),name,rect,max(base,from)*rise,min(top,to)*rise,undefined,(k+i)%2?"accent":"form");
      return {key,name,rect,from,to};
    });
    for(let k=base;k<top;k++)levels.push(layer.filter(({from,to})=>k>=from&&k<to));
  }
  return {wings,levels,school};
}
function wings(d,{H,count,rise,grid,system:s,roofSystem:r,alt,pattern,facade},layout){
  const {L,D,closed}=d,{wings,levels,school}=layout;
  const massive=s==="masonry",skin=massive?300:80;
  if(massive)facade=true;
  if(!school&&pattern==="standard"&&wings.length>1)d.zone("atrium","Lichthof",s,box(L*.3,D*.32,L*.7,D*.68),0,H,{keepClear:true});
  const use=school?"Schule":"Büro";
  d.zone("roof",use+" · Dachtragwerk",r,box(0,0,L,D),min(...wings.map(w=>w.top))*rise-200-sections[r].beam[1],H);
  let built=0;
  // Shared faces between neighbours are circulation connections, not duplicated
  // walls. Split exposed edges at adjacent corners before laying out panels.
  function exposed(rect,i,rects){
    const a=rect[i],b=rect[(i+1)%4],axis=i%2,other=1-axis;
    const lo=min(a[axis],b[axis]),hi=max(a[axis],b[axis]);
    let runs=[[lo,hi]];
    for(const next of rects){
      if(next===rect||abs(next[(i+2)%4][other]-a[other])>.01)continue;
      const x=next[0][axis],X=next[2][axis];
      runs=runs.flatMap(([l,h])=>[[l,min(h,x)],[max(l,X),h]].filter(([u,v])=>v-u>1));
    }
    return runs.map(pair=>pair.map(value=>{const p=a.slice();p[axis]=value;return p}));
  }
  // Move shared coordinates together. For example, a classroom wing goes
  // right up to the corridor slab, even where the facade turns into a court.
  // At both convex and re-entrant corners the two panels share a mitre.
  function footprint(rects){
    const shifts=[new Map(),new Map()];
    const edges=rects.flatMap((rect,k)=>rect.flatMap((_,j)=>{
      const axis=1-j%2,normal=[[0,-1],[1,0],[0,1],[-1,0]][j];
      return exposed(rect,j,rects).map(([a,b],n)=>{
        shifts[axis].set(a[axis],-normal[axis]*skin);
        const contact=closed.has([3,0,1,2][j])&&abs(a[axis]-[0,L,D,0][j])<.01;
        return {k,j,n,a,b,normal,contact};
      });
    }));
    const inner=p=>p.map((v,i)=>v+(shifts[i].get(v)||0));
    const corner=p=>edges.reduce((q,e)=>
      hypot(...sub(p,e.a))<.01||hypot(...sub(p,e.b))<.01?add(q,mul(e.normal,skin)):q,inner(p));
    for(const edge of edges){
      // Collinear adjoining lengths meet without a return or overlap.
      const face=p=>{
        const outside=corner(p),axis=1-edge.j%2;
        outside[axis]=inner(p)[axis]+edge.normal[axis]*skin;
        return outside;
      };
      edge.panel=[inner(edge.a),inner(edge.b),face(edge.b),face(edge.a)];
    }
    return {slabs:rects.map(rect=>rect.map(inner)),edges};
  }
  for(const {key,name,bounds,base,top} of wings)
    d.zone(key,name,s,box(...bounds),base*rise,top*rise,{levels:top-base,rise});
  for(let i=0;i<count;i++){
    const y=i*rise,parts=levels[i],rects=parts.map(w=>w.rect);
    const step=!school&&alt&&i>0&&rects[0]!==levels[i-1][0].rect;
    const plan=facade?footprint(rects):{slabs:rects,edges:[]};
    const start=y+(step?200:0);
    for(const {k,j,n,panel,contact} of plan.edges){
      const {key,name,to}=parts[k],soffit=y+rise-(i===to-1?200:0);
      d.plate(key+"-"+i+"-wall-"+j+"-"+n,key,panel,start,soffit-start,
        contact?"Anbauwand":name+" · Fassade",contact||massive?s:"glass","wall");
    }
    plan.slabs.forEach((rect,k)=>{
      const {key,name,from,to}=parts[k],id=key+"-"+i,[x,z]=rect[0],[X,Z]=rect[2];
      const last=i===to-1,soffit=y+rise-(last?200:0);
      built+=area(rects[k]);
      // At a setback the slab doubles as the terrace over the wider floor.
      const plate=step?levels[i-1][k].rect:rect;
      const strip=key!=="bridge"&&key!=="spine"&&(!school||key!=="south");
      const top=d.detail&&d.interior&&strip&&to-from>1?levels[to-1].find(p=>p.key===key).rect:null;
      // A neighbouring wing may stop one floor earlier. Its missing facade
      // return must not flip the axis of an almost square wing by 90 degrees.
      const length=top?top[2][0]-top[0][0]>=top[2][1]-top[0][1]:X-x>=Z-z;
      const span=length?X-x:Z-z,across=length?Z-z:X-x;
      const at=(u,v)=>length?[x+u,z+v]:[x+v,z+u];
      const n=max(1,round(span/grid)),offset=massive?180:320;
      // Preserve circulation at the inside face of each wing. Align stair
      // shafts to the same grid on all floors, including the last landing.
      const reverse=school&&!length&&key==="west"||!school&&length&&key==="south";
      const inWing=(u,v)=>at(u,reverse?across-v:v);
      let core=null;
      if(top){
        // The narrowest footprint is common to all terrace levels.
        const axis=length?0:1,trim=facade?skin:0;
        const width=top[2][axis]-top[0][axis]-2*trim;
        const depth=top[2][1-axis]-top[0][1-axis]-2*trim;
        core=accessLayout(width,depth,rise,(width-2*offset)/max(1,round(width/grid)));
        if(core){
          core.start+=top[0][axis]+trim-rect[0][axis];
          core.front+=reverse?rect[2][1-axis]-top[2][1-axis]+trim:top[0][1-axis]+trim-rect[0][1-axis];
        }
      }
      accessDeck(d,id+"-slab",key,plate,inWing,core,y,200,name+" · Decke "+(i+1));
      if(core&&d.interior!==true)access(d,id,key,inWing,core,y,rise,200,i,last);
      if(last)d.plate(key+"-roof","roof",rects[k],soffit,200,name+" · Dach",r,"roof");
      if(key==="bridge"&&from>0){
        // The two portal frames carry the deck on opposite sides of the
        // opening. No support is placed in the entrance below the bridge.
        const material=massive?"concrete":s,col=sections[material].column[0];
        const depth=sections[material].beam[1],chord=sections[r].chord[1];
        for(const j of [0,1]){
          const v=j?X-400:x+400,u=j?Z-400:z+400;
          const a=school?[x-300,u]:[v,z-300],b=school?[X+300,u]:[v,Z+300];
          frame(d,id+"-portal-"+j,key,a,b,200,y-depth,material,col,depth);
          truss(d,id+"-truss-"+j,key,a,b,y+200+chord/2,soffit-y-200-chord,r,[],()=>0);
        }
        return;
      }
      const postMaterial=massive?"concrete":s;
      const rail=last?r:postMaterial,post=sections[postMaterial].column[0];
      const [web,depth]=sections[rail].beam,seat=soffit-depth;
      if(strip){
        if(d.detail){
          // A glazed end face is itself the room boundary. Put the last
          // corridor junction onto a jamb instead of boxing in the windows.
          const exposedEnd=u=>plan.edges.some(edge=>{
            if(edge.k!==k)return false;
            const [a,b]=edge.panel;
            return [.35,.95].every(t=>{
              const p=inWing(u,t*across);
              return hypot(...sub(a,p))+hypot(...sub(b,p))<hypot(...sub(a,b))+1;
            });
          });
          const edges={first:!core&&exposedEnd(0),last:exposedEnd(span)};
          const start=core?core.start+core.width+120:edges.first?0:600;
          d.rooms(key,span-start-(edges.last?0:600),across-250,(u,v)=>inWing(u+start,v+250),y+200,seat,true,edges);
        }else d.rooms(key,span-1200,across-900,(u,v)=>at(u+600,v+250),y+200,seat);
      }
      for(let j=0;j<=n;j++){
        const pos=offset+(span-2*offset)*j/n;
        const start=at(pos,offset),end=at(pos,across-offset);
        const links=massive?[]:[0,1].map(l=>id+"-column-"+j+"-"+l);
        links.forEach((part,l)=>{
          const q=l?end:start;
          d.bar(part,key,name+" · Stütze","column",
            flat(q,y+200),flat(q,seat),s,sections[postMaterial].column);
        });
        const cut=massive?0:offset-post/2;
        const beam=id+"-beam-"+j,section=[massive?web:max(web,post),depth];
        if(core&&!last&&pos>core.start-web/2&&pos<core.start+core.width+web/2){
          // Split the cross beam at the opening. Neither a flight nor the
          // shaft may run through a solid beam at the upper landing.
          const h=seat+depth/2;
          const lo=core.front,hi=lo+core.run;
          for(const [a,b,index] of [[cut,lo,0],[hi,across-cut,1]]){
            if(b-a<1)continue;
            d.bar(beam+"-trim-"+index,key,name+" · Wechsel","beam",
              flat(inWing(pos,a),h),flat(inWing(pos,b),h),rail,section,
              links.length?[links[reverse?1-index:index]]:[]);
          }
        }else d.bar(beam,last?"roof":key,name+" · Riegel","beam",
          flat(at(pos,cut),seat+depth/2),flat(at(pos,across-cut),seat+depth/2),rail,section,links);
        // A continuous circulation strip links the classroom/office bays.
        if(facade&&!d.interior&&j>0&&j<n&&across>3200&&key!=="spine"&&(!school||key!=="south"))
          d.wall(id+"-room-"+j,key,at(pos,1800),at(pos,massive?across:across-offset-post/2),y+200,seat,
            115,school?"Lernraum":"Besprechungsraum","floor");
      }
    });
  }
  d.metrics.floorArea=quant(built/1e6);
  if(!d.detail)d.warnings.push("Freie Erschließungsstreifen sind reserviert. Treppen, Zugänge und Rettungswege ergänzen.");
  if(!school&&alt&&count>1)d.warnings.push("Lastübergabe an den Rücksprüngen prüfen.");
}

function towerForm(d,{count,rise,params:p,alt,pattern}){
  const {L,D}=d,twist=number(p.twist??(alt?22:0),-90,90,"Drehwinkel");
  const faceted=pattern==="third",podium=pattern==="fourth";
  const rad=twist*PI/180,margin=450;
  const corner=faceted?[[-.5,-1],[.5,-1],[1,-.5],[1,.5],[.5,1],[-.5,1],[-1,.5],[-1,-.5]]:box(-1,-1,1,1);
  const tiers=min(count,3),level=i=>podium&&tiers===3?[0,ceil(count*.18),ceil(count*.62),count][i]:ceil(i*count/tiers);
  const scaleAt=(k,t)=>faceted?.65+.35*cos(PI*t)**2:podium?[1,.62,.94][k]:alt?1:1-.26*(tiers===1?0:k/(tiers-1));
  // Fit all rotated floor profiles jointly so no corner exceeds the site box.
  let fit=1;
  for(let k=0;k<tiers;k++)for(let i=level(k);i<=level(k+1);i++){
    const t=i/count,angle=t*rad,scale=scaleAt(k,t);
    fit=min(fit,L/(scale*(L*abs(cos(angle))+D*abs(sin(angle)))),
      D/(scale*(D*abs(cos(angle))+L*abs(sin(angle)))));
  }
  function contour(i,k){
    const t=i/count,angle=t*rad,scale=scaleAt(k,t)*fit;
    return corner.map(([u,v])=>{
      const x=u*(L/2-margin)*scale,z=v*(D/2-margin)*scale;
      return [L/2+x*cos(angle)-z*sin(angle),D/2+z*cos(angle)+x*sin(angle)];
    });
  }
  const profiles=[];
  for(let k=0;k<tiers;k++){
    const lo=level(k),hi=level(k+1),rings=range(hi-lo+1).map(j=>contour(lo+j,k));
    const name=podium?["Sockel","Turmschaft","Auskragung"][k]:"Turm · Abschnitt "+(k+1);
    d.form("tower-"+k,name,rings[0],lo*rise,hi*rise,
      loft(rings.map((ring,j)=>ring.map(p=>flat(p,(lo+j)*rise)))),k%2?"accent":"form");
    for(let j=0;j<hi-lo;j++)profiles.push([rings[j],rings[j+1]]);
  }
  return {twist,profiles,faceted,podium};
}
// Triangular glass units use identical diagonal cuts on both sides of
// each joint. Their two contours share mitred corners even under twist.
function curtainTriangle(outer,inner){
  const vertices=[...outer,...inner],faces=[[0,1,2],[5,4,3]];
  for(let i=0;i<3;i++){
    const j=(i+1)%3;
    if(outer[i][1]<=outer[j][1])faces.push([j,i,j+3],[i,i+3,j+3]);
    else faces.push([j,i,i+3],[j,i+3,j+3]);
  }
  if(dot(cross(sub(outer[1],outer[0]),sub(outer[2],outer[0])),sub(inner[0],outer[0]))>0)
    faces.forEach(f=>f.reverse());
  return {vertices,faces};
}
// Intersect the inward half-planes of *all* levels once. The result is a
// single rectangular bay layout. Rotations only affect deck edges and steel.
function commonGrid(rings,grid,margin=460){
  const limits=rings.flatMap(ring=>ring.map((p,i)=>{
    const [u,v]=unit(sub(ring[(i+1)%ring.length],p)),n=[v,-u];
    return {n,h:dot(n,p)-margin};
  }));
  let kernel=rings[0];
  for(const {n,h} of limits){
    const clipped=[];
    kernel.forEach((p,i)=>{
      const q=kernel[(i+1)%kernel.length],a=dot(p,n)-h,b=dot(q,n)-h;
      if(a<=0)clipped.push(p);
      if((a<=0)!==(b<=0))clipped.push(mix(p,q,a/(a-b)));
    });
    kernel=clipped;
    if(kernel.length<3)return null;
  }
  const spans=[0,1].map(k=>{
    const v=kernel.map(p=>p[k]);return [min(...v),max(...v)];
  });
  const center=spans.map(([a,b])=>(a+b)/2);
  if(limits.some(({n,h})=>dot(n,center)>=h)){
    for(const k of [0,1])center[k]=kernel.reduce((s,p)=>s+p[k],0)/kernel.length;
  }
  const [x,z]=center;
  let best=0,dx=0,dz=0;
  // Maximise the supported plan area without skewing either family of axes.
  const maxX=(spans[0][1]-spans[0][0])/2;
  for(let i=1;i<=96;i++){
    const w=i*maxX/96;
    let d=Infinity;
    for(const {n,h} of limits){
      const free=h-dot(n,center)-w*abs(n[0]);
      if(free<-.00001){d=0;break}
      if(abs(n[1])>1e-8)d=min(d,free/abs(n[1]));
    }
    if(w*d>best){best=w*d;dx=w;dz=d}
  }
  if(min(dx,dz)<220)return null;
  function stations(c,w){
    const bays=clamp(ceil(2*w/grid),1,9);
    return range(bays+1).map(i=>c+w*(2*i/bays-1));
  }
  return {center,dx,dz,rect:box(x-dx,z-dz,x+dx,z+dz),xs:stations(x,dx),zs:stations(z,dz)};
}
function floorFrame(d,layout,options){
  const {xs,zs,center:[cx,cz],rect}=layout;
  const {key,zone,base,head,core=0,slab=200,material="concrete"}=options;
  const {column,beam}=sections[material],width=column[0],seat=head-beam[1];
  const posts=[],id=(a,b)=>key+"column-"+a+"-"+b;
  for(const [a,x] of xs.entries())for(const [b,z] of zs.entries()){
    if(core&&abs(x-cx)<core+width/2&&abs(z-cz)<core+width/2)continue;
    const p=[x,z];
    d.bar(id(a,b),zone,"Rasterstütze","column",flat(p,base+slab),flat(p,seat),material,column);
    posts.push({p,id:id(a,b)});
  }
  ringBeam(d,key+"beam-",zone,"Rasterträger",rect,head,material,width,
    j=>posts.filter(({p})=>p[1-j%2]===rect[j][1-j%2]).map(v=>v.id));
  for(const [k,lines] of [xs,zs].entries()){
    const origin=k?cx:cz,mid=k?cz:cx,axis=k?xs:zs;
    const a=axis[0]+width/2,b=axis.at(-1)-width/2;
    for(let i=1;i<lines.length-1;i++){
      const q=lines[i],point=t=>flat(k?[t,q]:[q,t],head-beam[1]/2);
      const runs=core&&abs(q-mid)<core+width/2?[[a,origin-core],[origin+core,b]]:[[a,b]];
      for(const [j,[lo,hi]] of runs.entries()){
        if(hi-lo<1)continue;
        d.bar(key+"grid-"+k+"-"+i+"-"+j,zone,"Innenunterzug","beam",point(lo),point(hi),
          material,[width,beam[1]],posts.filter(({p})=>p[k]===q&&lo<=p[1-k]&&p[1-k]<=hi).map(v=>v.id));
      }
    }
  }
  return posts;
}
// Match each upper node to the corresponding edge of the lower plate.
// Section cuts may start at different corners and include extra intersections.
function lowerNodes(ring,bottom){
  if(ring.length===bottom.length){
    const cost=offset=>ring.reduce((s,p,i)=>s+hypot(...sub(p,bottom[(i+offset)%bottom.length])),0);
    const offset=range(bottom.length).reduce((a,b)=>cost(a)<=cost(b)?a:b);
    return ring.map((_,i)=>bottom[(i+offset)%bottom.length]);
  }
  return ring.map(p=>bottom.reduce((a,b)=>hypot(...sub(p,a))<hypot(...sub(p,b))?a:b));
}
function edgeFrame(d,ring,posts,{key,zone,base,head,brace=false,transfer=false,slab=200,system="steel",bottom}){
  const profile=sections[system],y=head-profile.beam[1]/2;
  const feet=brace?lowerNodes(ring,bottom):[];
  for(const [j,tip] of ring.entries()){
    const end=ring[(j+1)%ring.length];
    if(hypot(...sub(end,tip))<1)continue;
    const beam=key+"edge-"+j;
    d.bar(beam,zone,"Randträger","beam",flat(tip,y),flat(end,y),system,profile.beam);
    const near=posts.length?posts.reduce((a,b)=>hypot(...sub(tip,a.p))<hypot(...sub(tip,b.p))?a:b):null;
    const reach=near?hypot(...sub(tip,near.p)):0;
    if(reach>80)d.bar(key+(transfer?"transfer-":"arm-")+j,zone,transfer?"Abfangträger":"Kragträger",
      "beam",flat(near.p,y),flat(tip,y),system,profile.beam,[near.id,beam]);
    if(brace||transfer||reach>3000){
      const p=brace?feet[(j+1)%feet.length]:near.p;
      // The rectangular end caps of inclined members meet the two plates
      // flush. Reserve their projected half-depth on the vertical axis.
      const span=hypot(...sub(tip,p)),height=head-base-slab;
      if(span<1)continue;
      let pad=0;
      for(let n=0;n<10;n++)pad=profile.chord[1]/2*span/hypot(span,height-2*pad);
      d.bar(key+"diagonal-"+j,zone,brace?"Randverband":"Schrägstrebe","beam",
        flat(p,base+slab+pad),flat(tip,head-pad),system,profile.chord,near?[beam,near.id]:[beam]);
    }
  }
}
// A room in a twisted tower terminates at the inside face of the envelope.
// Intersect both sides of its 110 mm partition at sill and head separately.
// The affected interval on each facade is reserved for an opaque receiver.
function towerJunction(bottom,top,stops,height){
  return (a,b,wallHeight)=>{
    const dir=unit(sub(b,a)),offset=[-dir[1]*55,dir[0]*55];
    const intervals=new Map();
    function profile(t){
      const ring=bottom.map((p,i)=>mix(p,top[i],t));
      function hit(start){
        let near=Infinity,index;
        for(const [i,p] of ring.entries()){
          const [x,z]=sub(ring[(i+1)%ring.length],p),normal=[z,-x];
          const slope=dot(normal,dir);
          if(slope<1e-6)continue;
          const distance=dot(normal,sub(p,start))/slope;
          if(distance<near){near=distance;index=i}
        }
        check(near>1&&Number.isFinite(near),"Turmgrundriss liegt außerhalb der Fassade.");
        const q=add(start,mul(dir,near)),p=ring[index],edge=sub(ring[(index+1)%ring.length],p);
        const u=dot(sub(q,p),edge)/dot(edge,edge);
        if(!intervals.has(index))intervals.set(index,[]);
        intervals.get(index).push(u);
        return q;
      }
      const l=sub(a,offset),r=add(a,offset);
      return [l,hit(l),hit(r),r];
    }
    const low=profile(0),high=profile(wallHeight/height);
    for(const [i,hits] of intervals)stops[i].push([min(...hits),max(...hits)]);
    return {low,high,tip:mix(low[1],low[2],.5)};
  };
}
function tower(d,{H,count,rise,system:s,roofSystem:r,grid,facade},layout){
  const {L,D}=d,{twist,profiles,faceted,podium}=layout,roof=profiles.at(-1)[1];
  const gridPlan=commonGrid(profiles.flat(),grid);
  check(gridPlan,"Turmkern · Drehung und verfügbare Breite passen nicht zusammen.");
  const {center:[x,z],dx,dz}=gridPlan;
  const accessCore=d.detail&&d.interior;
  const w=accessCore?2100:min(2600,min(dx,dz)*.46);
  check(!accessCore||min(dx,dz)>=w+350,"Turmkern benötigt mehr Platz. Baufeld verbreitern oder Drehung verringern.");
  const square=box(x-w,z-w,x+w,z+w);
  const core=faceted?square.flatMap((p,j)=>(accessCore?[0,.5]:[.25,.75]).map(t=>mix(p,square[(j+1)%4],t))):square;
  d.zone("core","Erschließungskern","concrete",core,0,H);
  d.zone("tower","Durchgehendes Innenraster","concrete",gridPlan.rect,0,H,{levels:count,rise});
  d.zone("edge","Randzone · Auskragungen und Verbände","steel",box(0,0,L,D),0,H,
    {holes:[gridPlan.rect.map(d.plane)]});
  d.zone("roof","Kopfbau",r,roof,H-250,H);
  let floorArea=0;
  for(let i=0;i<count;i++){
    const base=i*rise,[bottom,top]=profiles[i];
    const step=i>0&&area(bottom)<area(profiles[i-1][1])-.1;
    const inside=facade?inset(bottom,65):bottom,upper=facade?inset(top,65):top,plate=step?profiles[i-1][1]:inside;
    const head=base+rise-(i===count-1?200:0),key="level-"+i+"-";
    const stops=bottom.map(()=>[]);
    const junction=accessCore&&facade?towerJunction(inside,upper,stops,head-base-200):null;
    const offices=(width,depth,at)=>d.rooms("tower",width,depth,at,base+200,head-400,!!junction,{junction});
    // At the waist of an octagonal tower the square column grid cuts
    // off usable space. Stay within the straight part of both floor edges.
    const alongZ=dz>=dx;
    let span=(alongZ?dx:dz)-600,reach=(alongZ?dz:dx)-w-700;
    if(d.interior&&faceted&&!twist&&reach<2950){
      const bounds=[bottom,top].flat();
      span=min(...bounds.map(p=>abs(p[alongZ?0:1]-(alongZ?x:z))))-600;
      reach=min(...[bottom,top].map(ring=>max(...ring.map(p=>p[alongZ?1:0]))))-(alongZ?z:x)-w-700;
    }
    if(accessCore&&reach<2950){
      // A room need only fit on this storey, not inside the column grid
      // common to the entire tower. Intersect both faces of the sloping
      // envelope at each end of a proposed strip. Try a side aisle as well.
      const centre=[x,z],limits=[inside,upper].flatMap(ring=>ring.map((p,j)=>{
        const [u,v]=unit(sub(ring[(j+1)%ring.length],p)),n=[v,-u];
        return {n,h:dot(sub(p,centre),n)-165};
      }));
      let best;
      for(const axis of [[1,0],[0,1]]){
        const cross=[-axis[1],axis[0]],start=w+120;
        for(let depth=2400;depth<max(L,D)/2;depth+=100){
          let l=-Infinity,h=Infinity;
          for(const limit of limits){
            const a=dot(limit.n,axis),b=dot(limit.n,cross);
            const free=limit.h-start*a-depth*max(0,a);
            if(abs(b)<1e-8){if(free<0)h=-Infinity}
            else if(b>0)h=min(h,free/b);
            else l=max(l,free/b);
          }
          if(h-l<2400)break;
          const side=depth<2950;
          if(side&&h-l<2950)continue;
          const score=(h-l)*depth*(side?.8:1);
          if(!best||score>best.score)best={score,side,l,h,depth,axis,cross,start};
        }
      }
      if(best){
        const {side,l,h,depth,axis,cross,start}=best;
        for(const sign of [-1,1]){
          const at=(u,v)=>add(centre,mul(add(mul(axis,start+v),mul(cross,l+u)),sign));
          if(side)offices(depth,h-l,(u,v)=>at(v,u));
          else offices(h-l,depth,at);
        }
      }
    }else for(const sign of [-1,1]){
      offices(2*span,reach,(u,v)=>alongZ?[x-span+u,z+sign*(w+150+v)]:
        [x+sign*(w+150+v),z-span+u]);
    }
    floorArea+=area(bottom)-area(core);
    d.emit(key+"slab","tower","slab","Geschossplatte "+(i+1),"concrete",
      band(core,plate,()=>base,()=>base+200));
    if(facade&&!step)d.emit(key+"spandrel","edge","wall","Deckenrand · Fassadenband","skin",
      band(inside,bottom,()=>base,()=>base+200));
    if(d.detail&&d.interior){
      d.plan.push({type:"deck",ring:bottom,y:base});
      if(d.interior!==true){
        const at=(u,v)=>[x-w+u,z-w+v];
        const filler=(id,a,b,c,e)=>d.plate(key+"access-"+id,"core",box(a,b,c,e).map(q=>at(...q)),
          base,200,"Kern · Geschossplatte","concrete");
        if(!i)filler("base",0,0,2*w,2*w);
        else{
          filler("rear",2250,1950,2*w,2*w);
        }
        access(d,key+"core","core",at,{start:0,width:4200,front:0,run:2*w,side:false},base,rise,200,i,i===count-1);
      }
    }else{
      const inner=core.map(q=>mix(q,[x,z],240/w));
      d.emit(key+"core","core","wall","Kern "+(i+1),"concrete",
        band(inner,core,()=>base,()=>head));
    }
    const posts=floorFrame(d,gridPlan,{key,zone:"tower",base,head,core:w});
    const transfer=podium&&i+1<count&&area(profiles[i+1][0])>area(top)+1;
    // The soffit tracks the slab above. On a setback support the terrace,
    // on a projection reach out from the very same continuous column stack.
    function steelLine(outline,other){
      const line=inset(outline,245);
      if(!facade||transfer)return line;
      return line.map(q=>{
        let factor=1;
        for(const [j,p] of other.entries()){
          const [u,v]=unit(sub(other[(j+1)%other.length],p)),n=[v,-u];
          const limit=dot(sub(p,[x,z]),n)-245,extent=dot(sub(q,[x,z]),n);
          if(extent>limit)factor=min(factor,limit/extent);
        }
        return mix([x,z],q,factor);
      });
    }
    const edge=steelLine(transfer?profiles[i+1][0]:top,bottom);
    edgeFrame(d,edge,posts,{key,zone:"edge",base,head,transfer,brace:faceted||!!twist,bottom:steelLine(bottom,top),
      system:faceted||twist||podium?"steel":s});
    if(facade)for(let j=0;j<bottom.length;j++){
      const k=(j+1)%bottom.length;
      const corners=(low,high)=>[flat(low[j],base+200),flat(low[k],base+200),flat(high[k],head),flat(high[j],head)];
      const exterior=corners(bottom,top),interior=corners(inside,upper);
      if(d.detail&&d.interior!==true){
        const edgeAt=(lo,hi)=>[interior[lo],exterior[lo],exterior[hi],interior[hi]];
        facadeRun(d,key+"glass-"+j,"edge","Fassade",edgeAt(0,3),edgeAt(1,2),stops[j]);
        continue;
      }
      const cut=twist>0?[[0,1,3],[1,2,3]]:[[0,1,2],[0,2,3]];
      function panel(a,b,id,material){
        for(const [index,tri] of cut.entries())
          d.emit(key+id+"-"+j+"-"+index,"edge","wall",material==="glass"?"Fassadenfeld":"Brüstung",material,
            curtainTriangle(tri.map(v=>a[v]),tri.map(v=>b[v])));
      }
      if(d.skinStyle==="band"){
        const t=900/(head-base-200);
        const split=([a,b,c,e])=>[mix(a,e,t),mix(b,c,t)];
        const [u,v]=split(exterior),[m,n]=split(interior);
        panel([exterior[0],exterior[1],v,u],[interior[0],interior[1],n,m],"sill","skin");
        panel([u,v,exterior[2],exterior[3]],[m,n,interior[2],interior[3]],"glass","glass");
      }else panel(exterior,interior,"glass","glass");
    }
  }
  d.plate("roof","roof",roof,H-200,200,"Dach",r,"roof");
  Object.assign(d.metrics,{twist,floorArea:quant(floorArea/1e6),levels:count});
  if(!accessCore)d.warnings.push("Kern als Flächenreserve. Aufzüge, Feuerwehraufzug, Aussteifung, Wind und Rettungswege sind offen.");
}
// Distribute frames by exterior arc length rather than angle. On elongated
// rings equal angles bunch posts at the ends and leave the long sides bare.
function stadiumAxes(L,D,n,rectangular,curve){
  if(rectangular){
    // Keep an actual post at every corner, even for an odd sector count.
    const horizontal=clamp(round(n*L/(L+D)),2,n-2),vertical=n-horizontal;
    const corners=box(-1,-1,1,1);
    return [ceil(horizontal/2),ceil(vertical/2),floor(horizontal/2),floor(vertical/2)].flatMap((m,i)=>
      range(m).map(j=>mix(corners[i],corners[(i+1)%4],j/m)));
  }
  const N=512,points=range(N+1).map(i=>[curve(cos(2*PI*i/N)),curve(sin(2*PI*i/N))]);
  const lengths=[0];
  for(let i=1;i<=N;i++){
    const [x,z]=sub(points[i],points[i-1]);
    lengths.push(lengths[i-1]+hypot(x*L,z*D));
  }
  let j=1;
  return range(n).map(i=>{
    const target=i*lengths[N]/n;
    while(lengths[j]<target)j++;
    return mix(points[j-1],points[j],(target-lengths[j-1])/(lengths[j]-lengths[j-1]));
  });
}
function stadiumForm(d,{params:p,H,alt,pattern,system:s,count,rise}){
  const {L,D}=d,sectors=integer(p.sectors??24,8,96,"Sektoren");
  const radius=(min(L,D)-1200)/2,bandWidth=count===1?min(radius*.44,12000):min(radius*.60,19000);
  const rows=clamp(floor((bandWidth-800)/850),3,12);
  const edits=indexedEdits(p,"sector",sectors,1,["sectorRows","sectorSystem"],"Sektor").map((edit,i)=>({
    material:system(edit.sectorSystem??s),
    levelCount:integer(edit.sectorRows??rows,1,rows,"Reihen im Sektor "+(i+1))
  }));
  const rectangular=pattern==="fourth",lattice=pattern==="third"||rectangular;
  const power=alt ? .55 : 1,curve=x=>Math.sign(x)*abs(x)**power;
  const axes=count===4&&stadiumAxes(L-1200,D-1200,sectors,rectangular,curve);
  const at=(i,t)=>{
    if(axes){
      const [x,z]=axes[i%sectors];
      return [L/2+(L/2-600-t)*x,D/2+(D/2-600-t)*z];
    }
    const a=i/sectors*2*PI;
    const scale=rectangular?max(abs(cos(a)),abs(sin(a))):1;
    return [L/2+(L/2-600-t)*curve(cos(a))/scale,D/2+(D/2-600-t)*curve(sin(a))/scale];
  };
  const ring=t=>range(sectors).map(i=>at(i,t));
  const outer=ring(0),inner=ring(bandWidth);
  if(count===4){
    // Successively narrower concourses. Use the same radial stations in
    // both representations so the rakers always follow the stepped bowl.
    const stations=[.05,.275,.50,.725,.95].map(k=>k*bandWidth);
    const depth=min(rise*.36,lattice?1850:1100),fall=depth*.28;
    for(let i=0;i<3;i++){
      const base=i*rise,top=base+rise,inside=i?ring(stations[4-i]+240):inner;
      d.form("bowl-"+i,["Tribünensockel","Unterer Umlauf","Oberer Umlauf"][i],
        outer,base,top,band(inside,outer,()=>base,()=>top),i?"accent":"plinth",{holes:[inside.map(d.plane)]});
    }
    const edge=ring(stations[4]),crown=q=>outer.includes(q)?H-fall:H;
    d.form("canopy","Dachring",outer,H-520-depth,H,band(edge,outer,()=>H-520-depth,crown,true),"form",
      {holes:[edge.map(d.plane)]});
    return {at,ring,sectors,bandWidth,rows,edits,lattice,depth,fall,stations};
  }
  // Replay only: a saved single-level instance must be reproducible for
  // the three-way merge when the user upgrades it to the new four levels.
  const depth=lattice?min(1500,H*.24):0,fall=depth*.35;
  const edge=ring(bandWidth-500),crown=q=>outer.includes(q)?H-fall:H;
  d.form("bowl","Tribünenring",outer,0,H-750-depth,band(inner,outer,()=>0,()=>H-750-depth),"plinth",
    {holes:[inner.map(d.plane)]});
  d.form("canopy","Dachring",outer,H-650-depth,H,band(edge,outer,()=>H-650-depth,crown,true),"form",
    {holes:[edge.map(d.plane)]});
  return {at,ring,sectors,bandWidth,rows,edits,lattice,depth,fall};
}
function legacyStadium(d,{H,system:s,roofSystem:r,facade},layout){
  const {L,D}=d,{sectors,ring,bandWidth,at,rows,edits,lattice,depth,fall}=layout;
  const step=(bandWidth-800)/rows;
  const [width,h]=lattice?sections[r].chord:sections[r].beam;
  const axis=H-180-h/2-depth,seat=axis-h/2;
  const rise=min(370,(seat-850)/rows),pitch=ring(bandWidth),edge=bandWidth-500;
  d.zone("pitch","Spielfeld",s,pitch,0,H,{keepClear:true});
  d.zone("canopy","Dachring",r,ring(0),seat,H,{holes:[ring(edge).map(d.plane)]});
  if(facade){
    // Consecutive sectors of a straight stand can be collinear. Keep the
    // distinct corners only when extruding the optional playing surface.
    const corners=pitch.filter((q,i)=>{
      const [x,z]=sub(pitch[(i+1)%sectors],q),[u,v]=sub(q,pitch[(i+sectors-1)%sectors]);
      return abs(x*v-z*u)>.01;
    });
    d.plate("pitch","pitch",corners,0,100,"Spielfeld","floor","area");
    d.parts.at(-1).body.preview_color="#74a980";d.parts.at(-1).body.opacity_pct=100;
  }
  let places=0;
  for(let i=0;i<sectors;i++){
    const key="sector-"+i,entrance=i%4===0;
    const {material,levelCount}=edits[i];
    const q=(j,t,h)=>flat(at(j,t),h);
    const quad=(t,b)=>[at(i,t),at(i+1,t),at(i+1,b),at(i,b)];
    const space=quad(0,bandWidth);
    d.zone(key,"Sektor "+(i+1),material,space,0,H,{access:entrance,rows:levelCount});
    const tiers=[];
    let seats=0;
    for(let j=0;j<levelCount;j++){
      const inner=bandWidth-j*step,outer=inner-step;
      const a=at(i,inner),b=at(i+1,inner),l=hypot(...sub(b,a));
      const gap=min(.4,(entrance&&j<3?1400:450)/l);
      const strip=[mix(a,b,gap),mix(b,a,gap),mix(at(i+1,outer),at(i,outer),gap),mix(at(i,outer),at(i+1,outer),gap)];
      const y=180+j*rise,cap=extrude(strip.map(v=>flat(v,y)),[0,160,0]);
      tiers.push(cap);seats+=floor(l*(1-2*gap)/520);
    }
    places+=seats;
    d.zones.at(-1).seats=seats;
    d.emit(key+"-tier",key,"slab","Rang "+(i+1),"concrete",{
      vertices:tiers.flatMap(t=>t.vertices),faces:tiers.flatMap((t,k)=>t.faces.map(f=>f.map(n=>n+k*8)))
    });
    const post=q(i,300,axis);
    d.bar(key+"-post",key,"Tribünenstütze","column",q(i,300,0),q(i,300,seat),material,sections[material].column);
    d.bar(key+"-raker",key,"Zahnbalken","beam",q(i,bandWidth-400,300),q(i,700,rows*rise+100),material,sections[material].beam);
    if(lattice){
      truss(d,key+"-truss","canopy",at(i,300),at(i,edge),axis,depth,r,[key+"-post"],t=>fall*(1-t));
      for(const [j,t] of [300,(300+edge)/2,edge].entries()){
        const level=axis+depth-fall*(1-j/2);
        d.bar(key+"-purlin-"+j,"canopy","Ringpfette","beam",q(i,t,level),q(i+1,t,level),r,sections[r].chord);
      }
      d.bar(key+"-brace","canopy","Dachverband","beam",q(i,300,axis),q(i+1,edge,axis),r,sections[r].web);
    }else{
      d.bar(key+"-roof","canopy","Kragarm","beam",q(i,300+width/2,axis),q(i,edge,axis),r,sections[r].beam);
    }
    d.bar(key+"-ring","canopy","Dachring","beam",post,q(i+1,300,axis),r,[width,h],[key+"-post"]);
    if(facade){
      const panel=[q(i,0,H-180-fall),q(i+1,0,H-180-fall),q(i+1,edge,H-180),q(i,edge,H-180)];
      const cover=loft([panel,panel.map(v=>add(v,[0,180,0]))]);
      cover.faces.splice(0,2,[0,1,2],[0,2,3],[6,5,4],[7,6,4]);
      d.emit(key+"-cover","canopy","roof","Dachsegment "+(i+1),"skin",cover);
    }
  }
  Object.assign(d.metrics,{sectors,rows,estimatedSeats:places,fieldLength:L-1200-2*bandWidth,fieldDepth:D-1200-2*bandWidth});
  d.warnings.push("Platzanzahl aus Reihenlänge bei 52 cm. Spielfeldmaße, Sichtlinien, Tribünenerschließung und Entfluchtung prüfen.");
}

// One radial frame per sector. Neighbouring frames share the same set of
// circumferential joints, including the seam between the last sector and 0.
function stadium(d,options,layout){
  if(options.count===1)return legacyStadium(d,options,layout);
  const {H,rise,system:s,roofSystem:r,facade,grid}=options;
  const {sectors,ring,bandWidth,at,rows,edits,lattice,depth,fall,stations}=layout;
  const [outside,back,mid,,tip]=stations;
  const pitch=ring(bandWidth),chord=sections[r].chord,web=sections[r].web;
  const crest=H-180-chord[1]/2,axis=crest-depth,soffit=axis-sections[r].beam[1]/2;
  const tie=axis-depth*.24,compression=bandWidth*.68;
  // Increase panel density on the deeper trusses. The tightest sector
  // spacing already provides many transverse supports. Keep the 96-frame
  // version within the CAD model limit, with every bar individually editable.
  const split=lattice&&sectors<=80;
  const panels=split?[outside,back,mid,compression,tip]:[outside,mid,compression,tip];
  const elevation=t=>crest-fall*(tip-t)/(tip-outside);
  const slab=200;
  d.zone("pitch","Spielfeld",s,pitch,0,H,{keepClear:true});
  d.zone("canopy","Dachfachwerk",r,ring(0),tie-100,H,{holes:[ring(tip).map(d.plane)]});
  // A pair of opposite entrance bays, clear of the service rooms and
  // radial girders. The media deck is the limiting footprint.
  const entries=new Map();
  if(d.detail&&d.interior){
    const choices=[];
    for(let i=0;i<sectors;i+=4){
      const a=at(i,0),b=at(i+1,0),u=unit(sub(b,a)),v=[-u[1],u[0]];
      const width=ceil(rise/360)*250+3000;
      const origin=mix(at(i,outside+240+1125),at(i+1,outside+240+1125),.5);
      const frame=(x,z)=>add(origin,add(mul(u,x-width/2),mul(v,z-1125)));
      const hole=box(0,0,width,2250).map(p=>frame(...p));
      const edge=[a,b,at(i+1,back+240),at(i,back+240)];
      const margin=min(...edge.flatMap((p,j)=>{
        const [x,z]=unit(sub(edge[(j+1)%4],p));
        return hole.map(q=>dot(sub(q,p),[-z,x]));
      }));
      if(margin>120)choices.push({i,margin,frame,width,hole});
    }
    const first=choices.sort((a,b)=>b.margin-a.margin)[0];
    if(first){
      entries.set(first.i,first);
      const opposite=choices.find(c=>abs(abs(c.i-first.i)-sectors/2)<sectors/6);
      if(opposite)entries.set(opposite.i,opposite);
    }
  }
  let places=0;
  for(let i=0;i<sectors;i++){
    const key="sector-"+i,entrance=i%4===0,{material,levelCount}=edits[i];
    const q=(j,t,h)=>flat(at(j,t),h);
    const point=(t,y)=>q(i,t,y),next=(t,y)=>q(i+1,t,y);
    const quad=t=>[at(i,0),at(i+1,0),at(i+1,t),at(i,t)];
    d.zone(key,"Sektor "+(i+1),material,quad(bandWidth),0,axis,{access:entrance,rows:levelCount});
    if(!entrance){
      if(facade&&d.skinStyle)d.wall(key+"-envelope",key,at(i,100),at(i+1,100),
        slab,rise-500,80,"Stadionfassade · Erdgeschoss");
      const span=hypot(...sub(at(i,mid),at(i+1,mid)))-1800;
      d.rooms(key,span,mid-outside-1100,(u,v)=>mix(at(i,outside+500+v),at(i+1,outside+500+v),
        (900+u)/(span+1800)),slab,rise-500);
    }
    // Compatibility with old studies: row counts only estimate capacity.
    // No treads, seats or pitch surface enter the structural model.
    let seats=0;
    for(let j=0;j<levelCount;j++){
      const t=bandWidth-j*(bandWidth-800)/rows;
      const length=hypot(...sub(at(i,t),at(i+1,t)));
      seats+=floor((length-min(.8*length,entrance&&j<3?2800:900))/520);
    }
    d.zones.at(-1).seats=seats;
    places+=seats;
    function bar(id,label,a,b,m,section,zone=key,role="beam",links=[]){
      d.bar(key+"-"+id,zone,label,role,a,b,m,section,links);
      if(m==="steel")d.parts.at(-1).body.preview_color=zone==="canopy"?"#2687bf":"#2465a2";
    }
    const roof=(id,label,a,b,section=chord,links=[])=>bar(id,label,a,b,r,section,"canopy","beam",links);
    const cable=(id,label,a,b)=>bar(id,label,a,b,"steel",[50,50],"canopy");

    // Concrete podium under the first concourse. Each upper storey
    // removes the innermost bay, never moving a remaining column axis.
    for(let level=0;level<4;level++){
      const y=level*rise,last=4-level,edge=level?stations[last]+240:bandWidth;
      const deck=key+"-deck-"+level,title=["Bodenplatte","Umlauf","Zwischenebene","Medienebene"][level];
      const entry=entries.get(i);
      if(entry&&level){
        d.emit(deck,key,"slab",title,"concrete",band(entry.hole,quad(edge),()=>y,()=>y+slab));
        d.plan.push({type:"deck",ring:quad(edge),y});
      }else d.plate(deck,key,quad(edge),y,slab,title,"concrete");
      if(entry&&d.interior!==true)
        access(d,deck,key,entry.frame,{start:0,width:entry.width,front:0,run:2250,side:true},y,rise,slab,level,level===3);
      if(level===3)break;
      const m=level?material:"concrete",profile=sections[m],head=y+rise;
      const [width,h]=profile.beam,bearing=head-h,beamAxis=head-h/2;
      const columns=[];
      for(let j=0;j<last;j++){
        const t=stations[j],id="pier-"+level+"-"+j;
        columns.push(key+"-"+id);
        bar(id,level?"Tribünenstütze":"Sockelstütze",point(t,y+slab),point(t,bearing),m,profile.column,key,"column");
        bar("girder-"+level+"-"+j,"Ringunterzug",point(t,beamAxis),next(t,beamAxis),
          m,[width,h],key,"beam",[key+"-"+id,"sector-"+((i+1)%sectors)+"-"+id]);
      }
      bar("cross-"+level,"Radialunterzug",point(outside,beamAxis),point(stations[last-1],beamAxis),
        m,profile.beam,key,"beam",columns);
      bar("raker-"+level,"Schrägträger · Rang "+(level+1),point(stations[last],y+slab),
        point(stations[last-1],bearing),m,profile.beam);
      // Alternating bays form a chevron pair between consecutive frames.
      if(level&&i%4>0&&i%4<3){
        const reverse=i%4===2;
        bar("brace-"+level,"Tribünenverband",point(outside,reverse?bearing:y+slab),
          next(outside,reverse?y+slab:bearing),material,profile.web);
      }
    }
    const high=rise*3+slab;
    const nose=point(mid,high-rise*.34);
    bar("raker","Kragfachwerk · Obergurt",point(back,high),nose,material,sections[material].chord);
    bar("strut","Kragfachwerk · Strebe",point(mid,rise*2+slab),nose,material,sections[material].chord);
    bar("post","Dachstütze",point(outside,high),point(outside,soffit),material,sections[material].column,key,"column");
    bar("knee","Dachstütze · Kopfstrebe",point(back,high),point(outside,soffit),material,sections[material].chord);

    // The roof begins at the column-head ring, with top and lower chords
    // meeting at shared panel points. An underslung cable fan runs between
    // the outer heads and the V struts below the free inner cantilever.
    const upper=j=>point(panels[j],elevation(panels[j]));
    const lower=j=>point(panels[j],axis);
    const end=panels.length-1,foot=point((compression+tip)/2,tie);
    roof("ring","Stützenkopfring",lower(0),next(outside,axis),sections[r].beam,[key+"-post"]);
    for(let j=0;j<=end;j++){
      const t=panels[j];
      roof("purlin-"+j,j===end-1?"Druckring":j===end?"Innenrandträger":"Ringpfette",
        upper(j),next(t,elevation(t)),j===end-1?[sections[r].beam[0]*1.5,chord[1]]:chord);
      if(j===end)break;
      roof("truss-top-"+j,j===end-1?"Dachkragarm":"Radialbinder · Obergurt",upper(j),upper(j+1));
      if(j>=end-1)continue;
      roof("truss-post-"+j,"Radialbinder · Pfosten",lower(j),upper(j),web);
      roof("truss-web-"+j,"Radialbinder · Diagonale",lower(j),upper(j+1),web);
      if(j<end-2)roof("truss-bottom-"+j,"Radialbinder · Untergurt",lower(j),lower(j+1));
    }
    roof("brace","Dachverband",upper(0),next(panels[1],elevation(panels[1])),web);
    if(sectors<=72&&hypot(...sub(at(i,outside),at(i+1,outside)))>grid){
      // Wide bays get an additional lower ring and a zig-zag roof plane
      // brace tied into the same nodes as the compression ring and nose.
      roof("lower-ring","Untergurtring",lower(end-2),next(mid,axis));
      for(let j=1;j<end;j++){
        const [u,v]=j%2?[j+1,j]:[j,j+1];
        roof("roof-brace-"+j,"Dachverband",upper(u),next(panels[v],elevation(panels[v])),web);
      }
    }
    roof("v-outer","V-Strebe · außen",upper(end-1),foot,web);
    roof("v-inner","V-Strebe · innen",upper(end),foot,web);
    cable("radial","Radialseil",lower(0),foot);
    cable("hoop","Ringseil",foot,next((compression+tip)/2,tie));
    if(facade){
      const skin=(j,t)=>q(j,t,elevation(t)+chord[1]/2);
      const panel=[skin(i,outside),skin(i+1,outside),skin(i+1,tip),skin(i,tip)];
      const cover=loft([panel,panel.map(v=>add(v,[0,180,0]))]);
      cover.faces.splice(0,2,[0,1,2],[0,2,3],[6,5,4],[7,6,4]);
      d.emit(key+"-cover","canopy","roof","Dachsegment "+(i+1),"skin",cover);
    }
  }
  Object.assign(d.metrics,{levels:4,sectors,rows,estimatedSeats:places,
    fieldLength:d.L-1200-2*bandWidth,fieldDepth:d.D-1200-2*bandWidth});
  d.warnings.push("Vier Ebenen mit Stahlbetonsockel. Seile als Stabachsen modelliert. Vorspannung, Auflager, Sichtlinien und Entfluchtung prüfen.");
}

const volumes={hall:hallForm,culture:cultureForm,university:universityForm,conservatory:conservatoryForm,
  office:wingsForm,school:wingsForm,tower:towerForm,stadium:stadiumForm};
const builders={hall,culture,university,conservatory,office:wings,school:wings,tower,stadium};
const defaults={hall:[2,3770],culture:[2,3770],office:[4,2770],school:[2,3770],
  university:[1,3770],conservatory:[1,2770],tower:[12,3770],stadium:[4,3770]};
const minRise=kind=>({hall:3000,culture:3000,university:3650,stadium:3500})[kind]||2200;
const patterns=["standard","alternate","third","fourth"];
// Edited volumes carry the actual mesh in project coordinates. Slice the
// authored side triangles, never the bounding rectangle of the site search.
function editedVolumes(d,input,options,technical){
  const M=root.CadMesh;
  check(M&&Array.isArray(input.volumes)&&input.volumes.length>0&&input.volumes.length<=128,
    "Gespeicherte Form im CAD-Modell prüfen.");
  const {kind,H,grid,count,rise,pattern}=options;
  const [origin,end]=input.path,u=unit(sub(end,origin)),v=[-u[1],u[0]];
  const scale=H/number(input.formHeight,1,120000,"Formhöhe");
  const levels=[],stories=[];
  let height=0;
  function cut(mesh,y){
    const paths=M.section(mesh,y).filter(s=>s.closed);
    check(paths.length===1,"Je Abschnitt einen geschlossenen Körper ohne Durchbruch wählen.");
    let ring=paths[0].points.slice(0,-1);
    // Remove coincident split points on triangulated side faces.
    for(let i=ring.length-1;i>=0&&ring.length>3;i--){
      const n=ring.length,p=ring[i],a=ring[(i+n-1)%n],b=ring[(i+1)%n];
      const [x,z]=sub(p,a),[X,Z]=sub(b,a);
      if(hypot(x,z)<.2||hypot(...sub(p,b))<.2||abs(x*Z-z*X)<.01*hypot(X,Z))ring.splice(i,1);
    }
    check(ring.length>=3&&area(ring)>10000,"Geschossquerschnitt zu klein.");
    if(ring.reduce((s,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return s+x*b-z*a},0)<0)ring.reverse();
    return ring;
  }
  for(const [index,volume] of input.volumes.entries()){
    const {mesh,key,label}=volume;
    M.validate(mesh);
    const source=mesh.vertices.map(p=>p[1]),a=min(...source),b=max(...source);
    // A block boundary between two former storeys must not introduce a
    // mezzanine when e.g. three two-storey sections grow to ten storeys.
    // Independent annexes retain their authored dimensions.
    const snap=y=>round(y*scale/rise)*rise;
    const anchor=!volume.annex&&scale!==1&&a>=0&&b<=input.formHeight&&snap(b)>snap(a);
    const elevation=y=>volume.annex||scale===1?y:anchor?
      snap(a)+(snap(b)-snap(a))*(y-a)/(b-a):y*scale;
    const local=M.map(mesh,([x,y,z])=>{
      const q=sub([x,z],origin);
      return [dot(q,u),elevation(y),dot(q,v)+d.D/2];
    });
    const ys=local.vertices.map(p=>p[1]),base=min(...ys),top=max(...ys);
    height=max(height,top);
    check(top-base>=100,"Körperhöhe prüfen · "+label);
    if(!technical){
      d.form(key,label,M.footprint(local),base,top,local);
      const body=d.parts.at(-1).body;
      // Preserve exact survey coordinates across repeated stage switches.
      body.mesh_mm=M.map(mesh,([x,y,z])=>[x,elevation(y)-base,z]);
      for(const field of ["material_ref","preview_color","glass_faces","opacity_pct","texture","tile_mm","roughness_pct","metal_pct"])
        if(volume[field]!=null)body[field]=volume[field];
      continue;
    }
    const planes=[base];
    for(let i=1;i<=count;i++)if(i*rise>base+1000&&i*rise<top-1000)planes.push(i*rise);
    planes.push(top);
    for(let k=0;k<planes.length-1;k++){
      const lo=planes[k],hi=planes[k+1];
      check(hi-lo>=900,"Abschnitt unter 0,90 m · Höhe prüfen oder nur als Form übernehmen.");
      const bottom=cut(local,lo),upper=cut(local,hi-.001);
      const slice={lo,hi,bottom,upper,index,label,key:"v"+index+"-"+k+"-",profiles:[bottom,upper]};
      for(const y of new Set(ys))if(y>lo+1&&y<hi-1)slice.profiles.push(cut(local,y+.001));
      levels.push(slice);
    }
  }
  // One stack shares a grid. Separate wings on the same datum keep their own
  // grid. A projecting upper level is carried back to the last supported axes.
  levels.sort((a,b)=>a.lo-b.lo||a.index-b.index);
  for(const level of levels){
    const candidates=stories.filter(stack=>abs(stack.at(-1).hi-level.lo)<.1);
    const below=candidates.find(stack=>stack.at(-1).index===level.index)||
      candidates.find(stack=>commonGrid([stack.at(-1).upper,level.bottom],grid,0));
    if(below)below.push(level);else stories.push([level]);
  }
  for(const [n,stack] of stories.entries()){
    const first=stack[0],last=stack.at(-1);
    const zone="inside-"+n,edge="outside-"+n;
    let through=stack.length,plan;
    while(through>0){
      plan=commonGrid(stack.slice(0,through).flatMap(l=>l.profiles),grid,340);
      if(plan)break;
      through--;
    }
    const core=kind==="tower"&&plan&&stack.length>1?min(2400,min(plan.dx,plan.dz)*.4):0;
    d.zone(zone,"Innenraster · "+first.label,"concrete",plan?.rect||first.bottom,first.lo,last.hi);
    d.zone(edge,"Stahlrand · "+first.label,"steel",first.bottom,first.lo,last.hi);
    if(!plan||through<stack.length||first.lo>1)d.warnings.push("Abfangung und Auflager für "+first.label+" prüfen.");
    if(core>=650)d.zone("core-"+n,"Kern","concrete",plan.rect,first.lo,stack[through-1].hi);
    for(const [i,level] of stack.entries()){
      const {key,lo,hi,bottom,upper}=level,final=i===stack.length-1;
      const t=min(200,(hi-lo)*.15),head=hi-(final?t:0);
      const framed=i<through,withCore=framed&&core>=650;
      d.plate(key+"slab",zone,bottom,lo,t,"Geschossplatte · "+level.label,"concrete");
      if(withCore){
        const [x,z]=plan.center,square=w=>box(x-w,z-w,x+w,z+w);
        d.emit(key+"core","core-"+n,"wall","Kern · "+level.label,"concrete",
          band(square(core-200),square(core),()=>lo+t,()=>head));
      }
      const posts=framed?floorFrame(d,plan,{key,zone,base:lo,head,core:withCore?core:0,slab:t}):[];
      const center=plan?.center||mul(upper.reduce(add),1/upper.length);
      const line=ring=>ring.map(p=>mix(p,center,min(.22,180/max(1,hypot(...sub(center,p))))));
      edgeFrame(d,line(upper),posts,{key,zone:edge,base:lo,head,slab:t,bottom:line(bottom),brace:kind==="tower"||!framed});
      if(!final){
        const next=stack[i+1].bottom;
        // Transfer corners beyond the supporting plate instead of offsetting posts.
        if(posts.length)for(const [j,p] of next.entries()){
          const q=posts.reduce((a,b)=>hypot(...sub(p,a.p))<hypot(...sub(p,b.p))?a:b);
          if(hypot(...sub(p,q.p))>900&&!upper.some(a=>hypot(...sub(p,a))<2))
            d.bar(key+"transfer-"+j,edge,"Abfangträger","beam",flat(q.p,head-150),
              flat(mix(p,q.p,.04),head-150),"steel",sections.steel.beam,[q.id]);
        }
      }else d.plate(key+"roof",edge,upper,head,t,"Dach · "+level.label,options.roofSystem,"roof");
    }
  }
  Object.assign(d.metrics,{height,kind,pattern,levels:count,edited:true});
  return d.done(technical?"technical":"form");
}
// The native 01 plan owns the foundations, slabs, stair/lift openings, walls
// and facade. This companion assembly owns ONLY the load-bearing members.
// Store the axes in local coordinates so replay needs no solver or project.
const rimSections={
  steel:{post:140,width:100,depth:160,name:"Stahl · I-Profil"},
  timber:{post:200,width:160,depth:180,name:"Holz · Vollquerschnitt"},
  concrete:{post:220,width:220,depth:180,name:"Stahlbeton"},
  masonry:{post:0,width:240,depth:160,name:"Stahlbetonringanker"}
};
// Boolean operations run before rotating the footprint. Adjacent wings must
// share exactly the same seam even on a parcel with a fractional bearing.
function planPlates(recipe,clip=root.polygonClipping){
  const {L,D,plane}=drawing(recipe);
  const design=forms({...recipe,ring:undefined,path:[[0,D/2],[L,D/2]]});
  const zones=design.zones.filter(z=>z.key!=="canopy"&&!z.keepClear);
  const close=ring=>[...ring,ring[0]];
  const regions=new Map(),layers=[];
  for(let i=0;i<recipe.count;i++){
    // The top stadium level only contains the roof ring. The specialist
    // generator places rooms below the stands, never on the canopy.
    if(recipe.kind==="stadium"&&recipe.count===4&&i===3)break;
    const y=(i+.5)*recipe.rise;
    const active=zones.filter(z=>z.base<=y&&y<z.top);
    const key=active.map(z=>z.key).join("|");
    if(!regions.has(key)){
      check(active.length,"Für diese Ebene fehlt ein Körper im gewählten Muster.");
      const shapes=active.map(z=>[z.ring,...(z.holes||[])].map(close));
      const merged=shapes.length===1?shapes:clip.union(...shapes);
      const project=ring=>ring.slice(0,-1).map(p=>plane(p).map(round));
      regions.set(key,merged.map(poly=>poly.map(project)));
    }
    const polygons=regions.get(key);
    if(polygons!==layers.at(-1)?.polygons)layers.push({fromLevel:i,polygons});
  }
  return layers;
}

// All stations are stored in the building's own coordinate system. Rebuilds,
// rotation and copies therefore do not depend on the original parcel.
function contourFrame(recipe,plan,local,section){
  const layers=[],postGap=section.post/2+35;
  const floors=[plan,...(plan.overrides||[]).map(o=>o.value)];
  const openings=floors.flatMap(f=>[...f.windows,...f.doors].filter(op=>!op.removed)
    .map(op=>[local(op.a),local(op.b)]));
  for(let k=0;k<recipe.count;k++){
    const f=plan.overrides?.find(o=>o.levels.includes(k))?.value||plan;
    const rings=[f.outline.points,...(f.outline.holes||[])].map(ring=>ring.map(p=>local(p).map(round)));
    const last=layers.at(-1);
    if(last&&JSON.stringify(last.rings)===JSON.stringify(rings))continue;
    const runs=[];
    for(const ring of rings)for(const [i,p] of ring.entries()){
      const q=ring[(i+1)%ring.length],u=unit(sub(q,p)),length=hypot(...sub(q,p)),v=[-u[1],u[0]];
      const cuts=[];
      for(const op of openings){
        const edge=op.map(x=>sub(x,p));
        if(edge.some(x=>abs(dot(x,v))>5))continue;
        const x=edge.map(a=>dot(a,u));
        cuts.push([min(...x)-postGap,max(...x)+postGap]);
      }
      const clear=t=>!cuts.some(([a,b])=>t>a&&t<b);
      const stations=[];
      if(section.post){
        const n=ceil(length/recipe.grid);
        for(let j=1;j<n;j++){
          const target=j*length/n;
          const x=[target,...cuts.flat()].filter(t=>t>300&&t<length-300&&clear(t)&&
            stations.every(z=>abs(z-t)>400)).sort((a,b)=>abs(a-target)-abs(b-target))[0];
          if(x!=null&&abs(x-target)<recipe.grid/2)stations.push(x);
        }
      }
      runs.push([p,...stations.sort((a,b)=>a-b).map(t=>add(p,mul(u,t)).map(round)),q]);
    }
    layers.push({fromLevel:k,rings,runs});
  }
  return {version:1,sections:2,axes:[[],[],[],[]],clear:plan.options.rise,slab:plan.options.slab,layers};
}
function floorFrameAxes(recipe,plan){
  const section=rimSections[system(recipe.system,true)],gap=section.post/2+35;
  const {L,D}=drawing(recipe),[a,b]=recipe.path,u=unit(sub(b,a)),v=[-u[1],u[0]];
  const origin=sub(recipe.planOrigin||recipe.ring[0],a);
  const local=p=>{const q=add(p,origin);return [dot(q,u),dot(q,v)+D/2]};
  const sides=[[],[],[],[]],levels=[plan,...(plan.overrides||[]).map(o=>o.value)];
  if(recipe.planOrigin)return contourFrame(recipe,plan,local,section);
  for(const f of levels){
    check(f.outline?.points?.length===4&&f.outline.points.every(p=>{
      const [x,z]=local(p);return min(abs(x),abs(L-x))<4&&min(abs(z),abs(D-z))<4;
    }),"Das Randtragwerk benötigt durchgehende rechteckige Außenachsen. Rücksprünge im Raumprogramm prüfen.");
    for(const op of [...f.windows,...f.doors]){
      const p=local(op.a),q=local(op.b);
      for(const [i,edge] of [0,D,0,L].entries()){
        const k=i<2?0:1;
        if(max(abs(p[1-k]-edge),abs(q[1-k]-edge))<5){
          if(root.VPPlan?.openingLevels){
            const o=f.options||plan.options,finish=o.buildup??170;
            const {top}=root.VPPlan.openingLevels(op,o,o.rise,finish);
            check(top<=o.rise-section.depth,"Zu wenig Platz für den Randträger über einer Öffnung. Geschosshöhe erhöhen.");
          }
          if(section.post)sides[i].push([min(p[k],q[k])-gap,max(p[k],q[k])+gap]);
        }
      }
    }
  }
  const axes=sides.map((cuts,i)=>{
    if(!section.post)return [];
    const length=i<2?L:D,n=ceil(length/recipe.grid),points=[];
    check(!cuts.some(([l,h])=>l<0||h>length),"Öffnung zu dicht an einer Eckstütze. Fensteranordnung ändern.");
    const free=x=>x>280&&x<length-280&&!cuts.some(([a,b])=>x>a&&x<b);
    for(let j=1;j<n;j++){
      const target=length*j/n;
      const x=[target,...cuts.flat()].filter(free).sort((a,b)=>abs(a-target)-abs(b-target))[0];
      if(x!=null&&abs(x-target)<recipe.grid*.5&&points.every(p=>abs(p-x)>400))points.push(round(x));
    }
    return points.sort((a,b)=>a-b);
  });
  return {version:1,sections:2,axes,clear:plan.options.rise,slab:plan.options.slab};
}
function programmeFrame(d,input){
  const {L,D}=d,{axes,clear,slab,version}=input.planFrame;
  const {count,rise}=input,material=system(input.system,true),height=count*rise;
  const {post,width,depth,name}=input.planFrame.sections===2?rimSections[material]:
    {post:160,width:160,depth:180,name:""};
  const massive=material==="masonry";
  check(!massive||!post,"Mauerwerk benötigt einen Grundriss mit Ringanker.");
  check(version===1&&Array.isArray(axes)&&axes.length===4&&Number.isInteger(count)&&count>=1&&count<=30&&
    clear>=2200&&slab>=100&&slab<=1000&&clear+slab===rise&&height<=120000,
    "Geschosse und Höhen des Raumprogramms prüfen.");
  if(input.planFrame.layers){
    const layers=input.planFrame.layers;
    check(Array.isArray(layers)&&layers.length<=count&&layers[0]?.fromLevel===0,"Geschosskonturen prüfen.");
    for(const [index,layer] of layers.entries()){
      const {runs,rings,fromLevel}=layer,end=layers[index+1]?.fromLevel??count,key="frame-"+index;
      check(Number.isInteger(fromLevel)&&end>fromLevel&&end<=count&&Array.isArray(runs)&&runs.length<=512&&
        runs.every(run=>Array.isArray(run)&&run.length>=2&&run.length<=100&&run.every(p=>Array.isArray(p)&&
          p.length===2&&p.every(Number.isFinite)&&p[0]>=-4&&p[0]<=L+4&&p[1]>=-4&&p[1]<=D+4)),
        "Tragwerksachsen außerhalb des Baufelds.");
      d.zone(key,massive?"Mauerwerk mit Ringanker":"Skelett",material,rings[0],fromLevel*rise,end*rise,
        {holes:rings.slice(1).map(r=>r.map(d.plane))});
      for(let k=fromLevel;k<end;k++){
        const prefix="frame-"+k+"-",base=k*rise,top=base+clear,posts=new Map();
        const support=p=>{
          const id=p.join(",");
          if(!posts.has(id)){
            const label=prefix+"post-"+posts.size;
            d.bar(label,key,"Stütze · "+name,"column",flat(p,base),flat(p,top-depth),material,[post,post]);
            posts.set(id,label);
          }
          return posts.get(id);
        };
        for(const [i,line] of runs.entries())for(let j=1;j<line.length;j++){
          const p=line[j-1],q=line[j],links=massive?[]:[support(p),support(q)];
          d.bar(prefix+"beam-"+i+"-"+j,key,massive?name:"Randträger · "+name,"beam",
            flat(p,top-depth/2),flat(q,top-depth/2),massive?"concrete":material,[width,depth],links);
        }
      }
    }
    Object.assign(d.metrics,{height,levels:count,kind:input.kind,pattern:input.pattern});
    return d.done();
  }
  d.zone("frame",massive?"Mauerwerk mit Ringanker":"Randtragwerk",material,box(0,0,L,D),0,height);
  const lines=axes.map((stations,i)=>{
    const length=i<2?L:D;
    check(Array.isArray(stations)&&stations.length<=80&&stations.every((x,j)=>Number.isInteger(x)&&
      x>200&&x<length-200&&(!j||x-stations[j-1]>200)),"Achsen des Randtragwerks prüfen.");
    return [0,...stations,length].map(x=>i<2?[x,i?D:0]:[i===3?L:0,x]);
  });
  const posts=massive?[]:[...lines[0],...lines[1],...lines[2].slice(1,-1),...lines[3].slice(1,-1)];
  for(let k=0;k<count;k++){
    const y=k*rise,top=y+clear,prefix="frame-"+k+"-";
    for(const [j,p] of posts.entries())
      d.bar(prefix+"post-"+j,"frame",name?"Randstütze · "+name:"Randstütze","column",
        flat(p,y),flat(p,top-depth),material,[post,post]);
    for(const [i,line] of lines.entries())for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],dir=unit(sub(b,a));
      const low=add(a,mul(dir,j===1?(i>=2?width/2:name?-width/2:0):0));
      const high=add(b,mul(dir,j===line.length-1?(i>=2?-width/2:name?width/2:0):0));
      const links=massive?[]:[a,b].map(p=>prefix+"post-"+posts.findIndex(q=>q[0]===p[0]&&q[1]===p[1]));
      d.bar(prefix+"beam-"+i+"-"+j,"frame",massive?name:name?"Randträger · "+name:"Randträger","beam",
        flat(low,top-depth/2),flat(high,top-depth/2),massive?"concrete":material,[width,depth],links);
    }
  }
  Object.assign(d.metrics,{height,levels:count,kind:input.kind,pattern:input.pattern});
  return d.done();
}
function generate(input,technical){
  const {kind,pattern="standard",params={}}=input;
  check(Object.hasOwn(builders,kind)&&patterns.includes(pattern),"Unbekanntes Gebäudemuster.");
  check(params&&typeof params==="object"&&!Array.isArray(params),"Ungültige Musterparameter.");
  check(params.facade===undefined||typeof params.facade==="boolean","Fassadenauswahl prüfen.");
  const d=drawing(input),[L,D]=minimum[kind];
  if(input.planFrame){
    check(technical&&!input.volumes&&!input.interior,"Gebäude mit Raumprogramm über das Grundstück bearbeiten.");
    return programmeFrame(d,input);
  }
  check(d.L>=L-2&&d.D>=D-2,"Muster benötigt mindestens "+L/1000+" × "+D/1000+" m.");
  const [n,h]=defaults[kind];
  // Only an already-bound v1 project can request the original one-level
  // geometry. Old unbound templates go through the new four-storey build.
  const upgrade=kind==="stadium"&&input.count===1&&input.version!==1;
  const count=integer(upgrade?n:input.count??n,1,30,"Geschosse");
  if(["university","conservatory","stadium","hall","culture"].includes(kind))
    check(count===n||kind==="stadium"&&count===1,"Für dieses Muster sind "+n+" Geschosse vorgesehen.");
  const rise=number(input.rise??h,minRise(kind),8000,"Geschosshöhe in mm");
  const H=number(count*rise,1,120000,"Gesamthöhe in mm");
  const grid=number(input.grid??6000,2500,15000,"Raster in mm");
  const s=system(input.system??"steel",["office","school"].includes(kind)),r=system(input.roofSystem??"steel");
  check(!d.closed.size||["office","school","hall"].includes(kind),"Für diese Form ist kein seitlicher Anbau vorgesehen.");
  const options={kind,count,rise,H,grid,system:s,roofSystem:r,params,pattern,alt:pattern==="alternate",facade:params.facade===true};
  if(input.volumes){
    check(!input.interior,"Für das Raumprogramm die bearbeitete Form im Grundstück zurücksetzen.");
    return editedVolumes(d,input,options,technical);
  }
  const layout=volumes[kind](d,options);
  const result=technical?drawing(input):d;
  if(technical){
    builders[kind](result,options,layout);
    result.partitions();
    result.finishCurtains();
    const issues=clashes(result.parts,result.zones);
    check(!issues.length,issues[0]?.message);
  }
  Object.assign(result.metrics,{height:H,kind,pattern});
  return result.done(technical?"technical":"form");
}
const forms=input=>generate(input,false);
const build=input=>generate(input,true);

// Start with an actual, possibly rotated modelling cube. Prove the eight
// corners and all six faces before offering to replace it with a new study.
function fromBox({vertices,faces},kind){
  const message="Einen geraden Quader auf Geschosshöhe auswählen. Für freie Formen „Als Gebäude definieren“ verwenden.";
  check(vertices?.length===8&&faces?.length===6&&vertices.every(p=>p.length===3&&p.every(Number.isFinite)),message);
  const levels=vertices.map(p=>p[1]),H=round(max(...levels));
  const base=vertices.filter(p=>abs(p[1])<.1).map(([x,,z])=>[x,z]);
  check(base.length===4&&H>=100,message);
  const origin=base[0],distance=p=>hypot(...sub(p,origin));
  const [shallow,long,corner]=base.slice(1).sort((a,b)=>distance(a)-distance(b));
  const length=distance(long),depth=round(distance(shallow)),u=unit(sub(long,origin)),v=[-u[1],u[0]];
  check(depth>=10&&hypot(...sub(add(long,sub(shallow,origin)),corner))<.1,message);
  const sign=Math.sign(dot(sub(shallow,origin),v));
  const center=add(origin,mul(v,sign*depth/2)),end=add(long,mul(v,sign*depth/2));
  const corners=vertices.map(([x,y,z])=>{
    const r=sub([x,z],origin),local=[dot(r,u),y,sign*dot(r,v)];
    return local.reduce((key,s,i)=>{
      const span=[length,H,depth][i];
      check(min(abs(s),abs(span-s))<=.51,message);
      return key+(s>span/2?1<<i:0);
    },0);
  });
  check(new Set(corners).size===8,message);
  const planes=new Set();
  for(const face of faces){
    check(face.length===4&&new Set(face).size===4,message);
    const keys=face.map(i=>corners[i]);
    check(keys.every((a,i)=>a!==undefined&&[1,2,4].includes(a^keys[(i+1)%4])),message);
    planes.add(keys.sort().join());
  }
  check(planes.size===6,message);
  check(Object.hasOwn(minimum,kind),"Gebäudemuster auswählen.");
  const [L,D]=minimum[kind];
  check(length>=L-2&&depth>=D-2,"Quader auf mindestens "+L/1000+" × "+D/1000+" m vergrößern.");
  const count=["office","school","tower"].includes(kind)?clamp(round(H/defaults[kind][1]),1,30):defaults[kind][0];
  const rise=round(H/count),heightMin=minRise(kind);
  check(rise>=heightMin&&rise<=8000&&rise*count<=120000,
    "Höhe für "+count+" Geschosse auf "+count*heightMin/1000+" bis "+min(120,count*8)+" m einstellen.");
  const ring=[add(end,mul(v,-depth/2)),add(end,mul(v,depth/2)),add(center,mul(v,depth/2)),add(center,mul(v,-depth/2))];
  return {kind,stage:"form",pattern:"standard",path:[center,end],depth,ring,count,rise,grid:6000,system:"steel",roofSystem:"steel"};
}

// Fit edits made to an entire concept in the CAD modeller. No ordering by
// proximity: stable keys and ordered mesh topology establish correspondence.
// The affine fit is only a candidate, never proof that the design survived.
function fitForms(recipe,bodies){
  try{
    if(!Array.isArray(bodies)||!bodies.length)return null;
    const old=forms(recipe),keyed=new Map(bodies.map(b=>[b.feature.key,b]));
    if(bodies.length!==old.parts.length||keyed.size!==bodies.length)return null;
    const [a,b]=recipe.path,dir=unit(sub(b,a)),side=[-dir[1],dir[0]];
    const length=hypot(...sub(b,a)),depth=recipe.depth;
    const count=recipe.count??defaults[recipe.kind][0],rise=recipe.rise??defaults[recipe.kind][1];
    const corners=recipe.ring?recipe.ring.map(q=>{
      const local=sub(q,a);
      return [dot(local,dir)>length/2?1:0,dot(local,side)>0?1:-1];
    }):[[1,-1],[1,1],[0,1],[0,-1]];
    const points=[];
    let highest=-Infinity,previous=-Infinity;
    for(const {body,key} of old.parts){
      const actual=keyed.get(key),mesh=actual?.mesh_mm;
      if(!mesh||!Number.isFinite(actual.preview_base_mm)||!Array.isArray(mesh.vertices)||
        mesh.vertices.length!==body.mesh_mm.vertices.length||
        JSON.stringify(mesh.faces)!==JSON.stringify(body.mesh_mm.faces))return null;
      for(const [i,[x,y,z]] of body.mesh_mm.vertices.entries()){
        const q=mesh.vertices[i];
        if(!Array.isArray(q)||q.length!==3||!q.every(Number.isFinite))return null;
        const local=[x-a[0],z-a[1]];
        points.push([dot(local,dir),dot(local,side),q[0],q[2]]);
        highest=max(highest,q[1]+actual.preview_base_mm);
        previous=max(previous,y+body.preview_base_mm);
      }
    }
    const mean=mul(points.reduce(add,[0,0,0,0]),1/points.length);
    // Two-column least squares in the original local basis. Center first to
    // avoid loss of precision for survey coordinates far from the origin.
    let xx=0,xz=0,zz=0,xu=0,xv=0,zu=0,zv=0;
    for(const p of points){
      const [x,z,u,v]=sub(p,mean);
      xx+=x*x;xz+=x*z;zz+=z*z;xu+=x*u;xv+=x*v;zu+=z*u;zv+=z*v;
    }
    const det=xx*zz-xz*xz;
    if(!(det>0))return null;
    const U=[(zz*xu-xz*zu)/det,(zz*xv-xz*zv)/det],V=[(xx*zu-xz*xu)/det,(xx*zv-xz*xv)/det];
    if(!(U[0]*V[1]-U[1]*V[0]>0))return null;
    const across=unit([U[0]+V[1],U[1]-V[0]]),normal=[-across[1],across[0]];
    const scaleX=dot(U,across),scaleZ=dot(V,normal);
    const transform=(x,z)=>add([mean[2],mean[3]],add(mul(across,(x-mean[0])*scaleX),mul(normal,(z-mean[1])*scaleZ)));
    const newRise=round(rise+(highest-previous)/count);
    function candidate(start,L,D){
      const end=add(start,mul(across,L)),path=[start,end].map(p=>p.map(quant));
      const ring=corners.map(([k,t])=>add(path[k],mul(normal,t*D/2)).map(quant));
      const update={...recipe,ring,path,depth:D,rise:newRise};
      let generated;
      try{generated=forms(update)}catch{return null}
      if(generated.parts.length!==bodies.length)return null;
      for(const {body,key} of generated.parts){
        const actual=keyed.get(key),mesh=actual?.mesh_mm;
        if(!mesh||mesh.vertices.length!==body.mesh_mm.vertices.length||
          JSON.stringify(mesh.faces)!==JSON.stringify(body.mesh_mm.faces))return null;
        for(const [i,[x,y,z]] of body.mesh_mm.vertices.entries()){
          const [u,h,v]=mesh.vertices[i];
          if(hypot(x-u,y+body.preview_base_mm-h-actual.preview_base_mm,z-v)>2)return null;
        }
      }
      return update;
    }
    const L=abs(length*(scaleX-1))<.03?length:quant(length*scaleX);
    const D=abs(depth*(scaleZ-1))<.03?depth:round(depth*scaleZ);
    const match=candidate(transform(0,0),L,D);
    if(match)return match;
    // Dragging a single end plane can leave inner axes at their old locations.
    // Reconstruct from the extrema only if the complete regenerated mesh agrees.
    const target=points.map(p=>[p[2]-mean[2],p[3]-mean[3]]);
    const x=target.map(q=>dot(q,across)),z=target.map(q=>dot(q,normal));
    const start=add([mean[2],mean[3]],add(mul(across,min(...x)),mul(normal,(min(...z)+max(...z))/2)));
    return candidate(start,quant(max(...x)-min(...x)),round(max(...z)-min(...z)));
  }catch{return null}
}

function tool({op,a,b,height=3000,base=0,width=200,depth=2000,system:material="steel",endHeight,params={}}){
  const operations=["axis","column","beam","frame","truss","panel","brace","void","court","terrain"];
  check(operations.includes(op),"Unbekanntes CAD-Werkzeug.");
  number(height,10,120000,"Höhe in mm");number(width,10,4000,"Breite in mm");
  number(base,-20000,100000,"Bezugshöhe in mm");
  const s=system(material,op==="panel");
  if(op==="column"&&!b)b=add(point(a),[1e3,0]);
  const d=drawing({path:[a,b],depth}),{L,D}=d,z=D/2;
  const first=[0,z],last=[L,z],top=base+height;
  const rect=box(0,0,L,D);
  if(op==="terrain"||op==="court"){
    const model=landscape(L,D,params,"standard",op==="court");
    university(d,{H:top,system:s},{L,D,model,mesh:model.surface(),site:rect},{base,t:height});
    return d.done();
  }
  d.zone("manual",op==="void"?"Freihaltezone":"Handentwurf",s,rect,base,top,{keepClear:op==="void"});
  const zone="manual";
  switch(op){
    case "frame":frame(d,"frame",zone,first,last,base,top,s,width,depth);break;
    case "truss":truss(d,"truss",zone,first,last,top,depth,s);break;
    case "axis":d.plate("axis",zone,box(0,z-12,L,z+12),base,15,"Achse","skin","area");break;
    case "void":d.plate("void",zone,rect,base,height,"Freihaltezone","glass","area");break;
    case "panel":d.wall("panel",zone,first,last,base,top,width,"Wandfeld",s);break;
    case "column":d.bar("column",zone,"Stütze","column",flat(first,base),flat(first,top),s,[width,depth]);break;
    case "beam":
    case "brace":{
      const shift=number(endHeight??(op==="brace"?height:0),-120000,120000,"Höhenversatz");
      const position=op==="beam"?params.position:undefined;
      check(position==null||["under","over"].includes(position),"Unbekannte Trägerlage.");
      check(!position||shift===0,"Unterzüge und Oberzüge erfordern eine waagerechte Achse.");
      const axis=position==="under"?base-depth/2:position==="over"?base+depth/2:base;
      const label=position==="under"?"Unterzug":position==="over"?"Oberzug":op==="beam"?"Träger":"Verband";
      d.bar(op,zone,label,"beam",flat(first,axis),flat(last,axis+shift),s,[width,depth]);
      break;
    }
  }
  return d.done();
}
const recipes={minimum,defaults,minRise,patterns,forms,build,tool,studyMesh,clashes,fitForms,fromBox,floorFrameAxes,planPlates};
root.VPRecipes=recipes;
if(typeof module==="object"&&module.exports)module.exports=recipes;
})(globalThis);
