// Shared by CAD and Editor. Store one local floor definition, never its triangles.
(function(root){
"use strict";
const palette=["#5abda4","#81c8cc","#96c582","#70a9d8","#53b8aa","#abc875","#70c5b7"];
const seg=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const toLocal=(arr,base)=>arr.map(p=>p.map((x,i)=>Math.round((x-base[i])*1000)/1000));
function matches(plan,points){
  const ring=plan?.outline?.points;
  if(!Array.isArray(ring)||!points?.length||ring.length!==points.length)return false;
  const local=toLocal(points,points[0]);
  return local.some((p,start)=>length(ring[0],p)<.1&&[1,-1].some(step=>
    ring.every((a,i)=>length(a,local[(start+step*i+ring.length)%ring.length])<.1)));
}
// A measured proposal retains the axes for editing. Split parts are appended so
// the original room/door indices and Core quantity keys keep their meaning.
const measuredCache=new WeakMap();
function measuredFloor(f){
  if(f?.measureVersion==null)return f;
  if(f.measureVersion!==1)throw Error("Unbekannte Version der Bodenflächen.");
  if(f.clearFaces===1||!f.rooms?.length)return f;
  if(measuredCache.has(f))return measuredCache.get(f);
  const rooms=[],extra=[],roomBases=[];
  f.rooms.forEach(({floorFaces,...r},baseRoom)=>{
    if(!floorFaces?.length)throw Error("Gemessene Raumfläche fehlt.");
    roomBases.push(r);
    floorFaces.forEach(({points,holes=[]},j)=>{
      const size=Math.abs(signedArea(points))-holes.reduce((s,h)=>s+Math.abs(signedArea(h)),0);
      const face={...r,points,holes,area:Math.round(Math.round(size*1000)/1e7)/100,baseRoom};
      if(j)delete face.stampPosition;
      if(root.CadFloor?.stamp)face.label=root.CadFloor.stamp(face);
      (j?extra:rooms).push(face);
    });
  });
  const result={...f,roomBases,rooms:rooms.concat(extra),clearFaces:1};
  measuredCache.set(f,result);
  return result;
}
function floor(plan,i){
  const source=plan.overrides?.find(r=>r.levels.includes(i))?.value||plan;
  const current=root.CadFloor?.clearFloor?.(source)||measuredFloor(source);
  const f=plan.wallHatches?.[i]?{...current,levelHatches:plan.wallHatches[i]}:current;
  if(!f.roomWalls?.length||f.expandedRooms)return f;
  return {...f,expandedRooms:true,walls:f.walls.concat(f.roomWalls),doors:f.doors.concat(f.roomDoors||[])};
}
// The same leaf is used by the plan symbol, the visible door and collision.
// Old plans have no swing flag. Infer it from the room side of the opening.
function leaf(f,op){
  if(op.kind==="lift"||op.leaves===0)return null;
  const [a,b]=op.hinge==="right"?[op.b,op.a]:[op.a,op.b];
  const L=length(a,b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  const room=op.kind==="interior"?(f.roomBases||f.rooms)?.[op.room]:op.kind==="unit"?f.units.find(r=>r.id===op.owner):
    op.kind==="stair"?f.cores.find(r=>r.id===op.owner):f.halls?.[Number(op.owner?.slice(4))]||f.hall;
  if(!room&&op.kind!=="room")return null;
  function inside(p){
    let odd=false;
    for(let i=0,j=room.points.length-1;i<room.points.length;j=i++){
      const [x,y]=room.points[i],[X,Y]=room.points[j];
      if((y>p[1])!==(Y>p[1])&&p[0]<(X-x)*(p[1]-y)/(Y-y)+x)odd=!odd;
    }
    return odd;
  }
  const mid=seg(a,b,.5);
  const side=op.hinge==="right"?-1:1;
  const inward=op.kind==="unit"&&Math.abs(op.swing)===1?op.swing:
    op.kind==="room"||inside([mid[0]-uz*side*45,mid[1]+ux*side*45])?1:-1;
  const sign=op.kind==="room"&&op.normal?
    (ux*op.normal[1]-uz*op.normal[0]>0?-1:1)*(op.reverseSwing?-1:1):
    (op.kind==="entry"?-inward:inward)*(op.reverseSwing?-side:side);
  const hinge=seg(a,b,72/L),run=L-124;
  const arc=t=>[hinge[0]+run*(ux*Math.cos(t)-uz*sign*Math.sin(t)),hinge[1]+run*(uz*Math.cos(t)+ux*sign*Math.sin(t))];
  return {hinge,end:arc(Math.PI/2),arc};
}
function leaves(f,op){
  if(op.leaves!==2)return [leaf(f,op)].filter(Boolean);
  const mid=seg(op.a,op.b,.5);
  return [leaf(f,{...op,b:mid,hinge:"left"}),leaf(f,{...op,a:mid,hinge:"right"})].filter(Boolean);
}
function balcony(op,o){
  const half=Math.min(6000,op.balconyWidth||length(op.a,op.b))/2/length(op.a,op.b);
  const a=seg(op.a,op.b,.5-half),b=seg(op.a,op.b,.5+half);
  const move=p=>p.map((x,k)=>x+op.normal[k]*(op.balcony+o.wall/2));
  return [a,b,move(b),move(a)];
}
// Every representation uses this same wall axis, construction and corner detail.
// Derive ownership from boundaries so existing saved plans work without migration.
const wallCache=new WeakMap();
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const minus=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const move=(p,v,t)=>[p[0]+v[0]*t,p[1]+v[1]*t];
const normal=v=>[-v[1],v[0]];
function onSide(p,a,b,tol=1){
  const u=minus(b,a),d=dot(u,u);
  return d>0&&length(p,seg(a,b,Math.max(0,Math.min(1,dot(minus(p,a),u)/d))))<tol;
}
const onRing=(p,r)=>r.some((b,i)=>onSide(p,r[(i+r.length-1)%r.length],b));
function wallSpecs(f){
  const key=f.expandedRooms?f.roomWalls:f.walls;
  const cached=wallCache.get(f.levelHatches||key);
  if(cached?.walls===key&&cached.options===f.options&&cached.count===f.walls.length&&
     f.walls.every((w,i)=>w===cached.items[i]))return cached.list;
  const nodes=new Map(),nodeKeys=new Map(),o=f.options;
  // Generated room/core boundaries can differ by a millimetre. Use the
  // same 2 mm coincidence tolerance as the wall-on-segment test.
  function nodeKey(p){
    const exact=p.map(Math.round).join(",");
    if(nodeKeys.has(exact))return nodeKeys.get(exact);
    const [x,y]=p.map(Math.round);
    for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
      const other=i+","+j;
      if(nodes.has(other)&&Math.hypot(i-x,j-y)<=2){
        nodeKeys.set(exact,other);
        return other;
      }
    }
    nodeKeys.set(exact,exact);
    return exact;
  }
  const list=f.walls.map(({a,b,outside,rail},index)=>{
    const mid=seg(a,b,.5),len=length(a,b),u=minus(b,a).map(x=>x/(len||1));
    let kind=outside?"exterior":"interior",width=outside?(o.wall||365):Math.max(80,Math.min(300,Number(o.inner)||150));
    // Older plans only describe the spatial relationship. A new or
    // edited wall retains its construction even after leaving that contour.
    const saved=f.walls[index].wallKind;
    if(!outside&&["shaft","party","stair","interior"].includes(saved)){
      kind=saved;
    }else if(!outside&&index<f.walls.length-(f.expandedRooms?f.roomWalls.length:0)){
      const adjacent=r=>onRing(mid,r.points)||(r.holes||[]).some(h=>onRing(mid,h));
      const units=f.units.filter(adjacent).length;
      if(f.cores.some(c=>c.shafts.some(r=>onRing(mid,r))))kind="shaft";
      else if(units>=2)kind="party";
      else if(units&&(f.cores.some(adjacent)||(f.halls||[f.hall]).some(adjacent)))kind="stair";
    }
    width=({shaft:200,party:240,stair:175})[kind]??width;
    const manual=f.walls[index].manualWidth;
    if(Number.isFinite(manual)&&manual>=20&&manual<=2000)width=manual;
    const framed=Array.isArray(f.frameSection)&&o.construction!=="masonry";
    const hatch=kind==="shaft"?"concrete":framed?
      (outside&&o.construction==="timber"?"timber":"drywall"):
      kind==="party"||kind==="stair"?"spz":["timber","steel","concrete"].includes(o.construction)?o.construction:"masonry";
    const w={a,b,u,len,width,kind,hatch,rail,index,ends:[[0,0],[0,0]]};
    for(const [k,p] of [a,b].entries()){
      const key=nodeKey(p);
      if(!nodes.has(key))nodes.set(key,[]);
      nodes.get(key).push({w,k,v:k?[-u[0],-u[1]]:u});
    }
    return w;
  });
  // Intersect each arris with the actual host face. Assuming the axes
  // meet exactly leaves steps on rounded or slightly tilted floor plans.
  function abut(w,k,host,far=false){
    const p=k?w.b:w.a,v=k?w.u.map(x=>-x):w.u,n=normal(host.u);
    const d=dot(n,v),depth=(far?-1:1)*Math.sign(d)*host.width/2;
    for(const side of [0,1]){
      const q=move(p,normal(w.u),(side?-1:1)*w.width/2);
      w.ends[k][side]=(depth-dot(n,minus(q,host.a)))/d;
    }
  }
  // Room partitions also terminate mid-span on exterior or party walls.
  // Stop at the near face instead of painting a tongue into the host hatch.
  for(const w of list)for(const [k,p] of [w.a,w.b].entries()){
    const incident=nodes.get(nodeKey(p));
    if(incident.length>1&&!(incident.length===2&&Math.abs(dot(incident[0].v,incident[1].v))>.9999))continue;
    for(const host of list){
      if(host===w||!onSide(p,host.a,host.b,2)||Math.abs(dot(w.u,host.u))>.98)continue;
      if(length(p,host.a)<2||length(p,host.b)<2)continue;
      abut(w,k,host);
      break;
    }
  }
  for(const entries of nodes.values()){
    if(entries.length<2)continue;
    // At a split T or cross, carry one pair through the entire joint.
    // Using a different neighbour on each side creates a diagonal sliver
    // when the shaft, stair and partition have different thicknesses.
    const pairs=[];
    for(const a of entries)for(const b of entries){
      if(a.w.index>=b.w.index||dot(a.v,b.v)>-.9999)continue;
      pairs.push(a.w.width>=b.w.width?[a,b]:[b,a]);
    }
    const through=pairs.sort(([a],[b])=>b.w.width-a.w.width)[0];
    if(through&&entries.length>2){
      const [host,tail]=through,branches=entries.filter(e=>!through.includes(e));
      if(branches.every(e=>Math.abs(dot(host.v,e.v))<.003)){
        // Keep the material transition at the return face for unequal widths.
        if(host.w.width!==tail.w.width){
          const returnWall=branches.reduce((a,b)=>a.w.width>=b.w.width?a:b).w;
          abut(host.w,host.k,returnWall,true);
          abut(tail.w,tail.k,returnWall);
        }else{
          const joint=host.k?host.w.b:host.w.a;
          tail.w.ends[tail.k].fill(dot(minus(joint,tail.k?tail.w.b:tail.w.a),tail.v));
        }
        for(const e of branches)abut(e.w,e.k,host.w);
        continue;
      }
    }
    for(const {w,k,v} of entries){
      const neighbors=entries.filter(e=>e.w!==w);
      // A through wall keeps its arrises. Terminate the branch at its face.
      if(neighbors.some(e=>dot(e.v,v)<-.9999))continue;
      for(const side of [-1,1]){
        const n=normal(v);
        const other=neighbors.reduce((best,e)=>dot(n,e.v)*side>dot(n,best.v)*side?e:best);
        const cross=dot(n,other.v);
        if(Math.abs(cross)<.01)continue;
        const inset=(side*other.w.width/2+side*dot(v,other.v)*w.width/2)/cross;
        if(Math.abs(inset)<4*Math.max(other.w.width,w.width))
          w.ends[k][side*(k?-1:1)>0?0:1]=Math.min(inset,w.len*.48);
      }
    }
  }
  // Butt joint. Continue one wall past the axis, return the adjacent wall
  // to its inside face. The shared edge stays parallel to the return wall.
  for(const entries of nodes.values()){
    if(entries.length!==2)continue;
    const [main,branch]=entries.slice().sort((a,b)=>
      (b.w.kind==="exterior")-(a.w.kind==="exterior")||b.w.width-a.w.width||
      Math.abs(b.v[1])-Math.abs(a.v[1])||a.w.index-b.w.index);
    if(Math.abs(dot(main.v,branch.v))>.003)continue;
    abut(main.w,main.k,branch.w,true);
    abut(branch.w,branch.k,main.w);
  }
  // An SPZ joint replaces a strip of the facade across both adjoining
  // wall segments. Cap the concrete with 120 mm measured normal to the facade.
  const outer=list.filter(w=>w.kind==="exterior"&&!w.rail);
  for(const w of list){
    if(w.kind==="exterior"||(f.levelHatches?.[w.index]??w.hatch)!=="spz")continue;
    for(const [k,p] of [w.a,w.b].entries()){
      const host=outer.find(h=>onSide(p,h.a,h.b,2)&&Math.abs(dot(h.u,w.u))<.8);
      if(!host||host.width<=120)continue;
      const v=k?w.u.map(x=>-x):w.u,n=normal(host.u),d=dot(n,v);
      const inward=n.map(x=>Math.sign(d)*x),across=normal(w.u);
      const edge=side=>move(p,across,side*w.width/2);
      const dist=(q,depth)=>(depth-host.width/2-dot(minus(q,host.a),inward))/Math.abs(d);
      const ends=[edge(1),edge(-1)];
      const cap=depth=>ends.map(q=>move(q,v,dist(q,depth)));
      const strip=[...cap(120),...cap(0).reverse()];
      (w.caps??=[]).push(strip);
      w.ends[k]=ends.map(q=>dist(q,120));
      for(const h of outer){
        if(Math.abs(dot(host.u,h.u))<.99999||!onSide(p,h.a,h.b,w.width))continue;
        if(Math.abs(dot(minus(p,h.a),inward))>2)continue;
        (h.joints??=[]).push({across,p,half:w.width/2});
      }
    }
  }
  resolveContacts(list);
  wallCache.set(f.levelHatches||key,{list,walls:key,items:f.walls,options:o,count:f.walls.length});
  return list;
}
function wallPiece(w,s=0,t=w.len){
  const n=normal(w.u),[a,b]=w.ends;
  const pt=(x,k)=>move(move(w.a,w.u,x),n,k*w.width/2);
  return [pt(s<=.01?a[0]:s,1),pt(t>=w.len-.01?w.len-b[0]:t,1),
          pt(t>=w.len-.01?w.len-b[1]:t,-1),pt(s<=.01?a[1]:s,-1)];
}
// Clip each solid and its plan footprint against the same SPZ boundaries.
function wallPieces(w,s,t){
  const ring=wallPiece(w,s,t);
  // A return shorter than the two cuts lies entirely in its neighbours.
  if(dot(minus(ring[1],ring[0]),w.u)<=.001&&dot(minus(ring[2],ring[3]),w.u)<=.001)return [];
  let pieces=[ring];
  for(const {across,p,half} of w.joints||[]){
    function clip(ring,side){
      const dist=q=>side*dot(minus(q,p),across)-half,ps=[];
      let a=ring.at(-1),x=dist(a);
      for(const b of ring){
        const y=dist(b);
        if((x>0)!==(y>0))ps.push(seg(a,b,x/(x-y)));
        if(y>0)ps.push(b);
        a=b;x=y;
      }
      return ps;
    }
    pieces=pieces.flatMap(ring=>[clip(ring,1),clip(ring,-1)]).filter(r=>r.length>=3);
  }
  for(const cut of w.cuts||[])pieces=pieces.flatMap(ring=>subtractContact(ring,cut));
  // Both walls can compute the same contact by different rotations.
  // Canonicalise below the survey precision before boolean operations.
  return pieces.map(r=>r.map(p=>p.map(x=>Math.round(x*1e6)/1e6)));
}

// The room model, renderer and solids all use the same disjoint polygons.
// Split a convex piece only where the other wall covers positive area.
function subtractContact(ring,cut){
  let inside=ring;
  const outside=[],sign=Math.sign(signedArea(cut));
  for(let i=0;i<cut.length;i++){
    const a=cut[i],b=cut[(i+1)%cut.length],d=length(a,b);
    if(d<1e-6)continue;
    const n=normal(minus(b,a)).map(x=>sign*x/d);
    const keep=[],discard=[];
    let p=inside.at(-1),x=dot(minus(p,a),n);
    for(const q of inside){
      const y=dot(minus(q,a),n);
      if(x*y<0){
        const hit=seg(p,q,x/(x-y));
        keep.push(hit);discard.push(hit);
      }
      if(y>=0)keep.push(q);
      if(y<=0)discard.push(q);
      p=q;x=y;
    }
    if(keep.length<3||Math.abs(signedArea(keep))<.001)return [ring];
    if(discard.length>=3&&Math.abs(signedArea(discard))>.001)outside.push(discard);
    inside=keep;
  }
  return outside;
}
function resolveContacts(walls){
  const priority={exterior:4,shaft:3,party:2,stair:1,interior:0};
  const hosts=[];
  const bounds=r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),
    Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))];
  for(const w of walls.slice().sort((a,b)=>priority[b.kind]-priority[a.kind]||b.width-a.width||b.len-a.len)){
    let pieces=wallPieces(w);
    if(!pieces.length)continue;
    const [x,y,X,Y]=bounds(pieces.flat());
    for(const {ring,box} of hosts){
      if(box[2]<=x||box[0]>=X||box[3]<=y||box[1]>=Y)continue;
      let changed=false;
      const rest=pieces.flatMap(piece=>{
        const parts=subtractContact(piece,ring);
        if(parts[0]!==piece)changed=true;
        return parts;
      });
      if(changed){
        (w.cuts??=[]).push(ring);
        pieces=rest;
        if(!pieces.length)break;
      }
    }
    for(const ring of pieces)hosts.push({ring,box:bounds(ring)});
  }
}
const hatchNames={timber:"Holzbau",steel:"Stahlbau",masonry:"Mauerwerk",spz:"SPZ · lila",concrete:"Stahlbeton",cross:"Kreuzschraffur",light:"Feine Schraffur",
  insulation:"Dämmung",aerated:"Porenbeton",drywall:"Trockenbau",brick:"Ziegel",
  paving:"Verbundpflaster",decking:"Holzdielen",gravel:"Kies"};
const wallNames={exterior:"Außenwand",interior:"Innenwand",shaft:"Aufzug · Stahlbeton",party:"Wohnungstrennwand · SPZ",stair:"Treppenhaus · SPZ"};
function hatchFor(plan,level,w){
  const name=plan.wallHatches?.[level]?.[w.index];
  return Object.hasOwn(hatchNames,name)?name:w.hatch;
}
let serial=0;
function patterns(svg,only=null,color=""){
  const ns="http://www.w3.org/2000/svg",defs=document.createElementNS(ns,"defs"),id="vp-h"+(++serial)+"-";
  for(const name of only?[only]:Object.keys(hatchNames)){
    const pattern=document.createElementNS(ns,"pattern"),size=({masonry:184,spz:184,cross:184,concrete:128,light:130,insulation:120,brick:200,paving:400,decking:145,gravel:180})[name]||92;
    for(const [key,value] of Object.entries({id:id+name,patternUnits:"userSpaceOnUse",width:size,height:size,patternTransform:["paving","decking","drywall","brick","insulation","gravel"].includes(name)?"rotate(0)":"rotate(45)"}))
      pattern.setAttribute(key,value);
    const bg=document.createElementNS(ns,"rect");
    bg.setAttribute("stroke","none");bg.setAttribute("x",-1);bg.setAttribute("y",-1);
    bg.setAttribute("width",size+2);bg.setAttribute("height",size+2);bg.setAttribute("shape-rendering","crispEdges");bg.setAttribute("fill",/^#[0-9a-f]{6}$/i.test(color)?color:name==="spz"?"#ea9bf9":"#fff");
    const l=document.createElementNS(ns,"path");
    l.setAttribute("d","M16 0V"+size+(name==="concrete"?"M40 0V148M78 52l24 28h-32ZM108 117h19":name==="cross"?"M0 16H"+size:""));
    const motif={
      concrete:"M14 0V128M38 0V45M38 72V128M78 14v18M78 66v34",
      insulation:"M0 60C26 -16 94 -16 60 60S-34 136 0 60M120 60C86 136 26 136 60 60S146 -16 120 60",
      aerated:"M8 0V92M38 20a8 8 0 1 0 16 0a8 8 0 1 0-16 0M56 70h10",
      drywall:"M0 12H92M0 80H92M0 20L92 72M0 72L92 20",
      brick:"M0 1H200M0 101H200M50 0V100M150 100V200",
      paving:"M0 2H400M0 202H400M2 0V400M202 0V400M0 102H200M200 302H400M302 0V200M102 200V400",
      decking:"M0 3H145M0 16H145",
      gravel:"M6 20l22-12 30 18-7 29-34 2zM106 12l47 4 9 44-32 19-30-27zM20 115l38-25 34 22-18 51-50-12zM123 134a17 20 0 1 0 34 0a17 20 0 1 0-34 0"
    };
    if(motif[name])l.setAttribute("d",motif[name]);
    if(name==="timber")l.setAttribute("d","M15 0V92M40 0Q77 46 40 92");
    if(name==="steel")l.setAttribute("d","M10 0V92M28 0V92M46 0V92");
    l.setAttribute("stroke",name==="light"?"#77828c":"#242a30");l.setAttribute("stroke-width",["light","paving","decking","gravel","insulation"].includes(name)?4:7);l.setAttribute("fill","none");
    pattern.append(bg,l);defs.append(pattern);
  }
  svg.append(defs);
  return name=>"url(#"+id+(name==="insulation"||Object.hasOwn(hatchNames,name)?name:"masonry")+")";
}
function hatchControl(host,value,apply,info=""){
  const row=document.createElement("label"),select=document.createElement("select");
  row.className="ap-hatch";row.textContent=info||"Mauerschraffur";select.setAttribute("aria-label","Mauerschraffur");
  for(const [key,name] of Object.entries(hatchNames))select.add(new Option(name,key));
  select.value=value;
  const preview=document.createElementNS("http://www.w3.org/2000/svg","svg");
  preview.setAttribute("width",46);preview.setAttribute("height",28);
  preview.setAttribute("aria-hidden","true");preview.setAttribute("class","ap-swatch");
  const refresh=()=>{
    preview.replaceChildren();
    const scale=["paving","decking","gravel"].includes(select.value)?2:1;
    preview.setAttribute("viewBox","0 0 "+460*scale+" "+280*scale);
    const chip=document.createElementNS(preview.namespaceURI,"rect");
    chip.setAttribute("width","100%");chip.setAttribute("height","100%");
    chip.setAttribute("fill",patterns(preview,select.value)(select.value));preview.append(chip);
  };
  refresh();
  select.value=value;
  select.onchange=async e=>{
    refresh();
    e.stopPropagation();select.disabled=true;
    try{await apply(select.value);value=select.value}
    catch(err){select.value=value;select.setCustomValidity(err.message);select.reportValidity()}
    finally{select.disabled=false}
  };
  row.append(preview,select);host.append(row);
}
function wallInfo(w){return wallNames[w.kind]+" · "+(w.width/10).toLocaleString("de-DE")+" cm"}
function openings(host,plan,storeys,apply,level=0,focus="",context=null){
  const wall=/^wall\d+$/.test(focus)&&wallSpecs(floor(plan,level))[Number(focus.slice(4))];
  if(wall)hatchControl(host,hatchFor(plan,level,wall),async name=>{
    const wallHatches={...plan.wallHatches,[level]:{...plan.wallHatches?.[level],[wall.index]:name}};
    const updated={...plan,wallHatches};await apply(updated);plan=updated;
  },"Mauerschraffur · "+wallInfo(wall));
  const box=document.createElement("details");
  box.className="ap-operate";
  box.innerHTML='<summary>Fenster und Türen</summary><div><select aria-label="Geschoss"></select><select aria-label="Öffnung"></select><button type="button"></button><output></output></div>';
  const [levels,list]=box.querySelectorAll("select"),button=box.querySelector("button"),out=box.querySelector("output");
  for(let i=0;i<storeys.count;i++)levels.add(new Option(i?i+". OG":"EG",i));
  levels.value=String(level);
  function paint(){
    const f=floor(plan,+levels.value);
    const open=opened(plan,+levels.value,list.value,f);
    button.disabled=!list.value;
    button.textContent=open?"Schließen":"Öffnen";
  }
  function refresh(){
    const k=+levels.value,f=floor(plan,k);
    list.replaceChildren();
    f.windows.forEach((op,i)=>list.add(new Option((op.balcony&&k?"Balkontür ":"Fenster ")+(i+1)+" · "+op.owner,"window"+i)));
    f.doors.forEach((d,i)=>{
      if(d.kind==="lift"||k&&d.kind==="entry")return;
      list.add(new Option((d.name||({entry:"Haustür",stair:"Treppe",unit:"Wohnungstür"})[d.kind]||"Tür")+" · "+d.owner,"door"+i));
    });
    if([...list.options].some(o=>o.value===focus)){list.value=focus;box.open=true}
    paint();
  }
  box.onchange=e=>{e.stopPropagation();if(e.target===levels){focus="";refresh()}else paint()};
  button.onclick=async()=>{
    button.disabled=true;
    const k=+levels.value,key=list.value,state={...plan.openStates};
    state[k]={...state[k],[key]:!opened(plan,k,key,floor(plan,k))};
    const updated={...plan,openStates:state};
    try{await apply(updated);plan=updated;out.textContent=""}
    catch(err){out.textContent=err.message}
    finally{paint()}
  };
  if(context)root.VPPlan.sheetControls?.(host,()=>plan,storeys,level,context,async updated=>{
    await apply(updated);plan=updated;
  });
  host.append(box);takeoff(host,plan,storeys);refresh();return box;
}
function opened(plan,i,key,f){
  return plan.openStates?.[i]?.[key]??(key.startsWith("door")||!!(i&&f.windows[+key.slice(6)]?.balcony));
}
// Join only neighbouring platforms on the same straight facade. Both doors
// remain independently operable, with a single railing around the outside.
function platforms(f){
  const spans=[];
  f.windows.forEach((op,i)=>{
    if(!op.balcony)return;
    const p=balcony(op,f.options),n=op.normal,t=[n[1],-n[0]];
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
    const axis=dot(n,p[0]),xs=p.slice(0,2).map(a=>dot(a,t));
    spans.push({i,n,t,axis,min:Math.min(...xs),max:Math.max(...xs),depth:op.balcony+f.options.wall/2});
  });
  const result=[];
  for(const s of spans.sort((a,b)=>a.min-b.min)){
    const prev=result.find(v=>length(v.n,s.n)<.00001&&Math.abs(v.axis-s.axis)<2&&s.min-v.max<1000&&v.depth===s.depth);
    if(prev)prev.max=Math.max(prev.max,s.max);else result.push(s);
  }
  const map=new Map();
  for(const s of result){
    const pt=(x,d)=>s.t.map((v,k)=>v*x+s.n[k]*(s.axis+d));
    map.set(s.i,[pt(s.min,0),pt(s.max,0),pt(s.max,s.depth),pt(s.min,s.depth)]);
  }
  return map;
}
// rise is the structural clear height (OK Rohboden to UK Decke).
const slabDepth=f=>Math.max(100,Math.min(1000,Number(f?.options?.slab)||200));
function levels(plan,spec){
  const z=[0];
  for(let i=0;i<spec.count;i++)z.push(z[i]+spec.rise+slabDepth(floor(plan,i)));
  return z;
}
const signedArea=r=>r.reduce((s,[x,y],i)=>{const [a,b]=r[(i+1)%r.length];return s+x*b-a*y},0)/2;
const perimeter=r=>r.reduce((s,a,i)=>s+length(a,r[(i+1)%r.length]),0);
function insetRing(r,inset){
  r=r.filter((p,i)=>length(p,r.at(i-1))>0);
  const sign=Math.sign(signedArea(r));
  const edges=r.map((a,i)=>{
    const b=r[(i+1)%r.length],u=minus(b,a).map(x=>x/(length(a,b)||1)),n=normal(u);
    return {u,n,offset:sign*(typeof inset==="number"?inset:inset(a,b,i))};
  });
  return r.map((p,i)=>{
    const a=edges[(i+r.length-1)%r.length],b=edges[i],q=move(p,b.n,b.offset);
    const cross=dot(b.u,a.n);
    if(Math.abs(cross)<.001)return q;
    const t=(a.offset-dot(minus(q,p),a.n))/cross;
    return Math.abs(t)<2000?move(q,b.u,t):q;
  });
}
function slabProfile(f,open,below=f){
  const specs=open?(below.walls===f.walls?wallSpecs(f):wallSpecs(f).concat(wallSpecs(below))):[];
  const half=(f.options.wall||365)/2;
  const outer=f.outline.points,inside=f.outline.holes||[];
  const edges=[outer,...inside].map((r,i)=>{
    const sign=i?1:-1;
    return {edge:insetRing(r,sign*half),core:insetRing(r,sign*(half-120))};
  });
  const voids=[];
  function opening(r,kind){
    if(!r?.length)return;
    const points=insetRing(r,(a,b)=>{
      // A wall may be split into several spans at a landing or doorway.
      // Test their full overlap on both storeys, not just the centre point.
      let inset=kind==="Aufzug"?100:0;
      for(const w of specs){
        if(w.rail)continue;
        const n=normal(w.u),v=minus(a,w.a),q=minus(b,w.a);
        if(Math.abs(dot(v,n))>2||Math.abs(dot(q,n))>2)continue;
        const x=dot(v,w.u),y=dot(q,w.u);
        if(Math.min(w.len,Math.max(x,y))-Math.max(0,Math.min(x,y))>2)inset=Math.max(inset,w.width/2);
      }
      return inset;
    });
    if(Math.abs(signedArea(points))>1)voids.push({kind,points});
  }
  if(open)for(const c of f.cores){
    // Leave concrete under the storey landing. Split the stair and lift
    // openings so the intervening shaft wall also has a full bearing.
    const [a,b,d,e]=c.corners;
    if(!c.noStair)opening([seg(a,b,.25),b,d,seg(e,d,.25)],"Treppe");
    for(const shaft of c.shafts)opening(shaft,"Aufzug");
  }
  return {edges,points:edges[0].core,holes:edges.slice(1).map(e=>e.core).concat(voids.map(v=>v.points)),voids};
}
// mm, relative to the top of the structural base. The vertical rim is separate.
function foundationProfile(plan,spec){
  const ring=floor(plan,0).outline.points;
  const outer=insetRing(ring,-250),inner=insetRing(ring,250);
  const plateMm=spec.baseThicknessMm??plan.options?.baseThicknessMm??250;
  return {plateMm,insulationMm:120,gravelMm:150,widthMm:500,heightMm:1000,outer,inner};
}
function quantities(plan,spec){
  const rows=[];
  for(let i=0;i<=spec.count;i++){
    const f=floor(plan,Math.min(i,spec.count-1)),s=slabProfile(f,i>0&&i<spec.count,i?floor(plan,i-1):f);
    const mm=i?slabDepth(floor(plan,i-1)):foundationProfile(plan,spec).plateMm;
    const area=r=>Math.abs(signedArea(r))/1e6;
    const net=area(s.points)-s.holes.reduce((n,r)=>n+area(r),0);
    const insulation=s.edges.reduce((n,e)=>n+Math.abs(area(e.edge)-area(e.core)),0);
    const openings=s.voids.map(v=>({kind:v.kind,area:area(v.points),length:perimeter(v.points)/1000,
      formwork:perimeter(v.points)*mm/1e6}));
    rows.push({name:i?"Decke über "+(i===1?"EG":(i-1)+". OG"):"Bodenplatte",mm,net,volume:net*mm/1000,
      insulation:insulation*mm/1000,openings});
    if(!i){
      const g=foundationProfile(plan,spec);
      rows[0].foundation={xps:net*g.insulationMm/1000,gravel:net*g.gravelMm/1000,
        concrete:(area(g.outer)-area(g.inner))*g.heightMm/1000};
    }
  }
  return rows;
}
// Opening widths in mm. Count each built window once, irrespective of its leaves.
// Entry doors in a landing layout become windows on the upper floors.
function windowTakeoff(plan,spec){
  const rows=[];
  for(let i=0;i<spec.count;i++){
    const f=floor(plan,i);
    function add(op,key){
      if(op.removed||op.leaves===0)return;
      const width=length(op.a,op.b);
      const box=shadeBox({...op,kind:"window"},f.options.wall||365,0);
      const hasSill=windowSill(op,f.options)>0;
      rows.push({level:i,key,width,hasSill,screen:op.insectScreen===true,shade:box?op.shade:null,box:box?.length||0});
    }
    f.windows.forEach((op,j)=>add(op,"window"+j));
    if(i&&f.mode==="landing")f.doors.forEach((op,j)=>{
      if(op.kind==="entry")add({...op,sill:op.sill??900},"landingWindow"+j);
    });
  }
  return rows;
}
// Same edge intervals as Core's floor_edges. Open functional boundaries
// and the two ends of a door passage are not physical perimeter strips.
function floorEdges(f,level){
  const axes=[[],[]],owners=new Set((f.rooms||[]).map(r=>r.owner));
  function edge(a,b,owner){
    const axis=Number(b[0]===a[0]||Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0])+.02);
    if(b[axis]<a[axis])[a,b]=[b,a];
    const start=a[axis],end=b[axis];
    if(end===start)return;
    const slope=(b[1-axis]-a[1-axis])/(end-start);
    axes[axis].push({start,end,slope,y:a[1-axis],owner,cuts:[]});
  }
  for(const r of [...(f.rooms||[]),...f.units.filter(u=>!owners.has(u.id)),...(f.halls||[f.hall])]){
    if(!r||r.removed)continue;
    for(const face of r.floorFaces||[r])for(const ring of [face.points,...(face.holes||[])])
      ring.forEach((a,i)=>edge(a,ring[(i+1)%ring.length],r));
  }
  const walls=wallSpecs(f);
  let strip=0,passageArea=0;
  for(const d of f.doors){
    const w=walls[d.wall],source=f.walls[d.wall];
    if(!w||source.removed||source.offset||d.removed||d.kind==="lift"||level&&d.kind==="entry")continue;
    const [x,y]=d.a,[u,v]=d.b,span=length(d.a,d.b);
    if(!span)continue;
    if(!source.outside)passageArea+=span*w.width/1e6;
    for(const sign of [-1,1]){
      const t=sign*w.width/(2*span),dx=(y-v)*t,dy=(u-x)*t;
      edge([x+dx,y+dy],[u+dx,v+dy],null);
    }
  }
  for(const list of axes){
    list.sort((a,b)=>a.start-b.start);
    list.forEach(({start,end,slope,y,owner,cuts},k)=>{
      for(let j=k+1;j<list.length&&list[j].start<end;j++){
        const other=list[j];
        if(other.owner===owner)continue;
        const lo=other.start,hi=Math.min(end,other.end),delta=y+slope*(lo-start)-other.y;
        if(Math.abs(delta)<=.03&&Math.abs(delta+(slope-other.slope)*(hi-lo))<=.03){
          cuts.push([lo,hi]);other.cuts.push([lo,hi]);
        }
      }
      if(!owner)return;
      let cursor=start,free=0;
      for(const [lo,hi] of cuts.sort((a,b)=>a[0]-b[0])){
        free+=Math.max(0,lo-cursor);
        cursor=Math.max(cursor,hi);
      }
      strip+=(free+end-cursor)*Math.hypot(1,slope)/1000;
    });
  }
  return {strip,passageArea};
}
function takeoff(host,plan,spec){
  const box=document.createElement("details");
  box.className="ap-quantities";
  box.innerHTML="<summary>Massenermittlung</summary>";
  const warning=review(plan);
  if(warning)box.firstChild.textContent+=" · "+warning;
  box.ontoggle=()=>{
    if(!box.open||box.childElementCount>1)return;
    const rows=quantities(plan,spec),fmt=n=>n.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2});
    const add=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;box.append(el)};
    let total=0,net=0,volume=0,n=0;
    for(const r of rows){
      add("b",r.name+" · "+r.mm/10+" cm");
      add("div",fmt(r.net)+" m² netto · "+fmt(r.volume)+" m³ Beton");
      add("div",(r===rows[0]?"Perimeterdämmung am Rand":"Deckenranddämmung")+" · 12 cm · "+fmt(r.insulation)+" m³");
      if(r.foundation){
        add("div","Perimeterdämmung unter Platte · 12 cm · "+fmt(r.net)+" m² · "+fmt(r.foundation.xps)+" m³");
        add("div","Frostschutzkies · 15 cm · "+fmt(r.foundation.gravel)+" m³");
        add("div","Streifenfundament · 50 × 100 cm · "+fmt(r.foundation.concrete)+" m³ Beton");
      }
      net+=r.net;volume+=r.volume;
      for(const v of r.openings){
        add("div",v.kind+" · "+fmt(v.area)+" m² Abzug · "+fmt(v.length)+" m Rand · "+fmt(v.formwork)+" m² Schalung");
        total+=v.formwork;n++;
      }
    }
    add("b","Platten gesamt · "+fmt(net)+" m² · "+fmt(volume)+" m³");
    add("div",n+" Öffnungen · "+fmt(total)+" m² Leibungsschalung");
    const windows=windowTakeoff(plan,spec);
    if(windows.length){
      const meters=mm=>(mm/1000).toLocaleString("de-DE",{minimumFractionDigits:3,maximumFractionDigits:3})+" m";
      const total=rows=>meters(rows.reduce((s,r)=>s+r.width,0));
      const widths=new Map();
      for(const {width} of windows){
        const mm=Math.round(width);
        widths.set(mm,(widths.get(mm)||0)+1);
      }
      add("b","Fenster · "+windows.length+" St · "+total(windows));
      add("div",[...widths].sort(([a],[b])=>a-b).map(([mm,count])=>count+" × "+meters(mm)).join(" · "));
      const sills=windows.filter(w=>w.hasSill);
      if(sills.length){
        const quantity=total(sills);
        add("div","Fensterbank innen · "+quantity);
        add("div","Fensterbank außen · "+quantity);
      }
      const screens=windows.filter(w=>w.screen);
      if(screens.length)add("div","Insektenschutz · "+screens.length+" St · "+total(screens));
      for(const [type,title] of [["roller","Rollladenkasten"],["blind","Jalousiekasten"]]){
        const boxes=windows.filter(w=>w.shade===type);
        if(boxes.length)add("div",title+" · "+meters(boxes.reduce((s,r)=>s+r.box,0)));
      }
    }
    const sums=new Map();
    const sum=(key,value)=>sums.set(key,(sums.get(key)||0)+value);
    for(let i=0;i<spec.count;i++){
      const f=floor(plan,i);
      const rooms=f.rooms||[],owners=new Set(rooms.map(r=>r.owner));
      if(f.measureVersion===1){
        const edges=floorEdges(f,i);
        if(floorFinish(spec,i)>0)sum("Randdämmstreifen",edges.strip);
        if(edges.passageArea)sum("Boden in Innentürdurchgängen",edges.passageArea);
      }
      for(const r of [...rooms,...f.units.filter(u=>!owners.has(u.id)),...(f.halls||[f.hall])]){
        if(!r||r.removed)continue;
        for(const face of r.floorFaces||[r]){
          const holes=face.holes||[];
          if(!f.measureVersion&&floorFinish(spec,i)>0)sum("Randdämmstreifen",[face.points,...holes].reduce((s,p)=>s+perimeter(p),0)/1000);
          const finish=roomStamp(r)[2];
          if(finish!=="ohne Belag")sum("Belag · "+finish,(Math.abs(signedArea(face.points))-holes.reduce((s,p)=>s+Math.abs(signedArea(p)),0))/1e6);
        }
      }
    }
    for(const [name,value] of sums)add("div",name+" · "+fmt(value)+(name==="Randdämmstreifen"?" m":" m²"));
  };
  host.append(box);
}
function automaticHead(op,o){
  if(typeof op.autoHead==="boolean")return op.autoHead;
  // Older generated plans stored the stock glass height, measured from FOK.
  return op.owner!=="Manuell"&&(op.height==null||
    Math.abs(op.height+(op.sill??(o.style==="full"||op.balcony?0:o.sill))-o.height-o.sill)<.01);
}
function windowSill(op,o){
  return op.sill??(o.style==="full"||op.balcony?0:o.sill);
}
function openingLevels(op,o,rise,finish){
  if(op.kind!=="window")return {bottom:finish,top:Math.min(rise,finish+(op.height||(op.kind==="door"?2020:2100)))};
  const sill=windowSill(op,o);
  const bottom=sill===0?0:finish+sill;
  const top=automaticHead(op,o)?rise-300:bottom+(op.height??o.height);
  return {bottom,top:Math.min(rise,Math.max(bottom,top))};
}
// Intersect the actual trimmed wall solids with the wall axis, in local mm.
// The nominal CAD line can extend into a neighbouring wall at either end.
function contactSpans(spec){
  if(!(spec.len>0))return [];
  const spans=[],n=normal(spec.u);
  for(const ring of wallPieces(spec,0,spec.len)){
    const hits=[];
    let a=minus(ring.at(-1),spec.a),y=dot(a,n);
    for(const point of ring){
      const b=minus(point,spec.a),v=dot(b,n);
      if(Math.abs(v)<1e-5)hits.push(dot(b,spec.u));
      if(y*v<0)hits.push(dot(seg(a,b,y/(y-v)),spec.u));
      a=b;y=v;
    }
    if(hits.length>1)spans.push([Math.min(...hits),Math.max(...hits)]);
  }
  const joined=[];
  for(const [a,b] of spans.sort((x,y)=>x[0]-y[0])){
    if(b-a<.001)continue;
    const prev=joined.at(-1);
    if(prev&&a<=prev[1]+.002)prev[1]=Math.max(prev[1],b);
    else joined.push([a,b]);
  }
  return joined;
}
function openingAudit(f,spec,level,rise,finish){
  const spans=contactSpans(spec),checked=[],wall=f.walls[spec.index];
  const base=wall.offset||0,head=Math.min(rise,base+(wall.height||rise));
  const station=p=>dot(minus(p,spec.a),spec.u);
  const mm=x=>x.toFixed(1).replace(".",",")+" mm";
  const eps=2; // same tolerance as the structural opening check
  for(const list of ["doors","windows"]){
    f[list].forEach((raw,index)=>{
      if(raw.removed||raw.wall!==spec.index)return;
      const landing=raw.kind==="entry"&&level>0;
      if(landing&&f.mode!=="landing")return;
      const op=landing?{...raw,kind:"window",sill:raw.sill??900,height:raw.height??1250}:raw;
      const window=op.kind==="window"||list==="windows",type=window?"Fenster":"Tür";
      const part=(landing?"landingWindow":list==="windows"?"window":"door")+index;
      const [lo,hi]=[station(op.a),station(op.b)].sort((a,b)=>a-b);
      const {bottom,top}=openingLevels(op,f.options,rise,finish);
      const reasons=[],row={part,type,lo,hi,bottom,top,reasons,op};
      const intended=window&&automaticHead(op,f.options)?rise-300:
        bottom+(op.height??(window?f.options.height:op.kind==="door"?2020:2100));
      if(![lo,hi,bottom,top,intended].every(Number.isFinite)||hi-lo<=eps||top<=bottom)
        reasons.push("Öffnungsmaße ungültig");
      if(bottom<base-eps||intended>head+eps||top>head+eps)
        reasons.push("Öffnung außerhalb der Wandhöhe");
      if([op.a,op.b].some(p=>Math.abs(dot(minus(p,spec.a),normal(spec.u)))>eps))
        reasons.push("Öffnung neben der Wandachse");
      if(lo < -eps || hi>spec.len+eps)reasons.push("Öffnung außerhalb der Wandachse");
      if(!spans.length)reasons.push("Keine durchgehende Wandachse");
      else if(!spans.some(([a,b])=>lo>=a-eps&&hi<=b+eps)){
        const before=spans[0][0]-lo,after=hi-spans.at(-1)[1];
        if(before>eps)reasons.push("Wandanfang · "+mm(before)+" außerhalb der Kontaktachse");
        if(after>eps)reasons.push("Wandende · "+mm(after)+" außerhalb der Kontaktachse");
        if(before<=eps&&after<=eps)reasons.push("Unterbrechung im Wandanschluss");
      }
      for(const other of checked){
        if(Math.min(hi,other.hi)-Math.max(lo,other.lo)>eps&&Math.min(top,other.top)-Math.max(bottom,other.bottom)>eps){
          reasons.push("Überlappung mit "+other.type);
          other.reasons.push("Überlappung mit "+type);
        }
      }
      checked.push(row);
    });
  }
  return {spans,checked};
}
// Draw exposed edges only. Keep the underlying closed paths for hit testing,
// wall-specific hatching and selection. Partial overlaps occur at T joints.
function roomStamp(r){
  const finish=({tiles:"Fliesen",parquet:"Parkett",carpet:"Teppich",vinyl:"Vinyl",stone:"Naturstein",concrete:"Sichtbeton"})[r.finish]||"ohne Belag";
  return [r.name||"Raum",r.heating?"mit FBH":"ohne FBH",finish,Number(r.area||0).toFixed(2).replace(".",",")+" m²"];
}
// Dimensions in mm. The integrated housing follows the opening, never the moving sash.
// A 10 mm face projects beyond the facade so it remains visible without z-fighting.
function shadeBox(op,width,top){
  if(op.kind!=="window"||op.leaves===0||!["roller","blind"].includes(op.shade))return null;
  const {a,b}=op,L=length(a,b);
  if(!L||!(width>0))return null;
  const n=op.normal||[(a[1]-b[1])/L,(b[0]-a[0])/L];
  const edge=t=>move(seg(a,b,t),n,5);
  return {points:ribbon(edge(-250/L),edge(1+250/L),width+10),length:L+500,height:300,y:top,
    color:op.shade==="roller"?"#758390":"#506478"};
}
function shadeText(op){return op.shade==="blind"?"Jalousie":op.shade==="roller"?"Rollo":"ohne Rollo"}
function exposedEdges(rings,materials=[]){
  // Clip each edge against the other convex wall pieces. Projecting on
  // collinear edges alone misses a short return ending inside a thicker wall.
  const result=rings.map(()=>[]),pieces=[],edges=[],eps=.05;
  for(const [index,ps] of rings.entries())for(const ring of ps){
    const sign=Math.sign(signedArea(ring));
    if(!sign)continue;
    const piece={index,sides:[],lo:Infinity,hi:-Infinity,top:Infinity,bottom:-Infinity};
    ring.forEach((a,k)=>{
      const b=ring[(k+1)%ring.length],d=length(a,b);
      if(d<=eps)return;
      const u=minus(b,a).map(x=>x/d),n=normal(u).map(x=>x*sign);
      const e={piece,index,a,b,d,u,n,lo:Math.min(a[0],b[0]),hi:Math.max(a[0],b[0]),
        top:Math.min(a[1],b[1]),bottom:Math.max(a[1],b[1])};
      piece.lo=Math.min(piece.lo,e.lo);piece.hi=Math.max(piece.hi,e.hi);
      piece.top=Math.min(piece.top,e.top);piece.bottom=Math.max(piece.bottom,e.bottom);
      piece.sides.push(e);edges.push(e);
    });
    pieces.push(piece);
  }
  pieces.sort((a,b)=>a.lo-b.lo);
  for(const e of edges)for(const p of pieces){
    if(p.lo>e.hi+eps)break;
    if(p===e.piece||p.hi<e.lo-eps||p.bottom<e.top-eps||p.top>e.bottom+eps)continue;
    let a=0,b=e.d;
    for(const side of p.sides){
      const v=dot(e.u,side.n),h=dot(minus(e.a,side.a),side.n);
      const mid=dot(minus(side.a,e.a),e.u)+dot(e.u,side.u)*side.d/2;
      if(Math.abs(v)<1e-7||Math.abs(v)<.001&&Math.abs(v)*Math.min(e.d,side.d)<eps&&Math.abs(h+mid*v)<eps){
        // Suppress seams within one material. Keep exactly one visible
        // change of material, on the face drawn last.
        const gap=h+mid*v,parallel=dot(e.n,side.n)>0;
        if(gap < -eps || Math.abs(gap)<=eps && (parallel?e.index<p.index:
          e.index>p.index&&materials[e.index]!==materials[p.index])){b=0;break}
      }else if(v>0)a=Math.max(a,-h/v);
      else b=Math.min(b,-h/v);
      if(b<=a+eps)break;
    }
    if(b>a+eps)(e.cover??=[]).push([a,b]);
  }
  for(const e of edges){
    let s=0;
    for(const [a,b] of (e.cover||[]).sort((a,b)=>a[0]-b[0]).concat([[e.d,e.d]])){
      if(a>s+.05)result[e.index].push([move(e.a,e.u,s),move(e.a,e.u,a)]);
      s=Math.max(s,b);
    }
  }
  return result;
}
const floorFinish=(spec,i)=>Math.min(Math.max(0,spec.rise-2150),spec.floorBuildUps?.[i]??(i?160:170));
// The top floor displays the arriving flight. Other plans show the run up
// from this floor's finished surface to the next finished surface.
function stairHeight(plan,spec,level){
  const i=level>0&&level===spec.count-1?level-1:level;
  const f=plan.overrides?.find(r=>r.levels.includes(i))?.value||plan;
  return spec.rise+slabDepth(f)+floorFinish(spec,i+1)-floorFinish(spec,i);
}
function stairFlight(core,flightHeight){
  const steps=Math.max(3,Math.min(40,Math.round(core.steps||flightHeight/350)||8));
  const [a,b]=core.corners,risers=steps*2;
  return {steps,risers,jump:flightHeight/risers,going:length(a,b)*.5/steps};
}
function stairStamp(parent,[x,y],{risers,jump,going},maxWidth,maxHeight){
  if(!(risers>0&&jump>0&&going>0&&maxWidth>0&&maxHeight>0))return;
  const cm=mm=>(Math.round(mm+1e-6)/10).toFixed(1).replace(".",",")+" cm";
  const lines=[risers+" Steigungen","Stufenhöhe "+cm(jump),"Auftritt "+cm(going)];
  const font=Math.min(145,maxWidth/10.3,maxHeight/3.9);
  const add=(host,tag,attrs)=>{
    const el=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
    host.append(el);return el;
  };
  const stamp=add(parent,"g",{class:"ap-stair-stamp","pointer-events":"none","aria-label":lines.join(", ")});
  add(stamp,"rect",{x:x-5.15*font,y:y-1.95*font,width:10.3*font,height:3.9*font,fill:"#fff",stroke:"none"});
  const text=add(stamp,"text",{x,y,"font-size":font,"font-family":"Arial, sans-serif","text-anchor":"middle",fill:"#172838",stroke:"none"});
  for(const [k,line] of lines.entries())add(text,"tspan",{x,dy:k?1.18*font:-.84*font}).textContent=line;
}
// Furniture uses the same local millimetres as wall and door axes. Symbols
// never participate in picking wall parts or in the construction quantities.
function furnitureShape(parent,tag,attributes){
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attributes))node.setAttribute(k,String(v));
  parent.append(node);return node;
}
function furnitureSymbol(parent,obj,project,selected=false){
  const group=furnitureShape(parent,"g",{"data-furniture":obj.type});
  const [a,b,c,d]=obj.points.map(p=>project(p));
  const xy=(x,y)=>seg(seg(a,b,x),seg(d,c,x),y);
  const polygon=(points,fill,width=19)=>furnitureShape(group,"polygon",{
    points:points.map(p=>p.join(",")).join(" "),fill,stroke:selected?"#005ab0":"#234462","stroke-width":width});
  const detail=(x,y,w,h)=>polygon([xy(x,y),xy(x+w,y),xy(x+w,y+h),xy(x,y+h)],"#f1f8ff",13);
  if(obj.chair)polygon(obj.chair.map(p=>project(p)),"#c0d2df");
  polygon([a,b,c,d],obj.field?"none":selected?"#81cafa":"#d2e6f4",selected?38:22);
  if(["bed","singleBed","cot","care"].includes(obj.type)){
    detail(.07,.06,.86,.18);detail(.03,.31,.94,.65);
  }else if(["counter","desk","conference","pupil","console"].includes(obj.type)){
    detail(.24,.1,.52,.24);detail(.36,.52,.28,.2);
  }else if(["wardrobe","shelf","kitchen","locker","sofa","seat","files"].includes(obj.type)){
    const count=Math.max(1,Math.min(6,Math.round(obj.widthMm/720)));
    for(let i=0;i<count;i++)detail((i+.06)/count,.16,.88/count,.7);
  }else if(["wc","basin","shower","tub","roofPool"].includes(obj.type))detail(.12,.17,.76,.72);
  else detail(.1,.12,.8,.25);
  return group;
}
function storedLevel(plan,index){
  return plan?.overrides?.find(o=>o.levels.includes(index))?.value||plan;
}
function review(plan){
  const levels=[plan,...(plan.overrides||[]).map(r=>r.value)],reasons=[];
  if(levels.some(f=>f.partitionIncomplete))reasons.push("Raumaufteilung");
  if(levels.some(f=>f.metrics?.stale))reasons.push("Fachbericht nach Änderung erneut prüfen");
  if(levels.some(f=>f.furniture?.issues?.length||f.furniture?.rooms?.some(r=>r.issue||r.partial)))
    reasons.push("Möblierung");
  const report=plan.programReport;
  if(report?.placementPending||report?.unassigned||report?.missingRequiredM2||report?.roomShortfallM2||
      report?.accessCheck?.pending||(report?.placedRooms||0)<(report?.requestedRooms||0))reasons.push("Raumprogramm");
  return reasons.length?"Grundriss unvollständig · "+reasons.join(", "):"";
}
const portalId=(level,kind,index)=>"L"+level+"-"+kind+index;
// CAD, housing and Core use the authored room indices, never display-only split faces.
function buildingLinks({id,body}){
  const {automatic:plan,storeys}=body;
  if(!id||!plan||!matches(plan,body.free_points_mm)||storeys.levelIds?.length!==storeys.count||
      new Set(storeys.levelIds).size!==storeys.count)throw Error("Gebäude und Geschossbezüge prüfen.");
  return storeys.levelIds.map((storeyId,level)=>{
    const f=storedLevel(plan,level),walls=f.walls.concat(f.expandedRooms?[]:f.roomWalls||[]);
    const base="plan/"+id+"/"+storeyId+"/",portals=[],rooms=[],units=[];
    const address={schema:"vp-building-link/1",hostId:id,storeyId,level};
    for(const [index,room] of (f.roomBases||f.rooms||[]).entries()){
      const link={...address,roomId:base+"space"+index,owner:room.owner};
      const layout=f.furniture?.rooms.find(r=>r.group==="rooms"&&r.index===index);
      if(layout){
        if(layout.owner!==room.owner||layout.name!==room.name)throw Error("Möblierung und Raum prüfen.");
        link.furnitureCount=layout.objects?.length||0;
      }
      rooms.push(link);
    }
    // Measure indivisible units only when there are no individual room faces.
    const owners=new Set(rooms.map(r=>r.owner));
    for(const [index,unit] of (f.units||[]).entries()){
      if(unit.removed||owners.has(unit.id))continue;
      const link={...address,roomId:base+"room"+index,owner:unit.id};
      const layout=f.furniture?.rooms.find(r=>r.group==="units"&&r.index===index);
      if(layout){
        if(layout.owner!==unit.id)throw Error("Möblierung und Einheit prüfen.");
        link.furnitureCount=layout.objects?.length||0;
      }
      units.push(link);
    }
    for(const [kind,items] of [["door",f.doors.concat(f.expandedRooms?[]:f.roomDoors||[])],["window",f.windows]]){
      items.forEach((op,j)=>{
        const landing=level>0&&op.kind==="entry";
        if(op.removed||landing&&f.mode!=="landing")return;
        const wall=walls[op.wall];
        if(!wall||wall.removed)throw Error("Wand der Öffnung prüfen.");
        const link={...address,portalId:portalId(level,landing?"landingWindow":kind,j),
          boundaryId:base+"wall"+op.wall,exterior:!!wall.outside};
        for(const [key,field] of [["room","roomId"],["connectsTo","targetRoomId"]])if(key in op){
          const room=rooms[op[key]];
          if(!room||room.owner!==op.owner)throw Error("Raumbezug der Öffnung prüfen.");
          link[field]=room.roomId;
        }
        portals.push(link);
      });
    }
    return {...address,outline:f.outline||plan.outline,rooms,units,portals};
  });
}
function placementKey(level,row){
  const face=level[row.group]?.[row.index];
  return JSON.stringify([level.furniture.version,row.group,row.index,row.owner,row.name,
    face?.programRoom,face?.programIndex,face?.floorFaces,row.cuts,row.recipe]);
}
function restoreFurniture(plan,old){
  if(!old?.furniture||old.metrics?.stale)return;
  const count=plan.options?.count||1;
  for(const level of [plan,...(plan.overrides||[]).map(o=>o.value)]){
    // A regenerated layout may now cover several previously distinct floors.
    // Only carry an edit if all of them shared the same source layout.
    const sources=new Set();
    for(let i=0;i<count;i++)if(storedLevel(plan,i)===level)
      sources.add(i<(old.options?.count||1)?storedLevel(old,i):null);
    if(sources.size!==1)continue;
    const [previous]=sources;
    if(!level.furniture||!previous?.furniture||previous.metrics?.stale)continue;
    const edits=new Map(previous.furniture.rooms.filter(r=>r.edited).map(r=>[placementKey(previous,r),r]));
    level.furniture.rooms=level.furniture.rooms.map(r=>structuredClone(edits.get(placementKey(level,r))||r));
  }
}
function furnitureEditor(box,plan,levelIndex,url,redraw,mark,busy){
  box.replaceChildren();
  const level=storedLevel(plan,levelIndex),data=level?.furniture;
  box.hidden=!data;
  if(!data)return;
  const rows=data.rooms;
  const el=(parent,tag,text)=>{
    const node=document.createElement(tag);if(text!=null)node.textContent=text;
    parent.append(node);return node;
  };
  const button=(parent,text,action)=>{
    const b=el(parent,"button",text);b.type="button";b.onclick=action;return b;
  };
  const heading=el(box,"strong");
  if(data.feedback){
    const {before,after,expanded,reserve,doors,repartitioned,exchanged,shortenedM2}=data.feedback;
    const steps=[];
    if(expanded)steps.push(expanded+" erweitert aus Reserve "+reserve);
    if(exchanged?.length)steps.push("Raumlage getauscht");
    else if(repartitioned)steps.push("Trennwände angepasst");
    if(doors)steps.push(doors+" Türposition"+(doors>1?"en":"")+" angepasst");
    if(shortenedM2>0)steps.push("Flurenden gekürzt");
    const detail=el(box,"details");
    el(detail,"summary","Automatische Prüfung · "+before.placed+" → "+after.placed+" möbliert");
    el(detail,"div",steps.join(" · ")||"Ausgangsaufteilung beibehalten");
    const fmt=v=>v.toLocaleString("de-DE",{maximumFractionDigits:2})+" m²";
    el(detail,"div","Flächenziel erreicht · "+after.targetMet+" von "+after.rooms+" Räumen");
    el(detail,"div","Fehlfläche je Raum summiert · "+fmt(before.missingM2)+" → "+fmt(after.missingM2));
    el(detail,"div","Private Flure · "+fmt(before.corridorM2)+" → "+fmt(after.corridorM2));
    if(shortenedM2>0)el(detail,"div","Durch kürzere Flurenden je Geschoss eingespart · "+fmt(shortenedM2));
    if(Number.isFinite(before.sharedHallM2)&&Number.isFinite(after.sharedHallM2))
      el(detail,"div","Gemeinsame Flure · "+fmt(before.sharedHallM2)+" → "+fmt(after.sharedHallM2));
    if(Number.isFinite(before.circulationM2)&&Number.isFinite(after.circulationM2))
      el(detail,"div","Alle Flure je Geschoss · "+fmt(before.circulationM2)+" → "+fmt(after.circulationM2));
    el(detail,"div","Freie Einheiten · "+fmt(before.reserveM2)+" → "+fmt(after.reserveM2));
  }
  if(data.joint?.length){
    const detail=el(box,"details");
    const labels={partition:"Zuschnitt geändert",door:"Tür verschoben",swap:"Räume getauscht",passage:"Durchgang ergänzt"};
    const number=v=>v.toLocaleString("de-DE",{maximumFractionDigits:2});
    el(detail,"summary","Raumaufteilung und Wege · "+data.joint.filter(r=>r.changes.length).length+" von "+data.joint.length+" Einheiten angepasst");
    for(const {owner,changes,before,after} of data.joint){
      el(detail,"div",owner+" · "+([...new Set(changes)].map(k=>labels[k]).join(" · ")||"Aufteilung beibehalten"));
      el(detail,"small","Privater Flur · "+number(before.hallM2)+" → "+number(after.hallM2)+" m²");
      const walk=s=>s.unreachable?s.unreachable+" offen":number(s.longestM)+" m";
      el(detail,"small","Längster Weg ab Eingang · "+walk(before)+" → "+walk(after));
    }
  }
  if(data.wallShifts?.length||data.wallChains?.length||data.wallNetworks?.length){
    const area=v=>v.toLocaleString("de-DE",{minimumFractionDigits:2})+" m²";
    const name=i=>{
      const room=level.rooms[i];
      return room.name+(level.rooms.some(r=>r!==room&&r.owner===room.owner&&r.name===room.name)?" "+room.programIndex:"");
    };
    if(data.wallShifts?.length){
      const detail=el(box,"details");
      el(detail,"summary","Trennwände verschoben · "+data.wallShifts.length+
        (data.wallShifts.length===1?" Einzelverschiebung":" Einzelverschiebungen"));
      for(const move of data.wallShifts){
        el(detail,"div",move.owner+" · "+name(move.donor)+" → "+name(move.receiver));
        el(detail,"small",move.offsetMm.toLocaleString("de-DE")+" mm · abgegeben "+area(move.givenM2)+
          " · gewonnen "+area(move.gainedM2));
      }
    }
    if(data.wallChains?.length){
      const detail=el(box,"details");
      el(detail,"summary","Wandfolgen · "+data.wallChains.length+" auf diesem Geschoss");
      for(const {owner,rooms,steps,recoveredM2,addedRooms} of data.wallChains){
        el(el(detail,"div"),"strong",owner+" · "+rooms.length+" Räume · "+area(recoveredM2)+" weniger Fehlfläche"+
          (addedRooms?" · zusätzlich möbliert "+addedRooms:""));
        rooms.forEach(({index,beforeM2,afterM2},k)=>{
          el(el(detail,"div"),"small",name(index)+" · "+area(beforeM2)+" → "+area(afterM2));
          if(steps[k])el(el(detail,"div"),"small","↓ Trennwand um "+steps[k].offsetMm.toLocaleString("de-DE")+" mm verschoben");
        });
      }
    }
    if(data.wallNetworks?.length){
      const detail=el(box,"details");
      el(detail,"summary","Wandnetz und Flur · "+data.wallNetworks.length+" auf diesem Geschoss");
      for(const net of data.wallNetworks){
        el(el(detail,"div"),"strong",net.owner+" · "+net.rooms.length+(net.rooms.length===1?" Raum":" Räume"));
        if(net.savedM2)el(detail,"div","Privater Flur · "+area(net.hallBeforeM2)+" → "+area(net.hallAfterM2));
        el(el(detail,"div"),"small","Längster Weg ab Eingang · "+net.longestM.toLocaleString("de-DE")+" m");
        for(const axis of net.axes){
          const count=axis.walls.length;
          el(el(detail,"div"),"small",count+(count===1?" Wandabschnitt":" Wandabschnitte")+
            " um "+axis.offsetMm.toLocaleString("de-DE")+" mm verschoben");
        }
        for(const room of net.rooms){
          el(el(detail,"div"),"small",name(room.index)+" · "+area(room.beforeM2)+" → "+area(room.afterM2));
        }
        if(net.recoveredM2)el(detail,"div",area(net.recoveredM2)+" weniger Fehlfläche");
        if(net.addedRooms)el(detail,"div","Zusätzlich möbliert · "+net.addedRooms);
      }
    }
  }
  const repeats=Array.from({length:plan.options.count},(_,i)=>i).filter(i=>storedLevel(plan,i)===level);
  if(repeats.length>1)el(box,"small","Gemeinsame Aufteilung · Änderungen gelten für "+repeats.length+" gleiche Geschosse.");
  for(const issue of data.issues)el(box,"small",issue).className="ap-placement-error";
  const requested=data.requestedRooms??rows.length;
  if(!rows.length){heading.textContent=requested?"0 von "+requested+" Räumen aufgeteilt":"Keine zugeordneten Räume";return}
  const select=el(el(box,"label","Raum im Grundriss"),"select");
  const label=r=>r.owner+" · "+r.name+" · "+r.areaM2.toLocaleString("de-DE")+" m²"+(r.issue?" · offen":r.partial?" · teilweise":r.customItems?" · eigene Auswahl":"");
  rows.forEach((r,i)=>select.add(new Option(label(r),i)));
  select.selectedIndex=Math.max(0,rows.findIndex(r=>r.objects));
  const area=el(box,"div");area.className="ap-placement-body";
  let active=0,clear=true;
  function show(){
    const row=rows[select.selectedIndex],face=level[row.group][row.index].floorFaces?.[0];
    const partial=rows.filter(r=>r.partial).length;
    heading.textContent=rows.filter(r=>r.objects&&!r.partial).length+" von "+requested+" Räumen möbliert"+
      (partial?" · "+partial+" teilweise":"")+" · "+(levelIndex?levelIndex+". OG":"EG");
    select.selectedOptions[0].textContent=label(row);
    area.replaceChildren();
    const status=el(area,"output");status.setAttribute("aria-live","polite");
    let pending=false;
    const original=level[row.group][row.index];
    const locked=plan.program?.zones.some(z=>z.rooms.some(r=>r.locked&&
      (r.id===original.programRoom||row.group==="units"&&z.id===original.programZone)));
    if(row.cuts&&face&&!locked){
      const drawer=el(area,"details");el(drawer,"summary","Eigene Möbelauswahl");
      const content=el(drawer,"div");content.className="ap-placement-body";
      drawer.ontoggle=async()=>{
        if(!drawer.open||content.childElementCount)return;
        try{
          const body=JSON.stringify({schema:"vp-floor-catalog/1",includeFurnishing:true});
          const result=await (await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body})).json();
          if(!content.isConnected||content.childElementCount)return;
          if(!result.ok||result.furnishing.version!==data.version)throw Error("Ausstattungskatalog neu laden.");
          const catalogue=result.furnishing;
          const item=el(el(content,"label","Einzelmöbel auswählen"),"select");
          for(const [id,s] of Object.entries(catalogue.items).sort((a,b)=>a[1].name.localeCompare(b[1].name,"de")))
            item.add(new Option(s.name+" · "+s.widthMm+" × "+s.depthMm,id));
          el(content,"small","Beim Ergänzen und Entfernen bleiben die anderen Möbel an ihrer Position.");
          const actions=el(content,"div");actions.className="ap-placement-actions";
          button(actions,"Nur dieses Möbel",()=>apply(null,[{type:item.value}]));
          const specs=row.customItems||row.recipe.items||catalogue.kits[row.recipe.kit||catalogue.profiles[row.recipe.profile]].items;
          if(row.objects){
            const keep=row.objects.map(({x,y,angleDeg})=>({x,y,angleDeg}));
            button(actions,"Ergänzen",()=>apply([...keep,null],[...specs,{type:item.value}]));
            if(row.objects.length>1)button(actions,"Auswahl entfernen",()=>{
              const list=structuredClone(specs);
              let n=active;
              for(const [index,s] of list.entries()){
                const count=(s.places&&row.recipe.capacity)||s.count||1;
                if(n>=count){n-=count;continue}
                if(count===1)list.splice(index,1);
                else Object.assign(s,{places:false,count:count-1});
                break;
              }
              apply(keep.filter((_,i)=>i!==active),list);
            });
          }
          if(row.customItems)button(actions,"Vorlage laden",()=>apply(null,null));
        }catch(e){status.textContent=e.message}
      };
    }
    if(row.customItems)el(area,"small",row.partial?"Teilbelegung · Die vollständige Vorlage passte bei der Suche nicht.":"Eigene Auswahl · Abweichung von der Vorlage").className="ap-placement-error";
    if(row.issue){el(area,"small",row.issue).className="ap-placement-error";return}
    if(row.targetM2>row.areaM2)el(area,"small","Flächenvorgabe unterschritten · "+row.targetM2.toLocaleString("de-DE")+" m² benötigt.").className="ap-placement-error";
    if(row.specialist)el(area,"small","Sonderausstattung · Fachprüfung erforderlich.");
    const ns="http://www.w3.org/2000/svg";
    const svg=document.createElementNS(ns,"svg");area.append(svg);
    const xs=face.points.map(p=>p[0]),ys=face.points.map(p=>p[1]),a=Math.min(...xs),b=Math.min(...ys);
    svg.setAttribute("viewBox",[a-180,b-180,Math.max(...xs)-a+360,Math.max(...ys)-b+360].join(" "));
    svg.setAttribute("aria-label",row.name+" · Möbel verschieben");
    const path=ps=>"M"+ps.map(v=>v.join(",")).join("L");
    const draw=(pts,color,edge,width=14)=>furnitureShape(svg,"path",{
      d:path(pts)+"Z",fill:color,stroke:edge,"stroke-width":width});
    furnitureShape(svg,"path",{d:[face.points,...(face.holes||[])].map(p=>path(p)+"Z").join(" "),
      "fill-rule":"evenodd",fill:"white",stroke:"#253e54","stroke-width":65});
    if(clear){
      for(const q of row.access)draw(q,"#e2efe9","#639f84");
      for(const q of row.objects)draw(q.clear,"#67b28e27","#5b9c84").setAttribute("stroke-dasharray","50 38");
    }
    for(const q of row.swing)draw(q,"#fce5cc","#a65c1c");
    for(const q of row.cuts)draw([q.a,q.b],"none",q.kind==="glazing"?"#4890b9":"#c87927",72);
    const object=el(el(area,"label","Möbel oder Gerät"),"select");
    row.objects.forEach((o,i)=>object.add(new Option((i+1)+" · "+o.name+" · "+o.widthMm+" × "+o.depthMm+" mm",i)));
    object.selectedIndex=active;
    object.onchange=()=>{active=object.selectedIndex;show()};
    const fields=el(area,"div");fields.className="ap-placement-coords";
    const current=row.objects[active];
    function input(label,value){
      const f=el(el(fields,"label",label),"input");f.type="number";f.step="any";f.value=String(value);return f;
    }
    const x=input("X · mm",current.x),y=input("Y · mm",current.y),angle=input("Winkel · °",current.angleDeg);
    const actions=el(area,"div");actions.className="ap-placement-actions";
    button(actions,"90° drehen",()=>{angle.value=String((angle.valueAsNumber+90)%360);apply()});
    button(actions,"Position prüfen",()=>apply());
    const tools=el(area,"div");tools.className="ap-placement-actions";
    button(tools,"Freiräume",()=>{clear=!clear;show()}).setAttribute("aria-pressed",String(clear));
    button(tools,"Neu anordnen",()=>apply(null));
    el(area,"small","Möbel ziehen oder Mittelpunkt und Winkel eingeben. Grün zeigt Freiräume, Orange die Türbereiche.");
    async function apply(poses=row.objects.map((o,i)=>i===active?
      {x:x.valueAsNumber,y:y.valueAsNumber,angleDeg:angle.valueAsNumber}:{x:o.x,y:o.y,angleDeg:o.angleDeg}),items=row.customItems){
      if(pending)return;
      pending=true;busy(true);
      select.disabled=true;
      for(const f of area.querySelectorAll("button,input,select"))f.disabled=true;
      status.textContent="Positionen werden geprüft …";
      let message;
      try{
        const recipe=items?{...row.recipe,items}:row.recipe;
        const body={schema:"vp-room-placement/1",face,cuts:row.cuts,recipe,poses};
        const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
        const result=await response.json();
        if(!area.isConnected)return;
        if(!result.ok)throw Error(result.message||"Position prüfen.");
        if(items!==row.customItems)delete row.partial;
        if(items)row.customItems=items;else delete row.customItems;
        delete row.issue;
        Object.assign(row,result.placement,{edited:poses!==null||!!items});
        active=poses?.at(-1)===null?row.objects.length-1:Math.min(active,row.objects.length-1);
        mark();redraw();
      }catch(e){message=e.message}
      finally{
        busy(false);pending=false;select.disabled=false;
        if(area.isConnected){
          show();
          const out=area.querySelector("output");
          out.textContent=message||"Positionen geprüft und übernommen.";
          out.classList.toggle("ap-warn",!!message);
        }
      }
    }
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    row.objects.forEach((o,i)=>{
      const symbol=furnitureSymbol(svg,o,p=>p,i===active);
      symbol.onpointerdown=e=>{
        if(pending||e.button!==0||!e.isPrimary)return;
        e.preventDefault();active=i;object.selectedIndex=i;
        const start=local(e);symbol.setPointerCapture(e.pointerId);
        symbol.onpointermove=ev=>{
          const p=local(ev);
          symbol.setAttribute("transform","translate("+(p.x-start.x)+" "+(p.y-start.y)+")");
        };
        symbol.onpointercancel=()=>show();
        symbol.onpointerup=ev=>{
          const p=local(ev);symbol.onpointermove=null;
          if(Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<3){show();return}
          x.value=String(Math.round(o.x+p.x-start.x));y.value=String(Math.round(o.y+p.y-start.y));
          angle.value=String(o.angleDeg);apply();
        };
      };
    });
  }
  select.onchange=()=>{active=0;show()};show();
}
function drawing(plan,project=v=>v,labels=false,level=0,mode="architecture",part="",storeys={rise:plan.options.rise}){
  const source=plan;
  plan=floor(plan,level);
  const ns="http://www.w3.org/2000/svg",group=document.createElementNS(ns,"g");
  group.setAttribute("class","ap-drawing");
  group.setAttribute("stroke-dasharray","none");
  const add=(tag,attrs)=>{
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
    group.append(el);return el;
  };
  const path=ps=>"M"+ps.map(v=>project(v).join(",")).join("L");
  function region(r,c,id){
    if(r.removed)return;
    if(!uses&&!id.startsWith("balcony"))c=r.fill===true&&/^#[0-9a-f]{6}$/i.test(r.color)?r.color:"transparent";
    const surface=add("path",{d:[r.points,...(r.holes||[])].map(ps=>path(ps)+"Z").join(" "),"fill-rule":"evenodd",
      fill:part===id?"#91c3ff":c,stroke:"none","data-part":id});
    if(r.phase==="demolition"&&part!==id){surface.setAttribute("stroke","#ba3730");surface.setAttribute("stroke-width",24);surface.setAttribute("stroke-dasharray","70 40")}
  }
  function line(points,color,width,id){
    add("path",{d:path(points),stroke:id&&part===id?"#075dce":color,fill:"none","stroke-width":width,"data-part":id||""});
  }
  add("path",{class:"ap-perimeter",d:path(plan.outline.points)+"Z",fill:"none",stroke:"none"});
  const uses=mode==="units"||!labels;
  (plan.halls||[plan.hall]).forEach((r,i)=>{
    const id=i?"hall"+i:"hall";
    region(r,uses?"#f4e3bf":"#f2e7d7",id);
    if(!r.removed&&r.name&&labels&&r.points?.length){
      const [x,y]=project(r.stampPosition||r.label||r.points.reduce((s,p)=>s.map((v,k)=>v+p[k]/r.points.length),[0,0]));
      add("text",{x,y,"font-size":320,"text-anchor":"middle",fill:"#263e57",stroke:"none","data-part":id}).textContent=r.name;
    }
  });
  for(const [i,u] of plan.units.entries()){
    if(u.removed)continue;
    region(u,uses?palette[i%palette.length]:["#f2f7fc","#f5faf7","#fcf7f0"][i%3],"room"+i);
    if(labels&&(uses||!plan.rooms?.some(q=>q.owner===u.id))){
      const xy=u.stampPosition||u.label||u.points.reduce((s,v)=>s.map((x,j)=>x+v[j]/u.points.length),[0,0]);
      const [x,y]=project(xy);
      const text=add("text",{x,y,"data-part":"room"+i,"font-size":570,"font-weight":600,"text-anchor":"middle",fill:"#193855",stroke:"none"});
      const name=document.createElementNS(ns,"tspan");
      name.setAttribute("x",x);name.setAttribute("dy",-210);
      name.textContent=({housing:"Wohnung",office:"Büro",hotel:"Zimmer"})[plan.options.kind]||"Einheit";
      name.textContent=u.name||name.textContent+" "+(i+1);
      const area=document.createElementNS(ns,"tspan");
      area.setAttribute("x",x);area.setAttribute("dy",700);
      area.setAttribute("font-size",510);area.setAttribute("font-weight",400);
      area.textContent=u.area.toFixed(1).replace(".",",")+" m²";
      text.append(name,area);
    }
  }
  if(!uses)for(const [i,r] of (plan.rooms||[]).entries()){
    const color=({"Schlafen":"#e7effc","Kind 1":"#eee9fc","Kind 2":"#f8e8f2","Familienraum":"#faf2e5","Küche":"#edf5e6","Bad/WC":"#dceff4","Flur":"#e6e3db"})[r.name]||"#faf2e5";
    region(r,color,"space"+i);
    const [cx,cy]=project(r.stampPosition||r.label),font=Math.min(150,(r.font||320)*.5);
    const lines=roomStamp(r),x=cx-Math.min(6,Math.max(...lines.map(s=>s.length))*.23)*font,y=cy-1.22*font;
    const text=add("text",{x,y,"font-size":font,"text-anchor":"start",fill:"#172838",stroke:"none","data-part":"space"+i});
    for(const [k,line] of lines.entries()){
      const sub=document.createElementNS(ns,"tspan");
      sub.setAttribute("x",x);sub.setAttribute("dy",k?font*1.12:0);sub.textContent=line;
      text.append(sub);
    }
  }
  for(const [index,c] of plan.cores.entries()){
    // The core also contains lift shafts. The stair has its own hit surface.
    if(!c.noStair)region({...c,points:c.stairs?.length?c.stairs:c.corners,holes:[]},"#d1dce4","stair"+index);
    let detail="stair"+index;
    for(const [j,shaft] of c.shafts.entries()){
      detail="lift"+index+"-"+j;
      region({points:shaft},"#dcd3eb","lift"+index+"-"+j);
      if(shaft.length===4)for(let k=0;k<2;k++)line([shaft[k],shaft[k+2]],"#7d6a98",32,detail);
    }
    if(c.noStair)continue;
    detail="stair"+index;
    const [a,b,d,e]=c.reverse?[...c.corners.slice(2),...c.corners.slice(0,2)]:c.corners;
    const at=(x,z)=>seg(seg(a,b,x),seg(e,d,x),z);
    const flight=stairFlight(c,stairHeight(source,storeys,level)),n=flight.steps;
    if(c.name){
      const [x,y]=project(at(.5,.5));
      add("text",{x,y,"font-size":230,"text-anchor":"middle",fill:"#263e57",stroke:"#fff","stroke-width":32,"paint-order":"stroke","data-part":detail}).textContent=c.name;
    }
    for(let i=0;i<=n;i++)line([at(.25+i*.5/n,0),at(.25+i*.5/n,1)],"#5b6d84",28,detail);
    line([at(.25,.5),at(.75,.5)],"#445471",70,detail);
    line([at(.15,.25),at(.87,.25),at(.87,.75),at(.15,.75)],"#26435e",40,detail);
    line([at(.24,.65),at(.15,.75),at(.24,.85)],"#26435e",40,detail);
    if(labels){
      // Use the free space on the approach landing, clear of the return arrow.
      const size=Math.min(.22*length(a,b),.44*length(a,e));
      stairStamp(group,project(at(.125,.55)),flight,size,size);
    }
  }
  const paint=patterns(group);
  if(level>0)platforms(plan).forEach((points,i)=>{
    region({points},paint("decking"),"balcony"+i);
    line([points[1],points[2],points[3],points[0]],"#467b81",72,"balcony"+i);
    if(!labels)return;
    // The merged platform starts on the wall axis. Measure only its usable projection.
    const host=plan.windows[i],width=length(points[0],points[1]),depth=host.balcony;
    const center=seg(seg(points[0],points[1],.5),seg(points[3],points[2],.5),1-depth/(2*length(points[1],points[2])));
    const [x,y]=project(center),lines=[host.balconyName||"Balkon",(width*depth/1e6).toFixed(2).replace(".",",")+" m²"];
    const columns=Math.max(...lines.map(s=>s.length))*.61+1;
    const font=Math.min(150,Math.min(width,depth)*.88/columns),w=font*columns;
    const stamp=add("g",{class:"ap-balcony-stamp","data-part":"balcony"+i});
    const back=add("rect",{x:x-w/2,y:y-1.42*font,width:w,height:2.84*font,fill:"#fff",stroke:"none"});
    const text=add("text",{x,y,"font-size":font,"text-anchor":"middle",fill:"#172838",stroke:"none"});
    for(const [k,line] of lines.entries()){
      const span=document.createElementNS(ns,"tspan");
      span.setAttribute("x",x);span.setAttribute("dy",k?1.14*font:-.22*font);span.textContent=line;
      text.append(span);
    }
    stamp.append(back,text);
  });
  const specs=wallSpecs(plan);
  function stroke(ps,id,width=14,fill="none",close=false,dash=""){
    const selected=part===id&&id;
    const p=add("path",{d:typeof ps==="string"?ps:path(ps)+(close?"Z":""),stroke:selected?"#0652cb":"#17222f",fill,
      "stroke-width":selected?Math.max(width,24):width,"data-part":id});
    p.style.strokeLinejoin="miter";
    if(dash)p.style.strokeDasharray=dash;
    return p;
  }
  const rings=specs.map(w=>wallPieces(w)),visible=exposedEdges(rings,specs.map(w=>hatchFor(source,level,w)));
  for(const w of specs){
    const id="wall"+w.index;
    const hatch=hatchFor(source,level,w);
    const item=plan.walls[w.index];
    const outline=rings[w.index].map(r=>path(r)+"Z").join(" ");
    const el=stroke(outline,id,0,item.fill===true?patterns(group,hatch,item.color)(hatch):paint(hatch));
    el.setAttribute("stroke","none");
    if(visible[w.index].length){
      const edge=stroke(visible[w.index].map(path).join(" "),id,16);
      edge.setAttribute("stroke-linecap","square");
      if(item.phase==="demolition"&&part!==id){edge.setAttribute("stroke","#b22d25");edge.style.strokeDasharray="64 32"}
    }
    if(id===part){
      const tint=stroke(outline,id,15,"#1976ff");
      tint.setAttribute("fill-opacity",.48);
      tint.setAttribute("pointer-events","none");
      tint.setAttribute("data-selected-wall","true");
    }
    for(const cap of w.caps||[])stroke(cap,id,12,paint("insulation"),true);
    el.setAttribute("data-construction",w.kind);el.setAttribute("data-thickness",w.width);
    el.setAttribute("data-hatch",hatch);
  }
  function opening(op,id,glass){
    const w=specs[op.wall];if(!w)return;
    const L=length(op.a,op.b);if(L<2)return;
    const u=minus(op.b,op.a).map(x=>x/L),n=normal(u),half=w.width/2;
    const at=(x,y)=>move(move(op.a,u,x),n,y);
    const box=(x,y,X,Y,fill="#fff",width=12)=>stroke([at(x,y),at(X,y),at(X,Y),at(x,Y)],id,width,fill,true);
    const open=op.category!=="fixed"&&opened(source,level,id,plan);
    // Reveal faces are measured from the host, never from a generic opening depth.
    const fill=op.fill===true&&/^#[0-9a-f]{6}$/i.test(op.color)?op.color:"#fff";
    box(0,-half,L,half,part===id?"#b7d9ff":fill,glass?12:0);
    if(op.phase==="demolition"&&part!==id){
      const border=box(0,-half,L,half,"none",25);
      border.setAttribute("stroke","#b22d25");border.style.strokeDasharray="64 32";
    }
    if(op.leaves===0){for(const x of [0,L])stroke([at(x,-half),at(x,half)],id);return}
    if(glass){
      const inset=Math.min(48,half*.64);
      for(const x of [0,L-55])box(x,-inset,x+55,inset);
      const swing=open&&op.normal;
      const right=op.hinge==="right",start=at(right?L-56:56,0);
      const far=swing?move(start,op.normal,112-L):at(right?56:L-56,0);
      const nLeaf=swing?normal(op.normal):n;
      const full=(op.sill??(plan.options.style==="full"||op.balcony?0:plan.options.sill))===0;
      const pt=(t,s)=>move(seg(start,far,t),nLeaf,s);
      const count=op.leaves===2?2:op.leaves===1?1:L>1580?2:1,sign=op.normal&&dot(n,op.normal)>0?-1:1;
      for(let j=0;j<count;j++){
        const a=j/count+.006,b=(j+1)/count-.006;
        stroke([pt(a,-31),pt(b,-31),pt(b,31),pt(a,31)],id,11,op.fill===false?"none":"#e8f4fa",true);
        stroke([pt(a,0),pt(b,0)],id,6);
        if(!swing&&op.category!=="fixed"){
          const hinge=j?b:a,end=j?a:b;
          const tip=pt(hinge+Math.cos(.675)*(end-hinge),sign*(b-a)*(L-112)*Math.sin(.675));
          stroke([pt(hinge,0),tip],id,10,"none",false,full?"":"32 32");
          const arc=Array.from({length:10},(_,i)=>{const angle=i*.075;return pt(hinge+(end-hinge)*Math.cos(angle),sign*Math.sin(angle)*(b-a)*(L-112))});
          stroke(arc,id,9,"none",false,full?"":"26 37");
        }
      }
      if(labels){
        const label=shadeText(op),font=Math.min(122,(L-80)/(label.length*.55),half*.65);
        const [x,y]=project(at(L/2,-sign*(half+font*1.08)));
        const vec=minus(project(op.b),project(op.a));
        let angle=Math.atan2(vec[1],vec[0])*180/Math.PI;
        if(angle>90||angle<=-90)angle+=180;
        add("text",{x,y,transform:"rotate("+angle+" "+x+" "+y+")","font-size":font,"dominant-baseline":"middle","text-anchor":"middle",fill:"#162739",stroke:"none","data-part":id}).textContent=label;
      }
      if(op.sill>0)box(-12,-sign*half,L+12,-sign*(half+42),"#f9fafc",8);
      return;
    }
    const outer=(op.category||op.kind)==="entry"||op.kind==="lift";
    for(const x of [0,L-52]){
      if(outer)box(x,-half,x+52,half);
      else{
        box(x,-half-20,x+52,half+20);
        box(x===0?-32:L-52,-half-22,x===0?52:L+32,-half+2);
        box(x===0?-32:L-52,half-2,x===0?52:L+32,half+22);
      }
    }
    if(outer)stroke([at(52,-half),at(L-52,-half)],id,9,"none",false,"50 24");
    const panels=leaves(plan,op);
    if(!panels.length){box(52,-25,L-52,25);return}
    for(const panel of panels){
      const end=open?panel.end:panel.arc(0);
      if(outer)stroke(ribbon(panel.hinge,end,62),id,12,fill,true);
      else stroke([panel.hinge,end],id,18);
      stroke(Array.from({length:29},(_,i)=>panel.arc(Math.PI*i/56)),id,12,"none",false,open?"":"42 32");
    }
  }
  plan.windows.forEach((op,i)=>opening(op,"window"+i,true));
  plan.doors.forEach((op,i)=>{
    if(!level||op.kind!=="entry")opening(op,"door"+i,false);
    else if(plan.mode==="landing")opening({...op,sill:op.sill??900},"landingWindow"+i,true);
  });
  const system=plan.options.construction,section=plan.frameSection;
  if(Array.isArray(section)&&section.length<=5000&&["steel","timber","concrete"].includes(system)){
    const fill=system==="steel"?"#234865":patterns(group,system,system==="timber"?"#e6be8a":"#a8b8c5")(system);
    for(const cap of section){
      if(!Array.isArray(cap)||![4,12].includes(cap.length)||!cap.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))continue;
      const column=stroke(cap,"",system==="steel"?6:14,fill,true);
      column.setAttribute("data-column",system);
      column.setAttribute("pointer-events","none");
    }
  }
  if(plan.furniture&&!source.metrics?.stale&&!plan.metrics?.stale){
    const layer=add("g",{"pointer-events":"none","class":"ap-furniture"});
    for(const row of plan.furniture.rooms)for(const obj of row.objects||[])furnitureSymbol(layer,obj,project);
  }
  return group;
}
function ribbon(a,b,w){
  const k=w/length(a,b)/2,dx=(a[1]-b[1])*k,dz=(b[0]-a[0])*k;
  return [[a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz]];
}
// Build one non-indexed mesh with vertex colours. Ranges let physics skip other storeys.
function geometry(T,plan,storeys,at,mode="architecture",level=-1,gap=0,highlight="",highlightLevel=level,hiddenLevels=[],preview=false,capture=null){
  const ranges=[],colors=new Map();
  let color,size=0,pos=new Float32Array(32768),rgb=new Float32Array(32768);
  function reserve(extra){
    if(size+extra<=pos.length)return;
    const capacity=Math.max(size+extra,pos.length*2);
    if(capacity>33554432)throw Error("Bitte Modell in Gebäudeabschnitte aufteilen.");
    const p=new Float32Array(capacity),c=new Float32Array(capacity);
    p.set(pos);c.set(rgb);pos=p;rgb=c;
  }
  // Both hosts provide affine placement. Compute their transform once per building.
  const basePoint=at([0,0],0);
  const axis=v=>at(v,0).map((x,i)=>(x-basePoint[i])/1000);
  const X=axis([1000,0]),Z=axis([0,1000]);
  const place=([x,z],h)=>[basePoint[0]+x*X[0]+z*Z[0],basePoint[1]+h/1000,basePoint[2]+x*X[2]+z*Z[2]];
  let part,sections,highlightHere;
  function mark(key,kind){
    if(part)part.end=size/3;
    part={key,kind,start:size/3,end:size/3};
    sections.push(part);
  }
  function paint(hex){
    if(capture)return;
    if(highlightHere&&part?.key===highlight)hex="#186de7";
    if(!colors.has(hex))colors.set(hex,new T.Color(hex).toArray());
    color=colors.get(hex);
  };
  function vertex(v){
    pos[size]=v[0];rgb[size++]=color[0];
    pos[size]=v[1];rgb[size++]=color[1];
    pos[size]=v[2];rgb[size++]=color[2];
  }
  function tri(a,b,c){if(capture)return;reserve(9);vertex(a);vertex(b);vertex(c)}
  const reverse=[[0,2,1],[0,3,2]],forward=[[0,1,2],[0,2,3]];
  function faces(all){
    // Repeated jambs, treads, glass and walls are parallelograms.
    const ps=all[0];
    if(all.length===1&&ps.length===4){
      const [a,b,c,d]=ps;
      if(Math.abs(a[0]+c[0]-b[0]-d[0])+Math.abs(a[1]+c[1]-b[1]-d[1])<.001)
        return (b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])?reverse:forward;
    }
    const v=all.map(loop=>loop.map(p=>new T.Vector2(p[0],-p[1])));
    return T.ShapeUtils.triangulateShape(v[0],v.slice(1));
  }
  function prism(points,y,h,tint,holes=[]){
    if(h<.01)return;
    if(capture){capture({points,holes,y,h,tint,level:currentLevel,key:part.key,kind:part.kind,...(part.shade?{shade:part.shade}:{})});return}
    paint(tint);
    const all=[points,...holes],p=holes.length?all.flat():points,low=p.map(v=>place(v,y)),high=p.map(v=>place(v,y+h));
    for(const [a,b,c] of faces(all)){
      tri(high[a],high[b],high[c]);tri(low[c],low[b],low[a]);
    }
    let k=0;
    for(const r of all){
      for(let j=0;j<r.length;j++){
        const a=k+j,b=k+(j+1)%r.length;
        tri(low[a],low[b],high[b]);tri(high[b],high[a],low[a]);
      }
      k+=r.length;
    }
  }
  let currentLevel=0;
  const {count,rise}=storeys,zLevels=levels(plan,storeys);
  const layers=new Map();
  const buildup=j=>floorFinish(storeys,j);
  for(let i=0;i<count;i++){
    if((level>=0&&i!==level)||hiddenLevels.includes(i))continue;
    currentLevel=i;
    const f=floor(plan,i),o=f.options,base=zLevels[i]+i*gap,slab=slabDepth(f),h=rise;
    sections=[];part=null;
    const start=size/3,category=(i===0?"start":i===count-1?"end":"repeat");
    // Reuse triangulation of identical intermediate floors.
    // A selected component belongs to one instance of a repeating floor.
    highlightHere=highlight && i===highlightLevel;
    const finish=buildup(i),nextFinish=buildup(i+1);
    const cacheKey=!capture&&category==="repeat"&&!highlightHere&&!plan.overrides?.length?finish+"-"+nextFinish+"-"+JSON.stringify(plan.openStates?.[i]||{}):null;
    const cached=layers.get(cacheKey);
    if(cached){
      const first=cached.start*3,last=cached.end*3,n=last-first;
      reserve(n);
      pos.copyWithin(size,first,last);rgb.copyWithin(size,first,last);
      for(let j=size+1;j<size+n;j+=3)pos[j]+=(base-cached.base)/1000;
      size+=n;
      sections=cached.sections.map(s=>({...s,start:s.start+start-cached.start,end:s.end+start-cached.start,
        openLeafEnd:s.openLeafEnd&&s.openLeafEnd+start-cached.start}));
    }else{
      function plate(profile,y,depth,key,color){
        mark(key,"slab");
        prism(profile.points,y,depth,color,profile.holes);
        mark(key+"-rim","insulation");
        for(const {edge,core} of profile.edges)for(let k=0;k<edge.length;k++){
          const j=(k+1)%edge.length;
          prism([edge[k],edge[j],core[j],core[k]],y,depth,o.color||"#efeadf");
        }
      }
      const profile=slabProfile(f,i>0,i?floor(plan,i-1):f);
      const foundation=i?null:foundationProfile(plan,storeys);
      const thickness=i?slabDepth(floor(plan,i-1)):foundation.plateMm;
      if(foundation){
        const {outer,inner,insulationMm,gravelMm,heightMm}=foundation;
        const xps=base-thickness-insulationMm,gravel=xps-gravelMm;
        mark("footing","foundation");
        prism(outer,gravel-heightMm,heightMm,"#958f84",[inner]);
        mark("base-gravel","gravel");
        prism(profile.points,gravel,gravelMm,"#bca780",profile.holes);
        mark("base-xps","insulation");
        prism(profile.points,xps,insulationMm,"#80cbd1",profile.holes);
      }
      plate(profile,base-thickness,thickness,"slab","#d4dce4");
      if(mode==="units"||mode==="architecture"){
        const diagram=mode==="units";
        for(const [j,u] of f.units.entries()){
          if(u.removed||!diagram&&f.rooms?.some(q=>q.owner===u.id))continue;
          mark("room"+j,"room");
          for(const face of diagram?[u]:u.floorFaces||[u])
            prism(face.points,base,diagram?rise-250:Math.max(1,finish),diagram?palette[j%palette.length]:["#ead6b9","#e2c6a9","#e8d0b2"][j%3],face.holes);
        }
        if(!diagram)for(const [j,q] of (f.rooms||[]).entries()){
          mark("space"+j,"room");
          const floorColor=({tiles:"#d6d4cc",parquet:"#d9b795",carpet:"#a2abb9",vinyl:"#ccbaa3",stone:"#a7a4a0",concrete:"#b9bdbe"})[q.finish];
          prism(q.points,base,Math.max(1,finish),floorColor||({"Küche":"#ddddce","Bad/WC":"#b9d1da","Flur":"#c4cbd0","Schlafen":"#d9b795"})[q.name]||"#ead6b9",q.holes);
        }
        (f.halls||[f.hall]).forEach((r,j)=>{
          if(r.removed)return;
          mark(j?"hall"+j:"hall","room");
          for(const face of diagram?[r]:r.floorFaces||[r])
            prism(face.points,base,diagram?40:Math.max(1,finish),"#c4cbd0",face.holes);
        });
      }
      if(mode!=="plates"&&mode!=="facade")for(const [ci,c] of f.cores.entries()){
        for(const [si,shaft] of c.shafts.entries()){
          mark("lift"+ci+"-"+si,"lift");
          if(mode==="units")prism(shaft,base,rise,"#9588ba");
        }
        if(c.noStair)continue;
        mark("stair"+ci,"stair");
        const [a,b,d,e]=c.reverse?[...c.corners.slice(2),...c.corners.slice(0,2)]:c.corners;
        if(mode==="units"){prism(c.stairs,base,h,"#617387");continue}
        const flightHeight=stairHeight(plan,storeys,i);
        const {steps,jump}=stairFlight(c,flightHeight);
        const point=(x,z)=>seg(seg(a,b,x),seg(e,d,x),z);
        const landing=(x,X,y)=>prism([point(x,0),point(X,0),point(X,1),point(x,1)],y-156,168,"#c1b19a");
        landing(0,.25,base+finish-12);
        if(i===count-1&&level<0)continue;
        // A cut on the last floor shows the arriving flight through the opening.
        const lower=(i===count-1?base-rise-thickness+buildup(i-1):base+finish)-12;
        if(i===count-1&&i===0)continue;
        landing(.75,1,lower+flightHeight/2);
        function tread(x,X,z,Z,y){
          const pts=[point(x,z),point(X,z),point(X,Z),point(x,Z)];
          prism(pts,y-jump-45,jump+26,"#99836d");
          prism(pts,y-19,31,"#e0c49d");
        }
        for(let j=0;j<steps;j++){
          const x=.25+.5*j/steps,X=.25+.5*(j+1)/steps;
          tread(x,X,.035,.485,lower+(j+1)*jump);
          tread(x,X,.515,.965,lower+flightHeight-j*jump);
        }
        // Continuous inner handrails and posts follow both stair flights.
        for(const sign of [1,-1]){
          const z=sign===1?.47:.53;
          const rail=j=>lower+940+(sign===1?j*jump:flightHeight-j*jump);
          for(let j=0;j<=steps;j+=2){
            const x=.25+.5*j/steps;
            prism([point(x-.005,z-.01),point(x+.005,z-.01),point(x+.005,z+.01),point(x-.005,z+.01)],rail(j)-940,940,"#536479");
          }
          paint("#425568");
          const sides=[point(.25,z-.012),point(.25,z+.012),point(.75,z+.012),point(.75,z-.012)];
          const v=sides.map((p,j)=>place(p,rail(j<2?0:steps)));
          const w=sides.map((p,j)=>place(p,rail(j<2?0:steps)+52));
          tri(v[0],v[1],v[2]);tri(v[2],v[3],v[0]);tri(w[0],w[2],w[1]);tri(w[2],w[0],w[3]);
          for(let j=0;j<4;j++){
            const k=(j+1)%4;
            tri(v[j],v[k],w[k]);tri(w[k],w[j],v[j]);
          }
        }
      }
      if(mode==="architecture"||mode==="facade"){
        const decks=platforms(f),cuts=f.walls.map(()=>[]);
        const keys=new Map();
        f.windows.forEach((op,k)=>keys.set(op,"window"+k));
        f.doors.forEach((op,k)=>keys.set(op,"door"+k));
        for(const op of [...f.windows,...f.doors]){
          if(op.kind==="entry"&&i>0){
            if(f.mode==="landing"){
              const light={...op,kind:"window",sill:op.sill??900,height:op.height??1250};
              keys.set(light,"landingWindow"+f.doors.indexOf(op));cuts[op.wall].push(light);
            }
            continue;
          }
          cuts[op.wall].push(op);
        }
        const specs=wallSpecs(f);
        f.walls.forEach(({a,b,outside,rail},index)=>{
          if(mode==="facade"&&!outside)return;
          mark("wall"+index,"wall");
          const w=specs[index],thickness=w.width,len=w.len,tint=outside?o.color:w.kind==="shaft"?"#bcc3c9":"#e5e3dd";
          const item=f.walls[index],offset=item.offset||0,limit=Math.min(h,offset+(item.height||h));
          const housings=[];
          // Subtract both bearings from adjacent wall panels, including overlapping cuts.
          const block=(s,t,y,H,depth=thickness,c=tint,start=0)=>{
            if(c===tint&&depth===thickness)for(let k=start;k<housings.length;k++){
              const box=housings[k],lo=Math.max(s,box.s),hi=Math.min(t,box.t);
              if(lo>=hi||box.top<=y||box.bottom>=y+H)continue;
              block(s,lo,y,H,depth,c,k+1);
              block(hi,t,y,H,depth,c,k+1);
              if(y<box.bottom)block(lo,hi,y,box.bottom-y,depth,c,k+1);
              if(y+H>box.top)block(lo,hi,box.top,y+H-box.top,depth,c,k+1);
              return;
            }
            const high=Math.min(y+H,limit);
            y=Math.max(offset,y);H=high-y;
            if(t-s<=1||H<=0)return;
            if(depth!==thickness)prism(ribbon(seg(a,b,s/len),seg(a,b,t/len),depth),base+y,H,c);
            else for(const piece of wallPieces(w,s,t))prism(piece,base+y,H,c);
          };
          let last=0;
          const spans=cuts[index].map(op=>{
            const x=length(a,op.a),z=length(a,op.b);
            const s=Math.min(x,z),t=Math.max(x,z);
            const {bottom,top}=openingLevels(op,o,rise,finish);
            const box=shadeBox(op,thickness,top);
            if(box)housings.push({s:s-250,t:t+250,bottom:top,top:top+box.height});
            return {op,s,t,bottom,top,box};
          }).sort((l,r)=>l.s-r.s);
          for(const {op,s,t,box,bottom,top} of spans){
            block(last,s,0,rail?1050:h);
            const glass=op.kind==="window";
            block(s,t,0,bottom);if(!rail)block(s,t,top,h-top);
            if(box){
              mark(keys.get(op).replace(/^window/,"shade").replace(/^landingWindow/,"landingShade"),"shade");
              part.shade=op.shade;
              prism(box.points,base+box.y,box.height,box.color);
            }
            if(op.leaves===0){last=t;continue}
            mark(keys.get(op),glass?"window":"door");
            const access=glass&&op.balcony&&i>0,open=op.category!=="fixed"&&opened(plan,i,keys.get(op),f);
            const frame="#354855",liner="#607584";
            if(glass){
              // A recessed fixed frame, articulated sash, separate glass and sill.
              const inset=op.hinge==="right"?1-56/(t-s):56/(t-s);
              const u=seg(op.a,op.b,inset),v=seg(op.a,op.b,1-inset);
              const n=op.normal||[(op.a[1]-op.b[1])/(t-s),(op.b[0]-op.a[0])/(t-s)];
              const far=open?u.map((x,k)=>x-n[k]*(t-s-112)):v;
              const bar=(a,b,d,y,H,c)=>prism(ribbon(a,b,d),base+y,H,c);
              bar(u,far,12,bottom+48,top-bottom-111,"#87c6df");
              part.glassCount=size/3-part.start;
              bar(u,far,57,bottom+8,52,frame);bar(u,far,57,top-97,50,frame);
              for(const x of [0,1])bar(seg(u,far,x?1-45/(t-s):0),seg(u,far,x?1:45/(t-s)),62,bottom+53,top-bottom-140,frame);
              if(op.leaves===2||op.leaves==null&&t-s>1580)bar(seg(u,far,.485),seg(u,far,.515),62,bottom+53,top-bottom-140,frame);
              const pull=bottom+Math.min(1010,(top-bottom)*.55);
              if(op.category!=="fixed")bar(seg(u,far,.935),seg(u,far,.96),105,pull-65,130,liner);
              if(open)part.openLeafEnd=size/3;
              if(bottom>finish){
                block(s-38,t+38,bottom-45,45,thickness+145,"#b6bfc2");
                block(s-40,t+40,bottom-58,16,thickness+160,liner);
              }
              block(s,t,bottom,access?9:35,90,frame);
            }else if(op.kind==="lift"){
              block(s,t,bottom,top-bottom,48,"#838c9c");
              block((s+t)/2-12,(s+t)/2+12,bottom,top-bottom,56,frame);
            }else{
              for(const panel of leaves(f,op)){
                const hinge=panel.hinge,end=open?panel.end:panel.arc(0);
                const board=(u,v,d,y,H,c)=>prism(ribbon(seg(hinge,end,u),seg(hinge,end,v),d),base+finish+y,H,c);
                const doorH=top-finish-66;
                board(0,1,46,20,doorH,(op.category||op.kind)==="entry"?"#4d626d":"#a77b54");
                board(.09,.91,50,130,doorH-230,(op.category||op.kind)==="entry"?"#5f7783":"#bf956d");
                board(.89,.94,95,975,133,"#425566");
                board(.76,.93,126,1040,24,"#a4aeb3");
                if(open)part.openLeafEnd=size/3;
              }
            }
            block(s,t,top-47,47,glass?90:thickness+18,frame);
            for(const x of [s,t-52])block(x,x+52,bottom,top-bottom,glass?90:thickness+18,frame);
            if(access&&decks.has(f.windows.indexOf(op))){
              mark("balcony"+f.windows.indexOf(op),"balcony");
              const points=decks.get(f.windows.indexOf(op)),y=base+finish-10;
              prism(points,y-160,160,"#c3cdd5");
              for(const [u,v] of [[points[0],points[3]],[points[3],points[2]],[points[2],points[1]]]){
                const posts=Math.ceil(length(u,v)/1150);
                prism(ribbon(u,v,55),y+1010,50,"#3d5567");
                prism(ribbon(u,v,30),y+110,865,"#98b3bd");
                for(let j=0;j<=posts;j++){
                  const [x,z]=seg(u,v,j/posts);
                  prism([[x-22,z-22],[x+22,z-22],[x+22,z+22],[x-22,z+22]],y,1030,"#496171");
                }
              }
            }
            mark("wall"+index,"wall");
            last=t;
          }
          block(last,len,0,rail?1050:h);
          if(w.caps){
            mark("cap"+index,"insulation");
            for(const cap of w.caps)prism(cap,base+offset,limit-offset,o.color);
          }

          if(outside&&!rail&&["panels","timber","brick"].includes(o.cladding)){
            const pitch=o.cladding==="panels"?1250:o.cladding==="timber"?230:160;
            const seam=o.cladding==="brick"?"#c9947d":o.cladding==="timber"?"#946d50":"#677e8f";
            if(o.cladding==="brick"){
              for(let y=pitch;y<h;y+=pitch){
                let x=0;
                for(const span of spans){block(x,span.s,y,9,thickness+6,seam);x=span.t}
                block(x,len,y,9,thickness+6,seam);
              }
            }else{
              for(let x=pitch;x<len-16;x+=pitch)if(!spans.some(v=>x>=v.s-16&&x<=v.t))block(x,x+13,0,h,thickness+6,seam);
              if(o.cladding==="panels")block(0,len,h-24,24,thickness+6,seam);
            }
          }
        });
      }
      if(i===count-1&&level<0&&["architecture","facade"].includes(mode)){
        plate(slabProfile(f,false),base+h,slab,"cap","#b2babc");
      }
      if(part)part.end=size/3;
      sections=sections.filter(s=>s.end>s.start);
      if(cacheKey)layers.set(cacheKey,{base,start,end:size/3,sections});
    }
    ranges.push({start,end:size/3,storey:storeys.levelIds?.[i],level:i,parts:sections});
  }
  if(capture)return;
  const geo=new T.BufferGeometry(),Attribute=T.BufferAttribute||T.Float32BufferAttribute;
  geo.setAttribute("position",new Attribute(pos.subarray(0,size),3));
  geo.setAttribute("color",new Attribute(rgb.subarray(0,size),3));
  geo.computeVertexNormals();
  geo.userData.ranges=ranges;
  // Share two draw calls over all storeys. Keep vertex addresses stable for
  // component picking and for the editor's collision mesh.
  const panes=ranges.flatMap(r=>r.parts.filter(p=>p.glassCount));
  if(panes.length&&geo.setIndex){
    const count=size/3,opaque=count-panes.reduce((sum,p)=>sum+p.glassCount,0);
    const indices=new (count<65535?Uint16Array:Uint32Array)(count);
    let at=0,clear=opaque,i=0;
    for(const p of panes){
      while(i<p.start)indices[at++]=i++;
      while(i<p.start+p.glassCount)indices[clear++]=i++;
    }
    while(i<count)indices[at++]=i++;
    geo.setIndex(T.BufferAttribute?new T.BufferAttribute(indices,1):Array.from(indices));
    geo.addGroup(0,opaque,0);geo.addGroup(opaque,count-opaque,1);
    geo.userData.glass=true;
  }
  return geo;
}
// Components are addressed by building + actual project storey + local key.
// Keep the template compact instead of serializing repeated arrays of polygons.
function components(m,level){
  const f=floor(m.automatic,level),storey=m.storeys.levelIds?.[level]||m.storey_id;
  const rows=[];
  const add=(key,type,name,shape,detail="")=>rows.push({key,type,name,shape,detail,storey,
    ref:[m.element_ref,storey,key].join("/")});
  for(const [j,u] of f.units.entries()){
    const use=({housing:"Wohnung",office:"Büro",hotel:"Zimmer"})[f.options.kind]||"Einheit";
    if(!u.removed)add("room"+j,"Räume",u.name||use+" "+(j+1),u,u.area.toLocaleString("de-DE")+" m²");
  }
  (f.rooms||[]).forEach((q,i)=>add("space"+i,"Räume",q.name+" · "+q.owner,q,q.area.toLocaleString("de-DE")+" m²"));
  (f.halls||[f.hall]).forEach((r,j)=>!r.removed&&add(j?"hall"+j:"hall","Räume",r.name||(f.mode==="landing"?"Vorplatz "+(j+1):"Flur"),r));
  for(const [i,c] of f.cores.entries()){
    if(!c.noStair)add("stair"+i,"Treppen und Aufzüge",c.name||"Treppe "+(i+1),c.stairs,level+1===m.storeys.count?"Austritt":"Aufgang");
    c.shafts.forEach((s,j)=>add("lift"+i+"-"+j,"Treppen und Aufzüge","Aufzug "+(i+1)+"."+(j+1),s));
  }
  const span=s=>(length(s.a,s.b)/1000).toLocaleString("de-DE",{maximumFractionDigits:2})+" m";
  for(const [i,d] of f.doors.entries()){
    if(d.kind==="entry"&&level){
      if(f.mode==="landing")add("landingWindow"+i,"Fenster","Treppenhausfenster",d,span(d));
      continue;
    }
    const label=d.name||({entry:"Hauseingang",stair:"Treppentür",lift:"Aufzugstür",unit:"Eingangstür"})[d.kind]||"Tür";
    add("door"+i,"Türen",label+" "+d.owner.replace(/^hall(\d*)$/,(_,n)=>n?String(Number(n)+1):""),d,span(d));
  }
  wallSpecs(f).forEach(w=>add("wall"+w.index,"Wände",wallInfo(w),f.walls[w.index],span(w)));
  f.windows.forEach((w,i)=>add("window"+i,"Fenster","Fenster "+(i+1),w,span(w)));
  if(level>0)platforms(f).forEach((points,i)=>add("balcony"+i,"Balkone","Balkon "+(i+1),{points},span({a:points[0],b:points[1]})+" breit"));
  if(!level){
    const g=foundationProfile(m.automatic,m.storeys),core=slabProfile(f,false);
    add("base-xps","Gründung","Perimeterdämmung unter Bodenplatte",core,"12 cm");
    add("base-gravel","Gründung","Frostschutzkies",core,"15 cm");
    add("footing","Gründung","Streifenfundament",{points:g.outer,holes:[g.inner]},"50 × 100 cm");
  }
  add("slab","Decken",level?"Geschossplatte":"Bodenplatte",f.outline,((level?slabDepth(floor(m.automatic,level-1)):foundationProfile(m.automatic,m.storeys).plateMm)/10)+" cm");
  return rows;
}
function materials(T,geo,solid){
  if(!geo.userData.glass)return solid;
  return [solid,new T.MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:.32*solid.opacity,depthWrite:false,roughness:.16,side:T.DoubleSide})];
}
function solids(plan,storeys){
  const result=[];
  geometry(null,plan,storeys,([x,z],h)=>[x/1000,h/1000,z/1000],"architecture",-1,0,"",-1,[],false,p=>result.push(p));
  return result;
}
// The symbol uses the inward normal regardless of the hinge side.
function windowArcs(a,b,inward,settings){
  if(settings.category==="fixed"||settings.leaves===0)return [];
  const c=seg(a,b,.5);
  const pairs=settings.leaves===2?[[a,c],[b,c]]:settings.hinge==="right"?[[b,a]]:[[a,b]];
  return pairs.map(([p,q])=>[...Array.from({length:10},(_,i)=>{
    const angle=i*.075;
    return move(seg(p,q,Math.cos(angle)),inward,length(p,q)*Math.sin(angle));
  }),p]);
}
root.VPPlan={buildingLinks,portalId,review,furnitureEditor,restoreFurniture,measuredFloor,floorEdges,openingAudit,stairFlight,stairHeight,stairStamp,windowArcs,roomStamp,shadeText,shadeBox,exposedEdges,leaf,insetRing,levels,foundationProfile,quantities,windowTakeoff,slabProfile,floorFinish,openingLevels,automaticHead,solids,wallSpecs,wallPiece,wallPieces,hatchFor,hatchControl,patterns,wallInfo,geometry,openings,platforms,materials,drawing,floor,matches,toLocal,components};
})(globalThis);

(function(root){
"use strict";
const api=root.VPPlan;
const recent=new Map();
const profiles={housing:[75,42,110],house:[125,55,240],office:[140,55,340],hotel:[28,16,46],industrial:[450,100,1800],mixed:[90,45,210],public:[120,30,420],other:[80,30,200]};
const finishes={plaster:["Putz","#e5ddd0"],panels:["Platten","#95a7b3"],timber:["Holz","#b18560"],brick:["Klinker","#a86652"]};
api.display=new WeakMap();
api.view=function(parent,m,redraw){
  const current=api.display.get(m.automatic);
  if(!current?.part)return;
  const row=api.components(m,m.plan_level??0).find(r=>r.key===current.part);
  if(!row)return;
  const focus=document.createElement("button");
  focus.type="button";focus.title="Bauteilauswahl aufheben";
  focus.textContent=row.name+(row.detail?" · "+row.detail:"")+"  ×";
  focus.onclick=()=>{
    api.display.delete(m.automatic);focus.remove();
    document.querySelectorAll(".ap-parts [aria-pressed=true]").forEach(b=>b.setAttribute("aria-pressed","false"));
    redraw();
  };
  parent.append(focus);
};
// Grid values refer to finished plan dimensions between the OUTSIDE faces.
// The stored building line and outline describe wall axes, in millimetres.
const grids={
  concrete:{name:"Stahlbeton",step:50,joint:0,wall:320,inner:125},
  masonry:{name:"Mauerwerksbau",step:125,joint:10,wall:365,inner:115},
  timber:{name:"Holzbau",step:50,joint:0,wall:300,inner:125},
  steel:{name:"Stahlbau",step:100,joint:0,wall:300,inner:125}
};
api.gridSize=(axis,options,opening=false)=>{
  const {step,joint,wall}=grids[options.construction]||grids.masonry;
  const delta=opening?-joint:(options.wall||wall)+joint;
  return Math.max(step,Math.round((axis+delta)/step)*step-delta);
};
api.fitConstruction=(source,options,offsetPath)=>{
  const {ring,path=[],depth}=source;
  const fit=n=>api.gridSize(n,options);
  const delta=(p,q)=>p.map((x,i)=>x-q[i]),dist=v=>Math.hypot(...v);
  const along=path.length===2?delta(path[1],path[0]):ring.map((p,i)=>delta(p,ring[(i+1)%ring.length])).sort((a,b)=>dist(b)-dist(a))[0];
  const u=along.map(x=>x/dist(along)),v=[-u[1],u[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1];
  if(path.length>2&&offsetPath){
    // Preserve all bearings of a bent brush. Rebuild the swept path after
    // rounding its straight runs and width, keeping its midpoint stationary.
    const next=[path[0]];
    for(let i=1;i<path.length;i++){
      const d=delta(path[i],path[i-1]),size=dist(d);
      next.push(next.at(-1).map((x,k)=>x+d[k]*fit(size)/size));
    }
    const p=next.map(q=>q.map((x,k)=>x+(path.at(-1)[k]-next.at(-1)[k])/2));
    return {...source,path:p,depth:fit(depth),ring:offsetPath(p,fit(depth))};
  }
  const axes=[u,v].map((dir,i)=>{
    const coords=ring.map(p=>dot(p,dir)),min=Math.min(...coords),max=Math.max(...coords);
    const n=path.length===2?(i?depth:dist(along)):max-min;
    const c=path.length===2?(dot(path[0],dir)+dot(path[1],dir))/2:(min+max)/2;
    return {dir,c,ratio:fit(n)/n};
  });
  const put=p=>p.map((x,k)=>Math.round((x+axes.reduce((s,{dir,c,ratio})=>s+(dot(p,dir)-c)*(ratio-1)*dir[k],0))*1000)/1000);
  return {...source,ring:ring.map(put),path:path.map(put),depth:depth?fit(depth):0,
    ...(source.holes?.length?{holes:source.holes.map(h=>h.map(put))}:{})};
};
api.retainDetails=(plan,old)=>{
  if(!old)return plan;
  const {sectionLine,annotations,wallHatches}=old;
  const result={...plan,sectionLine,annotations};
  if(wallHatches){
    result.wallHatches={};
    for(const [key,edits] of Object.entries(wallHatches)){
      const i=Number(key);if(!Number.isInteger(i)||i<0||i>=plan.options.count)continue;
      const prev=api.wallSpecs(api.floor(old,i)),next=api.wallSpecs(api.floor(plan,i));
      const keep={};
      for(const [k,h] of Object.entries(edits||{})){
        const w=prev[k],b=next[k];
        if(w&&b&&w.kind===b.kind&&Math.hypot(...w.a.map((v,j)=>v-b.a[j]))<350&&Math.hypot(...w.b.map((v,j)=>v-b.b[j]))<350)keep[k]=h;
      }
      result.wallHatches[i]=keep;
    }
  }
  return result;
};
const basics=[
  ["wall","Außenwand",365,100,650],["inner","Innenwand",115,80,300],
  ["slab","Geschossdecke",200,100,1000],["window","Fensterbreite",1260,500,4500],
  ["sill","Brüstung",900,0,2500],["spacing","Fensterraster",3000,900,9000],
  ["balconyWidth","Balkonbreite",3200,1200,6000],["balcony","Balkontiefe",1500,0,3000]
];
api.dimensions=(host,options,edit)=>{
  const box=document.createElement("details");
  box.className="ap-basics";
  box.innerHTML='<summary>Grundmaße · cm</summary><div><label class="ap-construction">Bauweise<select name="construction">'+
    Object.entries(grids).map(([v,g])=>'<option value="'+v+'">'+g.name+'</option>').join("")+'</select><span></span></label><button type="button" class="ap-preset">Wandstärken und Raster übernehmen</button>'+basics.map(([k,label,_,min,max])=>
    '<label>'+label+'<input type="number" step="0.1" required min="'+min/10+'" max="'+max/10+'" name="'+k+'"></label>').join("")+'</div><small>Balkontiefe 0 schaltet Balkone aus. Über Fenstern bleiben mindestens 30 cm frei.</small><output></output>';
  const input=k=>box.querySelector('[name="'+k+'"]');
  const method=input("construction"),hint=box.querySelector(".ap-construction span");
  const describe=()=>hint.textContent=method.value==="masonry"?"12,5 cm Raster · Außenmaß −1 cm · Öffnung +1 cm":
    grids[method.value].step/10+" cm Raster für Außenmaße und Fenster";
  function set(o){
    method.value=Object.hasOwn(grids,o?.construction)?o.construction:"masonry";
    for(const [k,,v] of basics)input(k).value=String((o?.[k]??v)/10);
    describe();
  }
  const snapOpening=()=>{
    const field=input("window");
    if(field.checkValidity())field.value=String(api.gridSize(field.valueAsNumber*10,{construction:method.value},true)/10);
  };
  method.onchange=()=>{
    const g=grids[method.value];
    input("wall").value=g.wall/10;input("inner").value=g.inner/10;
    snapOpening();describe();
  };
  box.querySelector(".ap-preset").onclick=()=>method.dispatchEvent(new Event("change",{bubbles:true}));
  input("window").onchange=snapOpening;
  set(options);host.append(box);
  function read(){
    const values={construction:method.value};
    for(const [k] of basics){
      const el=input(k);
      if(!el.checkValidity())throw Error("Grundmaße prüfen.");
      values[k]=Math.round(el.valueAsNumber*10);
    }
    return values;
  }
  if(edit){
    let version=0;
    box.onchange=async e=>{
      e.stopPropagation();
      const seq=++version,out=box.querySelector("output");
      try{
        out.textContent="Aktualisieren …";
        await edit(read(),()=>box.isConnected&&seq===version,e.target===method);
        if(seq===version)out.textContent="";
      }catch(e){if(seq===version)out.textContent=e.message}
    };
  }
  return {box,set,read};
};
// Programme drafts belong to this editor instance. Only the server resolves
// the catalogue, repeated floors and the areas used to generate proposals.
function roomProgram(box,url,changed){
  let draft, catalog, count, active=0, serial=0, version=0, running, previous, lastSummary, lastResult;
  let coreCount=0,pinned=false;
  const topologies={independent:"Getrennte Kerne",linked:"Verbindungsflur",ring:"Ringflur"};
  const separations={entry:"Getrennte Eingänge",core:"Getrennte Kerne",route:"Kreuzungsfreie Wege",network:"Getrennte Flurnetze"};
  const resources={entry:"Eingang",core:"Kern",lift:"Aufzüge im Kern",stair:"Treppe im Kern",
    hall:"Gemeinsamer Flur",segment:"Sperrlinie",unit:"Einheitstür",zone:"Bereich",room:"Raum"};
  const operations=[["both","Beide"],["normal","Normalbetrieb"],["reduced","Reduziert"]];
  let showTraffic,trafficMode="normal";
  const el=(parent,tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    if(cls)node.className=cls;
    parent.append(node);return node;
  };
  const row=parent=>el(parent,"div",null,"ap-program-row");
  function button(parent,text,action){
    const b=el(parent,"button",text);b.type="button";b.onclick=action;return b;
  }
  function select(parent,label,choices,value,update){
    const s=el(el(parent,"label",label),"select");
    for(const [id,title] of choices)s.add(new Option(title,id));
    if(value!=null)s.value=String(value);
    if(update)s.onchange=()=>update(s.value);
    return s;
  }
  function input(parent,label,value,update,numeric=false){
    const field=el(el(parent,"label",label),"input");
    if(numeric){field.type="number";field.step=numeric==="area"?".01":"1";field.min="0"}
    field.value=value??"";
    field.oninput=()=>update(numeric?(field.value===""?null:field.valueAsNumber):field.value);
    return field;
  }
  const fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2})+" m²";
  const floor=i=>i?i+". OG":"EG";
  function flowFields(parent){
    if(!catalog.flowDefaults)return;
    const block=el(parent,"details",null,"ap-flow-settings");
    const flow=draft.flow;
    el(block,"summary","Personenströme und Kapazitäten · "+(flow?"aktiv":"aus"));
    select(block,"Flurdimensionierung",[["off","Aus"],["measure","Nur prüfen"],["size","Prüfen und aufweiten"]],
      !flow?"off":flow.resize?"size":"measure",v=>{
        if(v==="off")delete draft.flow;
        else{
          draft.flow??=structuredClone(catalog.flowDefaults);
          draft.flow.resize=v==="size";
          draft.adaptHall=draft.optimizeNetwork=true;
          draft.networkTopology??="compare";
        }
        redraw();box.querySelector(".ap-flow-settings").open=true;
      });
    if(!flow)return;
    el(block,"small","Projektannahmen für eine gleichmäßige Spitzenlast. Die Platzzahl je Raum wird auf die aktiven Gruppen verteilt.");
    const number=(parent,item,key,label,min,max)=>{
      const field=input(parent,label,item[key],v=>{item[key]=v;changed()},true);
      field.min=min;field.max=max;
    };
    for(const [key,name] of operations.slice(1)){
      el(block,"strong",name);
      const grid=el(block,"div",null,"ap-program-grid");
      number(grid,flow[key],"minutes","Zeitfenster · min",1,1440);
      number(grid,flow[key],"percent","Belegung · %",0,100);
    }
    el(block,"strong","Kapazitätsannahmen");
    const grid=el(block,"div",null,"ap-program-grid");
    number(grid,flow,"hallPerM","Flur · Pers./min je m",1,1000);
    number(grid,flow,"doorPerM","Tür · Pers./min je m",1,1000);
    number(grid,flow,"stairPerFlight","Treppenlauf · Pers./min",1,1000);
    number(grid,flow,"liftPlaces","Plätze je Aufzug",1,500);
    number(grid,flow,"liftCycleS","Umlaufzeit · s",1,3600);
    number(grid,flow,"fallbackPlaces","Fehlende Plätze ersetzen",0,100000);
    if(flow.resize)number(grid,flow,"maxHallMm","Aufweitung bis · mm",1000,4000);
    el(block,"small","0 als Ersatzwert lässt Räume ohne Platzzahl offen. Gewichte und Richtungen unter „Wege zum Raum“ einstellen. Die Obergrenze betrifft nur Aufweitungen durch Personenströme.");
    if(!catalog.sizingDefaults)return;
    select(block,"Bauteilbemessung",[["off","Bestand der Variante prüfen"],["auto","Nach Spitzenlast dimensionieren"]],
      flow.sizing?"auto":"off",v=>{
        if(v==="off")delete flow.sizing;
        else flow.sizing=structuredClone(catalog.sizingDefaults);
        redraw();box.querySelector(".ap-flow-settings").open=true;
      });
    const sizes=flow.sizing;
    if(!sizes)return;
    const fields=el(block,"div",null,"ap-program-grid");
    for(const [key,name] of [["doors","Türbreiten"],["stairs","Treppenräume"],["lifts","Aufzugsgruppen"],["addCore","Zusätzlicher Kern"]]){
      select(fields,name,[["1","Mitprüfen"],["0","Beibehalten"]],sizes[key]?1:0,v=>{
        sizes[key]=v==="1";changed();
      });
    }
    number(fields,sizes,"maxDoorMm","Türbreite bis · mm",1000,3000);
    number(fields,sizes,"singleLeafMm","Einflügelig bis · mm",900,1500);
    number(fields,sizes,"maxFlightMm","Laufbreite bis · mm",1100,2200);
    number(fields,sizes,"maxCarsPerCore","Aufzüge je Kern bis",1,12);
    if(flow.resize)number(fields,sizes,"landingMm","Flur bei Kernumbau · mm",1200,4000);
    el(block,"small","Der Durchsatz der Treppe gilt für 1.057,5 mm Laufbreite. Feste Kernlagen und Aufzugzahlen bleiben erhalten. Die Werte dienen dem Variantenvergleich.");
  }
  const all=()=>Array.from({length:count},(_,i)=>i);
  const ids=()=>draft.zones.flatMap(z=>[z,...z.rooms]);
  function id(prefix){
    let key;
    do{key=prefix+(++serial)}while(ids().some(o=>o.id===key));
    return key;
  }
  function redraw(){render();changed()}
  function studyPreview(node,p){
    node.replaceChildren();
    const mm=v=>v.toLocaleString("de-DE",{maximumFractionDigits:3});
    const names=catalog.furnishing.items;
    const dims=mm(p.widthMm/1000)+" × "+mm(p.depthMm/1000)+" m";
    el(node,"strong",p.contour?fmt(p.netM2)+" lichte Raumfläche":dims+" · "+fmt(p.rectangleM2));
    if(p.contour)el(node,"small","Außenmaße "+dims+" · Zugang an Kante "+(p.door.edge+1));
    const ns="http://www.w3.org/2000/svg";
    const svg=document.createElementNS(ns,"svg");
    const w=p.widthMm,d=p.depthMm,unit=Math.max(w,d)/260;
    const draw=(name,attr)=>{
      const shape=document.createElementNS(ns,name);
      for(const [k,v] of Object.entries(attr))shape.setAttribute(k,v);
      svg.append(shape);return shape;
    };
    svg.setAttribute("viewBox",[-5*unit,-5*unit,w+10*unit,d+10*unit].join(" "));
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label","Ausstattung und freie Flächen im lichten Raum");
    const boundary=p.contour?{d:[p.contour.ring,...p.contour.holes].map(ring=>
      "M"+ring.map(pt=>pt.join(",")).join("L")+"Z").join(" "),"fill-rule":"evenodd"}:{width:w,height:d};
    const perimeter=props=>draw(p.contour?"path":"rect",{...boundary,...props});
    draw("rect",{width:w,height:d,fill:"#e4e9ef"});
    perimeter({fill:"#fff"});
    const colors={object:"#204a6e",occupied:"#73899f",turn:"#98dec4",route:"#e0f6ee",
      approach:"#c7ecdf",swing:"#fbd699",field:"#b5cfee"};
    const order=["route","approach","rear","left","right","field","turn","occupied","object","swing"];
    const labels=[];
    for(const part of [...p.shapes].sort((a,b)=>order.indexOf(a.role)-order.indexOf(b.role))){
      const [x,y,width,height]=part.box,role=part.role;
      const obj=role==="object"||role==="field";
      const shape=part.points?{points:part.points.map(pt=>pt.join(",")).join(" ")}:{x,y,width,height};
      const rect=draw(part.points?"polygon":"rect",{...shape,fill:colors[role]||"#c7ecdf",
        stroke:obj?"#ffffff":"#55a88e","stroke-width":(obj?1:.5)*unit,
        "stroke-dasharray":obj?"none":3*unit+" "+2*unit});
      if(part.type){
        const title=document.createElementNS(ns,"title");
        title.textContent=names[part.type].name+" · "+(part.dimensionsMm||[width,height]).map(mm).join(" × ")+" mm";rect.append(title);
      }
      if(obj){
        const name=names[part.type].name;
        if(!labels.includes(name))labels.push(name);
        if(Math.min(width,height)>10*unit){
          const text=draw("text",{x:x+width/2,y:y+height/2,fill:role==="field"?"#143858":"#fff",
            "text-anchor":"middle","dominant-baseline":"central","font-size":Math.min(14*unit,height*.7,width*.7)});
          text.textContent=labels.indexOf(name)+1;
        }
      }
    }
    perimeter({fill:"none",stroke:"#163451","stroke-width":2.5*unit});
    const {hinge,latch,tip}=p.door;
    const line=(a,b,color,scale)=>draw("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:color,"stroke-width":scale*unit});
    line(hinge,latch,"#e59620",5);
    if(tip)line(hinge,tip,"#9f5900",2.5);
    node.append(svg);
    el(node,"small",labels.map((v,i)=>(i+1)+" "+v).join(" · "));
    el(node,"small","Grün · Bewegung und Zugang   /   Orange · Tür");
    if(p.contour)el(node,"small","Grau · außerhalb oder ausgespart. "+
      (p.arrangement==="shifted"?"Objekte entlang des Zugangs versetzt.":"Alle dargestellten Flächen liegen innerhalb der Kontur."));
    el(node,"small","Belegt "+fmt(p.blockedM2)+" · Bewegung "+fmt(p.clearM2)+" · Rest "+fmt(p.residualM2));
    el(node,"small","Rangieren "+p.turnMm+" × "+p.turnMm+" mm · Zugang "+p.door.widthMm+" mm");
    el(node,"small","Vorgabe "+fmt(p.minimumM2)+" · Bedarf je Raum "+fmt(p.requiredM2));
    if(p.specialist)el(node,"small","Sondernutzung · Feld- und Gerätedaten am Projekt prüfen.","ap-study-alert");
  }
  function contourFields(parent,config){
    const box=el(parent,"details");
    el(box,"summary",config.contour?"Raumkontur · vorgegeben":"Raumkontur · frei");
    const presets={
      angle:["L-Form",[[0,0],[6200,0],[6200,3500],[3400,3500],[3400,4900],[0,4900]]],
      court:["U-Form",[[0,0],[8000,0],[8000,6000],[5500,6000],[5500,3400],[2800,3400],[2800,6000],[0,6000]]],
      slant:["Schräge Wände",[[0,1200],[5200,0],[5800,3800],[3600,5100],[0,4700]]],
      column:["Raum mit Stütze",[[0,0],[7200,0],[7200,5400],[0,5400]],[[[3600,2100],[4000,2100],[4000,2500],[3600,2500]]]],
      custom:["Eigenes Polygon",[[0,0],[6000,0],[6000,5000],[0,5000]]]
    };
    const choices=[["","Keine feste Kontur"],...Object.entries(presets).map(([id,r])=>[id,r[0]])];
    const form=select(box,"Form auswählen",choices,config.contour?"custom":"",key=>{
      if(!key)delete config.contour;
      else{
        const [,ring,holes=[]]=presets[key];
        config.contour=structuredClone({ring,holes});
      }
      update();changed();
    });
    const edit=el(box,"div",null,"ap-contour");
    const format=ring=>ring.map(pt=>pt.join(" ")).join(", ");
    const parse=txt=>txt.split(",").map(pair=>pair.trim().split(/\s+/).map(v=>/^-?\d+$/.test(v)?Number(v):null));
    function update(){
      edit.replaceChildren();
      const c=config.contour;
      box.querySelector("summary").textContent=c?"Raumkontur · vorgegeben":"Raumkontur · frei";
      if(!c)return;
      el(edit,"small","Lichte Eckpunkte in mm. Je Punkt x und y durch Leerzeichen trennen, zwischen Punkten ein Komma setzen.");
      const outline=el(el(edit,"label","Außenring"),"textarea");
      outline.rows=3;outline.value=format(c.ring);
      outline.oninput=()=>{c.ring=parse(outline.value);form.value="custom";changed()};
      const holes=el(el(edit,"label","Aussparungen · eine pro Zeile"),"textarea");
      holes.rows=2;holes.value=(c.holes||[]).map(format).join("\n");
      holes.placeholder="z. B. 500 500, 900 500, 900 900, 500 900";
      holes.oninput=()=>{c.holes=holes.value.split("\n").filter(l=>l.trim()).map(parse);form.value="custom";changed()};
      const fields=el(edit,"div",null,"ap-program-grid");
      const edge=input(fields,"Türkante ab 1",c.entry?c.entry.edge+1:"",v=>{
        if(v==null)delete c.entry;
        else c.entry={edge:v-1,offsetMm:offset.valueAsNumber||0};
        offset.disabled=!c.entry;changed();
      },true);
      edge.placeholder="Automatisch";edge.min="1";
      const offset=input(fields,"Versatz · mm",c.entry?.offsetMm??0,v=>{
        if(c.entry)c.entry.offsetMm=v;
        changed();
      },true);
      offset.disabled=!c.entry;
      el(edit,"small","Kante 1 führt vom ersten zum zweiten Punkt. Der Versatz beginnt am Kantenanfang und endet an der ersten Öffnungskante.");
    }
    update();
  }
  function equipmentFields(parent,r){
    const catalogData=catalog.furnishing;
    const config=r.furnishing;
    const kit=config?.kit||r.kitHint||catalogData.profiles[r.profile];
    const example=catalogData.kits[kit];
    const refresh=()=>{render(r.id);changed()};
    select(parent,"Raumgröße",[["manual","Flächenvorgabe"],["auto","Ausstattung und Freiraum"]],
      config?"auto":"manual",v=>{
        if(v==="manual")delete r.furnishing;
        else r.furnishing={kit};
        refresh();
      });
    if(!config)return;
    select(parent,"Ausstattung",Object.entries(catalogData.kits).map(([k,v])=>[k,v.name]),kit,v=>{
      config.kit=v;delete config.items;refresh();
    });
    select(parent,"Reihenaufteilung",[["1","Breiten optimieren"],["0","Bisherige Aufteilung"]],
      config.optimize===false?"0":"1",v=>{config.optimize=v==="1";changed()});
    const preview=el(parent,"div",null,"ap-study");preview.dataset.study=r.id;
    contourFields(parent,config);
    const entries=config.items||structuredClone(example.items);
    const update=()=>{config.items=entries;changed()};
    function optional(container,text,object,key,trigger,placeholder){
      const field=input(container,text,object[key],v=>{
        if(v==null)delete object[key];else object[key]=v;
        trigger();
      },true);
      field.placeholder=placeholder||"Automatisch";field.min="1";
    }
    const items=el(parent,"details");
    el(items,"summary","Möbel und Maße · "+entries.length);
    for(const [i,spec] of entries.entries()){
      const ref=catalogData.items[spec.type];
      const part=el(items,"div",null,"ap-study-item");
      el(part,"strong",ref.name);
      const grid=el(part,"div",null,"ap-program-grid");
      optional(grid,"Breite · mm",spec,"widthMm",update,ref.widthMm);
      optional(grid,"Tiefe · mm",spec,"depthMm",update,ref.depthMm);
      optional(grid,"Vorne mind. · mm",spec,"frontMm",update);
      input(grid,"Stück je Raum",spec.count??1,v=>{spec.count=v;update()},true);
      const check=el(el(part,"label","Anzahl aus Plätzen","ap-study-check"),"input");
      check.type="checkbox";check.checked=!!spec.places;
      check.onchange=()=>{spec.places=check.checked;update()};
      if(entries.length>1)button(part,"Objekt entfernen",()=>{entries.splice(i,1);config.items=entries;refresh()});
    }
    el(items,"small","Bei aktivierter Platzbindung ersetzt die positive Platzzahl die Stückzahl.");
    const pick=select(items,"Weiteres Objekt",Object.entries(catalogData.items).map(([k,v])=>[k,v.name]),"wardrobe");
    button(items,"Objekt ergänzen",()=>{entries.push({type:pick.value,count:1});config.items=entries;refresh()}).disabled=entries.length>=24;
    if(config.items)button(items,"Vorlagenmaße wiederherstellen",()=>{delete config.items;refresh()});
    const limits=el(parent,"details");
    el(limits,"summary","Zugang und verfügbare Maße");
    const fields=el(limits,"div",null,"ap-program-grid");
    select(fields,"Türseite",[["auto","Automatisch"],["left","Links"],["right","Rechts"],["top","Oben"],["bottom","Unten"]],
      config.doorSide||"auto",v=>{config.doorSide=v;changed()});
    select(fields,"Öffnung",[["","Automatisch"],["out","Nach außen"],["in","Nach innen"],["slide","Schiebetür"],["open","Offen"]],
      config.swing||"",v=>{if(v)config.swing=v;else delete config.swing;changed()});
    optional(fields,"Zugang licht · mm",config,"doorWidthMm",changed);
    select(fields,"Spiegelung",[["0","Aus"],["1","Ein"]],config.mirror?1:0,v=>{config.mirror=v==="1";changed()});
    optional(fields,"Max. Breite · mm",config,"limitWidthMm",changed,"Frei");
    optional(fields,"Max. Tiefe · mm",config,"limitDepthMm",changed,"Frei");
    el(limits,"small","Lichte Innenmaße. Außenliegende Türflächen und der Einbau in den Grundriss bleiben zu prüfen.");
    el(parent,"small","Der höhere Wert aus Flächenvorgabe und Raumstudie zählt. Maße der Vorlage sind Annahmen.");
  }
  function remove(items,index){
    const [item]=items.splice(index,1);
    const removed=new Set([item,...(item.rooms||[])].map(v=>v.id));
    draft.relations=draft.relations.filter(r=>!removed.has(r.from)&&!removed.has(r.to));
    active=Math.min(active,draft.zones.length-1);
    redraw();
  }
  const groupNames=()=>new Set(draft.zones.flatMap(z=>z.rooms.filter(r=>(r.scope||"indoor")==="indoor")
    .flatMap(r=>r.routes?.map(d=>d.group)||["Nutzung"])).filter(Boolean));
  function addAccess(rule){
    draft.accessRules??=[];
    draft.accessRules.push(rule);
    draft.adaptHall=draft.optimizeNetwork=true;
    draft.networkTopology??="compare";
    redraw();box.querySelector(".ap-permissions").open=true;
  }
  function permissionFields(parent){
    const block=el(parent,"details",null,"ap-permissions");
    const refresh=()=>{
      block.replaceChildren();
      const rules=draft.accessRules||[],groups=[...groupNames()];
      const targets={room:[],zone:[]};
      for(const z of draft.zones){
        const rooms=z.rooms.filter(r=>(r.scope||"indoor")==="indoor");
        if(rooms.length)targets.zone.push([z.id,z.name]);
        for(const r of rooms)targets.room.push([r.id,z.name+" · "+r.name]);
      }
      el(block,"summary","Zugangsberechtigungen · "+rules.length+" Regeln");
      el(block,"small","Ohne Regel ist der Zugang frei. „Nur zulassen“ erlaubt die gewählten Gruppen am selben Zugang. Sperren haben Vorrang.");
      for(const [i,r] of rules.entries()){
        el(block,"strong","Zugang "+(i+1));
        const grid=el(block,"div",null,"ap-program-grid");
        const kinds=Object.entries(resources).filter(([k])=>k===r.kind||k!=="segment"&&(!targets[k]||targets[k].length));
        select(grid,"Zugangstyp",kinds,r.kind,v=>{
          r.kind=v;r.target=targets[v]?.[0][0]??1;r.level=v==="entry"?0:-1;refresh();changed();
        });
        if(targets[r.kind]){
          const options=[...targets[r.kind]];
          if(!options.some(([id])=>id===r.target))options.unshift([r.target,r.target+" · fehlt"]);
          select(grid,"Ziel",options,r.target,v=>{r.target=v;changed()});
        }else if(r.kind==="segment"){
          for(const [j,p] of r.target.entries())for(const [k,v] of p.entries()){
            const field=input(grid,(k?"Y":"X")+(j+1)+" · mm",v,n=>{p[k]=n;changed()},true);
            field.removeAttribute("min");field.step="any";
          }
        }else{
          const number=input(grid,["lift","stair","core"].includes(r.kind)?"Kernnummer":"Nummer",r.target,
            v=>{r.target=v;changed()},true);
          number.min=1;number.max=["lift","stair","core"].includes(r.kind)?8:120;
        }
        if(r.kind!=="entry")select(grid,"Geschoss",[[-1,"Alle"],...all().map(n=>[n,floor(n)])],r.level??-1,
          v=>{r.level=Number(v);changed()});
        const choices=groups.map(g=>[g,g]);
        if(r.group&&!groups.includes(r.group))choices.unshift([r.group,r.group+" · fehlt"]);
        if(r.effect!=="only")choices.unshift(["","Alle Gruppen"]);
        select(grid,"Berechtigung",[["deny","Sperren"],["only","Nur zulassen"]],r.effect||"deny",v=>{
          r.effect=v;if(v==="only"&&!r.group)r.group=groups[0];refresh();changed();
        });
        select(grid,"Betroffene Gruppe",choices,r.group||"",v=>{if(v)r.group=v;else delete r.group;changed()});
        select(grid,"Gültigkeit",operations,r.state||"both",v=>{r.state=v;changed()});
        button(block,"Zugangsregel entfernen",()=>{
          rules.splice(i,1);
          if(!rules.length)delete draft.accessRules;
          redraw();box.querySelector(".ap-permissions").open=true;
        });
      }
      if(rules.length<64)button(block,"+ Zugangsregel",()=>addAccess({kind:"entry",target:1,level:0,effect:"deny",state:"reduced"}));
      el(block,"small","Für einen Teil des Flurs eine Sperrlinie in der Vorschau zeichnen. Nummern beziehen sich auf die jeweilige Variante, Bereiche und Räume behalten ihre Kennung.");
    };
    block.addEventListener("toggle",()=>{if(block.open)refresh()});
    block.addEventListener("vp-groups",refresh);
    refresh();
  }
  function separationFields(parent){
    const block=el(parent,"details",null,"ap-separation");
    const refresh=()=>{
      block.replaceChildren();
      const rules=draft.trafficRules||[];
      el(block,"summary","Verkehrswege trennen · "+rules.length+" Regeln");
      el(block,"small","Gruppen unter „Wege zum Raum“ anlegen. Regeln gelten für alle Innenraumziele der beiden Gruppen.");
      const names=groupNames();
      const groups=Array.from(names,g=>[g,g]);
      for(const [i,rule] of rules.entries()){
        const grid=el(block,"div",null,"ap-program-grid");
        for(const [key,label] of [["first","Gruppe A"],["second","Gruppe B"]]){
          const value=rule[key],options=names.has(value)?groups:[[value,value+" · fehlt"],...groups];
          select(grid,label,options,value,v=>{rule[key]=v;changed()});
        }
        select(grid,"Trennung",Object.entries(separations),rule.kind,v=>{rule.kind=v;changed()});
        select(grid,"Gültigkeit",operations,rule.state||"both",v=>{rule.state=v;changed()});
        button(block,"Trennregel entfernen",()=>{
          rules.splice(i,1);
          if(!rules.length)delete draft.trafficRules;
          redraw();box.querySelector(".ap-separation").open=true;
        });
      }
      if(groups.length<2)el(block,"small","Mindestens zwei verschiedene Gruppen erforderlich.");
      else if(rules.length<64)button(block,"+ Trennregel",()=>{
        draft.trafficRules??=[];
        draft.trafficRules.push({first:groups[0][0],second:groups[1][0],kind:"network",state:"both"});
        draft.adaptHall=draft.optimizeNetwork=true;
        draft.networkTopology??="compare";
        redraw();box.querySelector(".ap-separation").open=true;
      });
      el(block,"small","Kreuzungsfreie Wege dürfen im selben Flur liegen, wenn sich ihre Wegbreiten nicht überlagern. Getrennte Flurnetze brauchen eigene Flurflächen.");
    };
    block.addEventListener("toggle",()=>{if(block.open)refresh()});
    block.addEventListener("vp-groups",refresh);
    refresh();
  }
  function routeFields(parent,room){
    const block=el(parent,"details",null,"ap-routes");
    const groupsChanged=()=>box.querySelectorAll(".ap-separation,.ap-permissions")
      .forEach(b=>b.dispatchEvent(new Event("vp-groups")));
    function refresh(){
      block.replaceChildren();
      el(block,"summary","Wege zum Raum · "+(room.routes?.map(r=>r.group).join(", ")||"Nutzung"));
      el(block,"small","0 erlaubt automatische Wahl. Nummern ab 1 legen Eingang und Kern für diesen Weg fest. Der Kern gilt bei Geschosswechseln.");
      for(const [i,d] of (room.routes||[]).entries()){
        const grid=el(block,"div",null,"ap-program-grid");
        const group=input(grid,"Nutzergruppe",d.group,v=>{d.group=v;changed()});
        group.onchange=()=>{block.querySelector("summary").textContent="Wege zum Raum · "+room.routes.map(r=>r.group).join(", ");groupsChanged()};
        select(grid,"Betrieb",[["both","Beide"],["normal","Normalbetrieb"],["reduced","Reduziert"]],
          d.state||"both",v=>{d.state=v;changed()});
        select(grid,"Wegart",[["main","Hauptweg"],["secondary","Nebenweg"]],d.path||"main",v=>{d.path=v;changed()});
        select(grid,"Geschosswechsel",[["auto","Automatisch"],["lift","Nur Aufzug"],["stair","Nur Treppe"]],
          d.via||"auto",v=>{d.via=v;changed()});
        input(grid,"Eingang im EG",d.entry??0,v=>{d.entry=v;changed()},true);
        input(grid,"Kernnummer",d.core??0,v=>{d.core=v;changed()},true).max=8;
        if(draft.flow){
          select(grid,"Richtung",[["in","Zum Raum"],["out","Zum Ausgang"]],d.direction||"in",
            v=>{d.direction=v;changed()});
          const weight=input(grid,"Relatives Gewicht",d.weight??1,v=>{d.weight=v;changed()},true);
          weight.min=1;weight.max=10000;
        }
        button(grid,"Weg entfernen",()=>{
          room.routes.splice(i,1);
          if(!room.routes.length)delete room.routes;
          refresh();groupsChanged();changed();
        });
      }
      if(!room.routes)el(block,"small","Standardmäßig ein Hauptweg in beiden Betriebszuständen.");
      const suggested=catalog.trafficGroups?.[room.profile]?.filter(g=>!room.routes?.some(d=>d.group===g));
      if(suggested?.length&&!(room.routes?.length>=8)){
        select(block,"Gruppe aus Profil ergänzen",[["","Auswählen …"],...suggested.map(g=>[g,g])],"",v=>{
          if(!v)return;
          room.routes??=[];room.routes.push({group:v});refresh();groupsChanged();changed();
        });
      }
      if(!(room.routes?.length>=8))button(block,"+ Nutzergruppe",()=>{
        room.routes??=[];
        let index=1;
        while(room.routes.some(r=>r.group==="Gruppe "+index))index++;
        room.routes.push({group:"Gruppe "+index});refresh();groupsChanged();changed();
      });
    }
    refresh();
  }
  function setBackFields(parent){
    const block=el(parent,"details",null,"ap-setbacks");
    function refresh(){
      block.replaceChildren();
      el(block,"summary","Sockel und Staffelgeschosse · "+(draft.setbacks?.length||0)+" Rücksprünge");
      el(block,"small","Alle Maße gelten umlaufend ab der EG-Kontur. Geschosse und Abstände müssen aufsteigend sein. Erschließung mittig oder automatisch wählen.");
      for(const [i,s] of (draft.setbacks||[]).entries()){
        const fields=el(block,"div",null,"ap-program-grid");
        select(fields,"Ab Geschoss",all().slice(1).map(k=>[k,floor(k)]),s.fromLevel,v=>{s.fromLevel=Number(v);changed()});
        input(fields,"Rücksprung in mm",s.insetMm,v=>{s.insetMm=v;changed()},true);
        button(block,"Rücksprung entfernen",()=>{
          draft.setbacks.splice(i,1);
          if(!draft.setbacks.length)delete draft.setbacks;
          refresh();changed();
        });
      }
      const last=draft.setbacks?.at(-1);
      if((draft.setbacks?.length||0)<12&&(last?.fromLevel||0)<count-1){
        button(block,"+ Rücksprung",()=>{
          draft.setbacks??=[];
          draft.setbacks.push({fromLevel:(last?.fromLevel||0)+1,insetMm:(last?.insetMm||0)+1000});
          refresh();changed();
        });
      }
    }
    refresh();
  }
  function networkSummary(parent,data){
    const block=el(parent,"details",null,"ap-access-network");
    const methods={...topologies,reference:"Ausgangsvariante",cores:"Kernlage angepasst",branch:"Neuer Abzweig",
      local:"Örtliche Aufweitung",combined:"Geschosse kombiniert",approach:"Raumzugang angepasst"};
    el(block,"summary","Erschließungsnetz · "+(methods[data.method]||"Variante"));
    if(data.comparedTopologies){
      const names=data.comparedTopologies.map(key=>topologies[key]).join(", ");
      el(block,"small",names?"Im Vergleich · "+names:"Keine weitere Netzform in der Auswahl");
    }
    const saved=data.circulationSavedM2;
    el(block,"small",data.alternatives+" Netzalternativen geprüft · "+
      (saved===0?"gleiche Flurfläche":fmt(Math.abs(saved))+(saved>0?" weniger":" mehr")+" Flurfläche")+
      " gegenüber dem Ausgangsentwurf");
    el(block,"small","Gewichtete Weglänge · "+data.meanM.toLocaleString("de-DE")+" m · zuvor "+
      data.referenceMeanM.toLocaleString("de-DE")+" m");
    for(const s of data.sections){
      el(block,"div",s.levels.map(floor).join(", "));
      el(block,"small","Flurachse "+s.axisMm+" mm"+(s.axisMm!==s.landingMm?" · am Kern "+s.landingMm+" mm":"")+
        (s.branches?" · Abzweige "+s.branches:"")+(s.insetMm?" · Rücksprung "+s.insetMm+" mm":""));
      if(s.components){
        el(block,"small",topologies[s.topology]+" · geprüft mit "+s.passageMm+" mm Wegbreite");
        for(const [i,c] of s.components.entries()){
          const access=s.levels.includes(0)?(c.entries===1?" · Eingang "+(i+1):" · "+c.entries+" Eingänge"):"";
          el(block,"small",c.cores.join(", ")+access+" · "+c.units+(c.units===1?" Einheit":" Einheiten")+
            (c.loops?" · "+c.loops+(c.loops===1?" Rundweg":" Rundwege"):"")+
            (c.courts?" um "+c.courts+(c.courts===1?" Hof":" Höfe"):""));
        }
      }
    }
  }
  function trafficSummary(parent,info){
    const block=el(parent,"div",null,"ap-traffic-report");
    el(block,"strong",info.pending?info.pending+" Trennregeln offen":"Verkehrstrennung");
    const status={separate:"getrennt",open:"Weg fehlt",inactive:"nicht gleichzeitig aktiv oder ohne Kernwechsel"};
    for(const c of info.checks){
      const conflict={entry:"gemeinsamer Eingang "+c.entry,core:"gemeinsamer Kern "+c.core,
        hall:"gemeinsamer Flur "+c.hall,unit:"gleiche Einheit "+c.unit,
        crossing:"Überlagerung der Wege · Abstand "+c.distanceMm+" von "+c.requiredMm+" mm"};
      const note=status[c.status]||conflict[c.reason];
      el(block,"small",c.first+" ↔ "+c.second+" · "+separations[c.kind]+" · "+note+
        (c.level==null?"":" · "+floor(c.level)));
    }
    if(!info.checks.length)el(block,"small","Keine Trennregel für diesen Betrieb.");
    for(const g of info.groups)el(block,"small",g.group+" · "+
      (g.entries.length?"Eingang "+g.entries.join(", "):"kein erreichbares Ziel")+
      (g.cores.length?" · "+g.cores.join(", "):""));
  }
  function flowSummary(parent,flow){
    const block=el(parent,"div",null,"ap-flow-report");
    const fmt=v=>v.toLocaleString("de-DE",{maximumFractionDigits:2});
    el(block,"strong",fmt(flow.people)+" Personen in "+flow.minutes+" min");
    el(block,"small",fmt(flow.arrivals)+" zum Raum · "+fmt(flow.departures)+" zum Ausgang · "+
      fmt(flow.unserved)+" ohne Weg");
    if(flow.unknownRooms)el(block,"small",flow.unknownRooms+" Räume ohne Platzzahl · Last unvollständig");
    if(flow.assumedRooms)el(block,"small",flow.assumedRooms+" Räume mit Ersatzwert");
    if(flow.unsampledPaths)el(block,"small",flow.unsampledPaths+" Teilwege ohne messbaren Querschnitt");
    el(block,"small",flow.overloaded+" von "+flow.checked+" Messstellen überlastet");
    if(flow.neededClearMm)el(block,"small","Rechnerischer Flurbedarf aus Spitzenlast · bis "+fmt(flow.neededClearMm)+" mm licht");
    const names={hall:"Flur",room:"Raumtür",door:"Tür",lift:"Aufzüge",stair:"Treppenlauf"};
    const title=r=>r.kind==="hall"?"Flur "+r.hall:r.entry?"Eingang "+r.entry:names[r.kind]+" "+r.owner;
    for(const kind of Object.keys(names)){
      const rows=flow.elements.filter(r=>r.kind===kind);
      if(!rows.length)continue;
      const details=el(block,"details");
      el(details,"summary",names[kind]+" · Spitze "+fmt(rows[0].percent)+" %");
      for(const r of rows.slice(0,12)){
        el(details,"small",(r.level>=0?floor(r.level)+" · ":"")+title(r)+" · "+
          fmt(r.perMinute)+" von "+fmt(r.capacity)+" Pers./min"+
          (r.clearMm?" · "+fmt(r.clearMm)+" mm licht, Bedarf "+fmt(r.neededMm)+" mm":"")+
          (r.flightMm?" · "+fmt(r.flightMm)+" mm Laufbreite, Bedarf "+fmt(r.neededFlightMm)+" mm":"")+
          (r.leaves===2?" · zweiflügelig":"")+
          (r.cars?" · "+r.cars+" Kabinen, Bedarf "+r.neededCars:""));
      }
      if(rows.length>12||flow.partial)el(details,"small","Auszug der stärksten Belastungen.");
    }
  }
  function routeSummary(parent,data){
    const section=el(parent,"div",null,"ap-building-routes");
    el(section,"div","Vom Gebäudeeingang "+(data.target==="unit"?"bis zur Einheit":"bis zur Raumtür"));
    const names=new Map(draft.zones.flatMap(z=>z.rooms.map(r=>[r.id,r.name])));
    const reasons={entrance:"Eingang fehlt",unitDoor:"Einheitstür fehlt oder ist zu schmal",
      hall:"Gemeinsamen Flur und Türen prüfen",vertical:"Geschosswechsel oder Zuweg offen",
      lift:"Aufzug oder Zuweg offen",stepFree:"Treppe widerspricht stufenlosem Weg",
      roomDoor:"Raumtür fehlt oder ist zu schmal",room:"Raumzuschnitt fehlt",
      unassigned:"Einheit fehlt",privateHall:"Flur in der Einheit prüfen",core:"Vorgegebener Kern nicht erreichbar",
      access:"Zugang gesperrt · kein zulässiger Ersatzweg"};
    const mode=select(section,"Betriebszustand",[["normal","Normalbetrieb"],["reduced","Reduzierter Betrieb"]],
      trafficMode,()=>show());
    const list=el(section,"div");
    function show(){
      const state=data.states[mode.value];
      trafficMode=mode.value;
      showTraffic?.(state.traffic,mode.value,state.access,state.flow);
      list.replaceChildren();
      el(list,"div",state.reached+" von "+state.expected+" Wegen messbar · "+state.pendingRequired+" Pflichtwege offen");
      if(state.traffic&&draft.trafficRules?.length)trafficSummary(list,state.traffic);
      if(state.flow)flowSummary(list,state.flow);
      if(state.access){
        const block=el(list,"div",null,"ap-access-report");
        el(block,"strong",state.access.rerouted+" Wege umgeleitet · "+state.access.blocked+" gesperrt");
        if(data.unmatchedAccessRules?.length)
          el(block,"small","Kein Ziel für Zugangsregel "+data.unmatchedAccessRules.join(", ")+". Nummer oder Lage prüfen.");
        for(const row of state.access.groups){
          const loads=row.loads.map(x=>(x.kind==="entry"?"Eingang ":"")+x.target+
            " · "+x.paths+" Wege"+(x.places?" für "+x.places+" Zielplätze":""));
          el(block,"small",row.group+" · "+(loads.join(" / ")||"kein erreichbares Ziel"));
          if(row.rerouted)el(block,"small",row.rerouted+" Umleitungen · "+row.extraM.toLocaleString("de-DE")+" m Mehrweg insgesamt");
          if(row.restrictedBy.length)el(block,"small","Einschränkungen durch Regel "+row.restrictedBy.join(", "));
        }
        el(block,"small","Vergleich mit demselben Entwurf ohne Zugangssperren. Zielplätze zählen je Weg.");
      }
      for(const r of state.groups){
        const detail=el(list,"details");
        el(detail,"summary",r.group+" · "+(r.path==="main"?"Hauptweg":"Nebenweg")+" · "+r.reached+"/"+r.expected);
        if(r.places)el(detail,"small",r.reachedPlaces+" von "+r.places+" Zielplätzen erreichbar");
        if(r.longest){
          const d=r.longest;
          el(detail,"small","Ø "+r.meanM.toLocaleString("de-DE")+" m · längster Weg "+r.longestM.toLocaleString("de-DE")+" m");
          el(detail,"small","Eingang "+d.entry+(d.via?" → "+(d.via==="lift"?"Aufzug ":"Treppe ")+d.core:"")+
            (d.transfers?" · Umstiege "+d.transfers:"")+" → "+floor(d.level)+" · "+d.unit+" · "+names.get(d.room));
        }
        for(const [reason,num] of Object.entries(r.reasons)){
          const d=r.examples.find(item=>item.reason===reason);
          el(detail,"small",num+" × "+reasons[reason]+(d?" · z. B. "+floor(d.level)+" "+(d.unit||"")+" "+names.get(d.room):""));
        }
      }
    }
    show();
    const {stair,lift}=data.continuity;
    el(section,"small","Flurachsmaß "+data.hallAxisMm+" mm · horizontale Weglängen ohne Treppenlauf und Aufzugfahrt");
    if(stair.expected||lift.expected)el(section,"small","Übereinanderliegende Geschossübergänge · Treppen "+
      stair.linked+"/"+stair.expected+" · Aufzüge "+lift.linked+"/"+lift.expected);
  }
  function render(openId){
    box.replaceChildren();
    const locked=draft.zones.some(zone=>zone.rooms.some(r=>r.locked));
    const templates=row(box);
    const programs=[...catalog.templates,...(catalog.trafficTemplates||[]),...(catalog.accessTemplates||[]),
      ...(catalog.flowTemplate?[catalog.flowTemplate]:[]),...(catalog.sizingTemplate?[catalog.sizingTemplate]:[])];
    const preset=select(templates,"Programm starten",[["","Vorlage oder Kategorie …"],
      ...programs.map((t,i)=>[i,t.name]),
      ...catalog.categories.map(c=>[c.id,c.id+" · "+c.name+" · leer"])],"");
    const load=button(templates,"Laden",()=>{
      previous=draft;
      const category=catalog.categories.find(c=>c.id===preset.value);
      draft=category?{schema:"vp-room-program/1",catalogVersion:catalog.version,count,
        zones:[{id:"Z1",name:category.name,category:category.id,levels:all(),copies:1,
          accessibility:"standard",rooms:[]}],relations:[]}
        :structuredClone(programs[preset.value].program);
      active=0;redraw();
    });
    load.disabled=true;
    preset.onchange=()=>{load.disabled=locked||!preset.value};
    if(previous)button(box,"Vorheriges Programm",()=>{draft=previous;previous=null;active=0;redraw()}).disabled=locked;
    if(locked)el(box,"small","Zum Ersetzen des Programms zuerst alle Positionen entsperren.");
    const seedRow=row(box);
    input(seedRow,"Startwert",draft.seed??0,v=>{draft.seed=v;changed()},true);
    button(seedRow,"Variieren",()=>{draft.seed=((draft.seed||0)+1)%2147483648;redraw()});
    const hallSetting=select(box,"Gemeinsamer Flur",[["fixed","Achsmaß beibehalten"],["adapt","Breitere Wege mitprüfen"],
      ["network","Erschließungsnetz optimieren"]],draft.optimizeNetwork?"network":draft.adaptHall?"adapt":"fixed",
      v=>{
        draft.adaptHall=v!=="fixed";draft.optimizeNetwork=v==="network";
        if(!draft.optimizeNetwork)delete draft.networkTopology;
        redraw();
      });
    const controlled=draft.trafficRules?.length||draft.accessRules?.length||draft.flow;
    if(controlled){
      hallSetting.disabled=true;
      el(box,"small","Die aktiven Verkehrsregeln benötigen die Netzoptimierung.");
    }
    if(draft.optimizeNetwork){
      const base=controlled?[]:[["base","Bestehende Achse optimieren"]];
      select(box,"Flurnetz",[...base,["compare","Netzformen vergleichen"],
        ...Object.entries(topologies)],draft.networkTopology||"base",v=>{
          if(v==="base")delete draft.networkTopology;else draft.networkTopology=v;
          redraw();
        });
      if(draft.networkTopology){
        const sizes=[["0","Automatisch"],...Array.from({length:8},(_,i)=>[i+1,String(i+1)])];
        select(box,"Anzahl der Kerne",sizes,coreCount,v=>{coreCount=Number(v);changed()}).disabled=pinned;
        const notes={independent:"Je Kern ein eigener Außeneingang. Die Eingangsnummer entspricht der Kernnummer.",
          linked:"Ein gemeinsamer Flur verbindet die Vorplätze von mindestens zwei Kernen.",
          ring:"Geschlossener Rundweg um einen Innenhof oder einen Treppen- und Aufzugskern.",
          compare:"Die Suche vergleicht geeignete Netze mit der bisherigen Erschließung."};
        el(box,"small",notes[draft.networkTopology]+(pinned?" Kernpositionen sind fest vorgegeben.":""));
      }
    }
    separationFields(box);
    permissionFields(box);
    flowFields(box);
    if(count>1||draft.setbacks?.length)setBackFields(box);
    const totals=el(box,"div","Flächen werden geprüft …","ap-program-total");
    totals.setAttribute("role","status");
    const nav=row(box);
    const z=draft.zones[active];
    select(nav,"Bereich",draft.zones.map((zone,i)=>[i,zone.name]),active,i=>{
      active=Number(i);render();if(lastSummary)summary(lastSummary);if(lastResult)report(lastResult);
    });
    button(nav,"+ Bereich",()=>{
      draft.zones.push({id:id("Z"),name:"Neuer Bereich",category:z.category,subtype:null,levels:[0],
        copies:1,accessibility:"standard",rooms:[]});
      active=draft.zones.length-1;redraw();
    });
    const name=input(box,"Bereichsname",z.name,v=>{z.name=v;changed()});
    name.onchange=()=>{nav.querySelector("select").selectedOptions[0].textContent=z.name};
    const category=catalog.categories.find(c=>c.id===z.category);
    select(box,"Gebäudekategorie",catalog.categories.map(c=>[c.id,c.id+" · "+c.name]),z.category,v=>{
      z.category=v;z.subtype=null;redraw();
    });
    select(box,"Untertyp",[["","Frei kombinierbar"],...category.subtypes.map(t=>[t.id,t.name])],z.subtype||"",
      v=>{z.subtype=v||null;changed()});
    const assignment=row(box);
    input(assignment,"Einheiten je Ebene",z.copies,v=>{z.copies=v;changed()},true);
    select(assignment,"Zugänglichkeit",[["standard","Standard"],["stepFree","Stufenlos"],["wheelchair","Rollstuhl"]],
      z.accessibility,v=>{z.accessibility=v;changed()});
    select(box,"Maßmodell",[["","Automatisch · "+(z.category==="K01"?"Wohnen":"Öffentlich")],
      ["home","Wohnen"],["public","Öffentlich"]],z.accessContext||"",v=>{
      if(v)z.accessContext=v;else delete z.accessContext;changed();
    });
    const storeys=el(box,"details");
    const label=el(storeys,"summary");
    function floorLabel(){
      label.textContent="Geschosse · "+(z.levels.length===count&&z.levels.every(i=>i<count)?"Alle ("+count+")":
        z.levels.map(floor).join(", ")||"Auswählen");
    }
    floorLabel();
    const choices=row(storeys);
    button(choices,"Alle",()=>{z.levels=all();redraw()});
    button(choices,"Nur EG",()=>{z.levels=[0];redraw()});
    if(count>1)button(choices,"Nur OG",()=>{z.levels=all().slice(1);redraw()});
    const checks=el(storeys,"div",null,"ap-program-checks");
    for(const i of [...new Set([...all(),...z.levels])]){
      const wrapper=el(checks,"label");
      const cb=el(wrapper,"input");cb.type="checkbox";cb.checked=z.levels.includes(i);
      wrapper.append(floor(i)+(i>=count?" entfällt":""));
      cb.onchange=()=>{
        z.levels=cb.checked?[...z.levels,i].sort((a,b)=>a-b):z.levels.filter(j=>j!==i);
        floorLabel();changed();
      };
    }
    el(box,"strong","Raumpositionen je Einheit");
    if(z.rooms.some(r=>!r.locked&&!r.furnishing))button(box,"Ausstattung für diesen Bereich aktivieren",()=>{
      for(const room of z.rooms)if(!room.locked&&!room.furnishing)room.furnishing={};
      render(z.rooms.find(r=>r.furnishing)?.id);changed();
    });
    if(!z.rooms.length)el(box,"small","Profil auswählen, Position hinzufügen und Flächenbedarf angeben.");
    for(const [i,r] of z.rooms.entries()){
      const profile=catalog.profiles.find(p=>p.id===r.profile);
      const details=el(box,"details");details.open=r.id===openId;
      const head=el(details,"summary");
      const title=el(head,"span",r.name+(r.locked?" · gesperrt":""));
      const amount=el(head,"span","", "ap-program-amount");amount.dataset.room=r.id;
      el(details,"small",profile.id+" · "+profile.name+" · "+catalog.tasks[profile.task]+" · "+profile.goal);
      el(details,"small","Abstimmung · "+profile.coordination);
      input(details,"Bezeichnung",r.name,v=>{title.textContent=r.name=v;changed()});
      const fields=el(details,"div",null,"ap-program-grid");
      for(const [key,text] of [["quantity","Anzahl"],["capacity","Plätze je Raum"],["baseM2","Grundfläche · m²"],["perPlaceM2","Zusatz je Platz · m²"]]){
        input(fields,text,r[key]??(key==="quantity"?1:0),v=>{r[key]=v;changed()},key.endsWith("M2")?"area":true);
      }
      select(fields,"Flächenart",[["indoor","Innen"],["outside","Außen"],["overlay","Überlagert"]],
        r.scope||"indoor",v=>{r.scope=v;changed()});
      select(fields,"Priorität",[["required","Pflicht"],["desired","Wunsch"]],
        r.priority||"required",v=>{r.priority=v;changed()});
      routeFields(details,r);
      equipmentFields(details,r);
      const source=input(details,"Quelle",r.source??"Projekteingabe",v=>{r.source=v;changed()});
      details.addEventListener("input",e=>{
        if(e.target!==source&&source.value==="Beispielwert")source.value=r.source="Projekteingabe";
      });
      const actions=row(details);
      button(actions,"Position entfernen",()=>remove(z.rooms,i));
      if(r.locked)for(const node of details.querySelectorAll("input,textarea,select,button"))node.disabled=true;
      button(actions,r.locked?"Entsperren":"Sperren",()=>{
        r.locked=!r.locked;render(r.id);changed();
      });
    }
    const add=el(box,"div",null,"ap-program-add");
    const search=input(add,"Profil suchen · alle Kategorien","",()=>filter());
    search.placeholder="z. B. Empfang oder 02.04";
    const profileList=select(add,"Nutzungsprofil",[],null);
    const hint=el(add,"small");
    const insert=button(add,"+ Position",()=>{
      const p=catalog.profiles.find(v=>v.id===profileList.value);
      if(!p)return;
      const r={id:id("R"),name:p.name,profile:p.id,quantity:1,baseM2:0,source:"Projekteingabe"};
      z.rooms.push(r);render(r.id);changed();
      const area=box.querySelectorAll("details[open] input[type=number]")[2];
      area?.focus();area?.select();
    });
    function describe(){
      const p=catalog.profiles.find(v=>v.id===profileList.value);
      hint.textContent=p?catalog.tasks[p.task]+" · "+p.goal:"Kein passendes Profil";
      insert.disabled=!p;
    }
    function filter(){
      const q=search.value.trim().toLocaleLowerCase("de");
      profileList.replaceChildren();
      for(const p of catalog.profiles){
        if(q?!(p.category+" "+p.id+" "+p.name+" "+p.goal).toLocaleLowerCase("de").includes(q):p.category!==z.category)continue;
        profileList.add(new Option(p.id+" · "+p.name,p.id));
      }
      describe();
    }
    profileList.onchange=describe;filter();
    if(draft.zones.length>1)button(box,"Bereich entfernen",()=>remove(draft.zones,active)).disabled=z.rooms.some(r=>r.locked);
    const links=el(box,"details");
    el(links,"summary","Beziehungen · "+draft.relations.length);
    const objects=draft.zones.flatMap(zone=>[[zone.id,zone.name],...zone.rooms.map(r=>[r.id,zone.name+" / "+r.name])]);
    const kinds=[["near","Nähe"],["connected","Direkte Verbindung"],["apart","Trennung"],["stacked","Übereinander"]];
    for(const [i,link] of draft.relations.entries()){
      const title=key=>objects.find(o=>o[0]===key)?.[1];
      el(links,"small",title(link.from)+" · "+kinds.find(k=>k[0]===link.kind)?.[1]+" · "+title(link.to));
      button(links,"Beziehung entfernen",()=>{draft.relations.splice(i,1);redraw()});
    }
    if(objects.length>1){
      const a=select(links,"Von",objects,objects[0][0]);
      const b=select(links,"Zu",objects,objects[1][0]);
      const k=select(links,"Anforderung",kinds,"near");
      button(links,"+ Beziehung",()=>{draft.relations.push({from:a.value,to:b.value,kind:k.value});redraw()});
    }
    el(box,"small","Entwurfsstudie · Wege und Barrierefreiheit fachlich prüfen.");
    el(box,"div",null,"ap-program-fit");
  }
  function summary(data){
    lastSummary=data;
    const total=box.querySelector(".ap-program-total");
    if(!total)return;
    const t=data.totals;
    total.textContent="Gesamt "+fmt(t.indoorM2)+" innen · "+fmt(t.requiredM2)+" Pflicht · "+fmt(t.desiredM2)+" Wunsch";
    if(t.outsideM2||t.overlayM2)el(total,"small",fmt(t.outsideM2)+" außen · "+fmt(t.overlayM2)+" überlagert");
    if(data.furnishing)el(total,"small",data.furnishing.positions+" mit Raumstudie · "+data.furnishing.manual+" manuell");
    const group=data.zones[active];
    el(total,"small",draft.zones[active].name+" · "+fmt(group.perCopy.indoorM2)+" je Einheit");
    if(data.levels.length>1){
      const levels=el(total,"details");
      el(levels,"summary","Bedarf je Geschoss");
      for(const entry of data.levels)el(levels,"small",floor(entry.level)+" · "+fmt(entry.indoorM2)+" innen · "+
        fmt(entry.requiredM2)+" Pflicht · "+fmt(entry.desiredM2)+" Wunsch");
    }
    for(const target of box.querySelectorAll("[data-room]")){
      const item=group.rooms.find(r=>r.id===target.dataset.room);
      if(item)target.textContent=fmt(item.totalM2);
    }
    for(const target of box.querySelectorAll("[data-study]")){
      const layout=group.rooms.find(r=>r.id===target.dataset.study)?.layout;
      if(!layout)continue;
      const detail=target.closest("details");
      const paint=()=>{if(detail.open&&!target.childNodes.length)studyPreview(target,layout)};
      detail.ontoggle=paint;paint();
    }
  }
  function report(f){
    lastResult=f;
    const fit=box.querySelector(".ap-program-fit"),r=f?.programReport;
    if(!fit||!r)return;
    fit.replaceChildren();
    el(fit,"strong",r.roomShortfallM2?fmt(r.roomShortfallM2)+" fehlen in einzelnen Räumen":
      r.missingM2?fmt(r.missingM2)+" fehlen im Gebäude":r.placementPending?"Raumaufteilung noch offen":"Innenflächenbedarf rechnerisch gedeckt");
    if(r.missingM2)el(fit,"small","Davon Pflichtfläche "+fmt(r.missingRequiredM2)+" · ohne Zuordnung "+r.unassigned);
    if(r.requestedRooms)el(fit,"small",r.placedRooms+" von "+r.requestedRooms+" Innenräumen automatisch möbliert"+
      (r.requestedRooms>r.measuredRooms?" · "+(r.requestedRooms-r.measuredRooms)+" ohne Raumzuschnitt":""));
    if(f.buildingMetrics)el(fit,"small","Flure im Gebäude · "+fmt(f.buildingMetrics.circulation??f.buildingMetrics.hall));
    if(r.shiftedWalls)el(fit,"small","Verschobene Wandabschnitte im Gebäude · "+r.shiftedWalls+
      (r.wallRecoveryM2>0?" · "+fmt(r.wallRecoveryM2)+" weniger Fehlfläche":""));
    if(r.wallChainCount)el(fit,"small","Davon durch "+r.wallChainCount+
      (r.wallChainCount===1?" Wandfolge":" Wandfolgen")+" · "+fmt(r.chainRecoveryM2)+" weniger Fehlfläche");
    if(r.wallNetworkCount)el(fit,"small","Wandnetz und Flur · "+r.wallNetworkCount+
      (r.wallNetworkCount===1?" Anpassung":" Anpassungen")+
      (r.networkHallSavedM2?" · "+fmt(r.networkHallSavedM2)+" weniger privater Flur":"")+
      (r.networkRecoveryM2?" · "+fmt(r.networkRecoveryM2)+" weniger Fehlfläche":""));
    if(r.accessCheck?.expected){
      const {expected,pending,longestM}=r.accessCheck;
      el(fit,"small","Von der Einheitstür zur Raumtür · "+(expected-pending)+" von "+expected+" Wegen messbar"+
        (longestM==null?"":" · längster gemessener Weg "+longestM.toLocaleString("de-DE")+" m"));
    }
    if(r.networkOptimization)networkSummary(fit,r.networkOptimization);
    if(r.flowSizing){
      const s=r.flowSizing;
      el(fit,"small",(s.method==="local"?"Örtliche Aufweitung":"Flurachsmaß")+
        " von "+s.fromMm+" auf "+s.targetMm+" mm · nachgemessen");
    }
    if(r.componentSizing){
      const s=r.componentSizing,section=el(fit,"div",null,"ap-component-report");
      el(section,"strong","Bauteilbemessung");
      el(section,"small","Verbreiterte Türen im Gebäude · "+s.widened+" · davon zweiflügelig "+s.double);
      for(const c of s.cores){
        el(section,"small",c.core+" · Treppenraum "+c.lengthMm+" × "+c.depthMm+" mm · Lauf "+
          c.flightMm.toLocaleString("de-DE")+" mm · "+c.cars+(c.cars===1?" Aufzug":" Aufzüge")+
          (c.shaftMm?" · Schacht "+c.shaftMm+" × "+c.depthMm+" mm":""));
      }
      if(r.extraCores)el(section,"small","Zusätzliche Kerne · "+r.extraCores);
      if(s.fixedLifts)el(section,"small","Aufzugzahl fest vorgegeben");
    }
    if(r.buildingRoutes)routeSummary(fit,r.buildingRoutes);
    if(r.relationChecks?.length){
      const links=el(fit,"details");
      const names=new Map(draft.zones.flatMap(z=>[z,...z.rooms].map(item=>[item.id,item.name])));
      const pending=r.relationChecks.reduce((n,row)=>n+row.pending,0);
      el(links,"summary","Raumbeziehungen · "+r.relationChecks.length+" Vorgaben · "+pending+" Nachweise offen");
      for(const row of r.relationChecks){
        const label=(names.get(row.from)||row.from)+" ↔ "+(names.get(row.to)||row.to);
        let value;
        if(row.kind==="connected")value=row.linked+" von "+row.expected+" direkten Durchgängen";
        else if(row.kind==="stacked")value="Mittlere Überdeckung · "+row.overlapPct.toLocaleString("de-DE")+" %";
        else {
          value=(row.kind==="near"?"Nähe":"Trennung")+" · "+(row.distanceM==null?"Weg offen":
            "Ø "+row.distanceM.toLocaleString("de-DE")+" m Tür zu Tür");
          if(row.kind==="apart")value+=" · "+row.adjacent+" mit gemeinsamer Wand";
        }
        el(links,"div",label);
        el(links,"small",value+(row.pending?" · "+row.pending+" offen":""));
      }
      el(links,"small","Nähe und Trennung sind Entwurfsziele. Weglängen folgen der freien Flurfläche.");
    }
    el(fit,"small",r.candidates+" Varianten geprüft · Startwert "+r.seed+" · "+r.stop);
    for(const floorGroup of r.schedule){
      const details=el(fit,"details");
      el(details,"summary",floorGroup.levels.map(floor).join(", ")+" · "+floorGroup.reserve.length+" freie Einheiten je Ebene");
      for(const a of floorGroup.allocations){
        const zone=draft.zones.find(z=>z.id===a.zone);
        el(details,"small",zone.name+" "+a.copy+" · "+(a.unit||"ohne Zuordnung")+" · "+fmt(a.actualM2)+" von "+fmt(a.targetM2)+
          (a.missingRequiredM2?" · Pflichtbedarf offen":""));
      }
    }
  }
  return {
    reset(value,options){
      trafficMode="normal";showTraffic=null;
      pinned=!!options?.pins?.length;coreCount=options?.pins?.length||options?.cores||0;
      running?.controller.abort();version++;
      draft=value?structuredClone(value):null;catalog=previous=running=lastResult=lastSummary=null;
      active=0;box.replaceChildren();
    },
    async prepare(n,kind){
      if(running?.count===n)return running.promise;
      if(running){version++;running.controller.abort();running=null}
      if(catalog&&count===n)return;
      const job=++version,controller=new AbortController();
      const promise=(async()=>{
        try{
          const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({schema:"vp-floor-catalog/1",count:n,includeFurnishing:true,includeTraffic:true}),signal:controller.signal});
          const data=await response.json();
          if(job!==version)return;
          if(!data.ok||!data.profiles||!data.furnishing)throw Error(data.message||"Gebäude- oder Ausstattungskatalog nicht verfügbar.");
          if(draft&&draft.catalogVersion!==data.version)throw Error("Abweichender Katalogstand. Programm prüfen.");
          if(draft?.furnishingVersion===data.furnishing.previousVersion){
            for(const z of draft.zones)for(const r of z.rooms)if(r.furnishing){
              r.furnishing={kit:r.kitHint||data.furnishing.previousProfiles[r.profile],optimize:false,...r.furnishing};
            }
            draft.furnishingVersion=data.furnishing.version;
          }
          if(draft?.furnishingVersion&&draft.furnishingVersion!==data.furnishing.version)throw Error("Abweichender Ausstattungsstand. Programm prüfen.");
          catalog=data;count=n;
          if(!draft)draft=structuredClone(data.templates[kind==="office"?1:kind==="mixed"&&n>1?2:0].program);
          draft.count=n;
          render();
        }finally{if(job===version)running=null}
      })();
      running={promise,count:n,controller};return promise;
    },
    previewTraffic(callback){showTraffic=callback},
    gate(level,target){
      addAccess({kind:"segment",target,level,effect:"deny",state:trafficMode});
    },
    coreCount:()=>coreCount,
    read(){
      const active=draft.zones.some(z=>z.rooms.some(r=>r.furnishing));
      return {...draft,furnishingVersion:active?catalog.furnishing.version:undefined};
    },
    clear(){
      lastResult=lastSummary=null;
      for(const node of box.querySelectorAll(".ap-program-fit,.ap-program-total,.ap-program-amount,.ap-study")){
        if(node.hasAttribute("data-study"))node.closest("details").ontoggle=null;
        node.replaceChildren();
      }
    },
    issue(message){
      for(const node of box.querySelectorAll("[data-study]")){
        if(message.includes("("+node.dataset.study+")"))el(node,"small",message,"ap-study-alert");
      }
    },
    summary,report
  };
}
// The site model uses the same programme editor, including routing,
// furnishing, accessibility, flow and component-sizing controls.
api.roomProgram=roomProgram;
function trafficPreview(map,svg,level,f,program){
  const field=document.createElement("select"),legend=document.createElement("small");
  field.setAttribute("aria-label","Wege im Grundriss");
  field.style.maxWidth="100%";legend.setAttribute("aria-live","polite");
  legend.style.overflowWrap="anywhere";
  let data,access,mode,flow,marking=false,start=null;
  const gate=document.createElement("button");
  gate.type="button";gate.textContent="Sperrlinie zeichnen";
  function reset(){
    marking=false;start=null;svg.style.cursor="";
    svg.querySelector("[data-gate-start]")?.remove();
    gate.textContent="Sperrlinie zeichnen";
  }
  gate.onclick=()=>{
    if(marking){reset();return}
    marking=true;svg.style.cursor="crosshair";gate.textContent="Startpunkt wählen · Abbrechen";
    svg.focus();
  };
  if((f.program.accessRules?.length||0)<64){
    svg.setAttribute("tabindex","0");
    svg.addEventListener("keydown",ev=>{if(ev.key==="Escape")reset()});
    svg.addEventListener("click",ev=>{
      if(!marking)return;
      ev.preventDefault();ev.stopPropagation();
      const xy=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const point=[Math.round(xy.x),Math.round(xy.y)];
      if(start){
        if(start[0]===point[0]&&start[1]===point[1])return;
        const line=[start,point];reset();program.gate(level(),line);return;
      }
      start=point;
      const dot=document.createElementNS(svg.namespaceURI,"circle");
      dot.setAttribute("cx",start[0]);dot.setAttribute("cy",start[1]);dot.setAttribute("r","200");
      dot.setAttribute("fill","#c22232");dot.setAttribute("data-gate-start","");svg.append(dot);
      gate.textContent="Endpunkt wählen · Abbrechen";
    },true);
    map.append(gate);
  }
  function blocked(names){
    if(!access)return;
    const indices=new Set(access.groups.filter(g=>names.includes(g.group)).flatMap(g=>g.restrictedBy));
    const current=api.floor(f,level());
    const mark=(a,b,index)=>{
      const line=document.createElementNS(svg.namespaceURI,"path");
      line.setAttribute("data-traffic","access-"+index);
      line.setAttribute("d","M"+a.join(",")+"L"+b.join(","));
      line.setAttribute("stroke","#c22232");line.setAttribute("stroke-width","4");
      line.setAttribute("vector-effect","non-scaling-stroke");line.setAttribute("pointer-events","none");
      svg.append(line);
    };
    for(const i of indices){
      const r=f.program.accessRules[i-1];
      if(r.level!==-1&&r.level!==level())continue;
      if(r.kind==="segment"){mark(...r.target,i);continue}
      if(r.kind==="hall"){
        const hall=current.halls[r.target-1];
        if(hall){
          const face=document.createElementNS(svg.namespaceURI,"path");
          face.setAttribute("data-traffic","access-"+i);
          face.setAttribute("d",[hall.points,...(hall.holes||[])].map(ring=>
            "M"+ring.map(p=>p.join(",")).join("L")+"Z").join(""));
          face.setAttribute("fill","#c22232");face.setAttribute("fill-opacity","0.28");
          face.setAttribute("fill-rule","evenodd");face.setAttribute("pointer-events","none");svg.append(face);
        }
        continue;
      }
      const doors=current.doors;
      if(r.kind==="room"){
        for(const d of current.roomDoors||[]){
          if(current.rooms?.[d.room]?.programRoom===r.target&&!Object.hasOwn(d,"connectsTo"))mark(d.a,d.b,i);
        }
        const zone=f.program.zones.find(z=>z.rooms.some(room=>room.id===r.target));
        if(zone?.rooms.filter(room=>room.scope==="indoor").reduce((n,room)=>n+room.quantity,0)===1){
          for(const d of doors)if(d.kind==="unit"&&current.units.some(u=>u.id===d.owner&&u.programZone===zone.id))
            mark(d.a,d.b,i);
        }
        continue;
      }
      const entry=doors.filter(d=>d.kind==="entry")[r.target-1];
      for(const d of doors){
        if((r.kind==="entry"&&d===entry)||
           (r.kind==="unit"&&d.kind==="unit"&&d.owner==="E"+r.target)||
           (r.kind==="zone"&&d.kind==="unit"&&current.units.some(u=>u.id===d.owner&&u.programZone===r.target))||
           (["lift","stair"].includes(d.kind)&&(r.kind==="core"||r.kind===d.kind)&&d.owner==="K"+r.target))
          mark(d.a,d.b,i);
      }
    }
    if(svg.querySelector('[data-traffic^="access-"]'))legend.append(" · Rot gesperrt");
  }
  function showLoad(){
    const rows=flow.elements.filter(row=>row.level===level()&&row.points);
    for(const row of rows.reverse()){
      const path=document.createElementNS(svg.namespaceURI,"path");
      const title=document.createElementNS(svg.namespaceURI,"title");
      title.textContent=(row.kind==="hall"?"Flur "+row.hall:"Tür "+row.owner)+" · "+
        row.percent.toLocaleString("de-DE")+" % · "+row.perMinute.toLocaleString("de-DE")+" von "+
        row.capacity.toLocaleString("de-DE")+" Pers./min · "+row.clearMm.toLocaleString("de-DE")+" mm licht";
      path.setAttribute("data-traffic","flow-"+row.kind);
      path.setAttribute("d","M"+row.points.map(p=>p.join(",")).join("L"));
      path.setAttribute("stroke",row.overloaded?"#bf242c":row.percent>=85?"#ab5b00":"#087d71");
      path.setAttribute("stroke-width",row.overloaded?"4":row.kind==="hall"?"2":"3");
      path.setAttribute("vector-effect","non-scaling-stroke");
      if(row.overloaded)path.setAttribute("stroke-dasharray","4 1");
      path.append(title);svg.append(path);
    }
    if(!rows.length)legend.textContent="Keine dargestellten Messstellen auf dieser Ebene.";
    else{
      for(const [text,color] of [["Grün unter 85 %","#087163"],[" · Orange bis 100 %","#964a00"],
        [" · Rot überlastet","#af2430"]]){
        const label=document.createElement("span");label.style.color=color;label.textContent=text;legend.append(label);
      }
    }
    if(flow.partial)legend.append(" · Auszug");
  }
  function draw(){
    reset();
    svg.querySelectorAll("[data-traffic]").forEach(node=>node.remove());
    legend.replaceChildren();
    if(!data||field.value==="")return;
    if(field.value==="flow"){showLoad();return}
    const single=field.value.startsWith("group-");
    const rule=data.checks[Number(field.value)];
    const names=single?[data.groups[Number(field.value.slice(6))].group]:[rule.first,rule.second];
    for(const [index,name] of names.entries()){
      const group=data.groups.find(g=>g.group.toLowerCase()===name.toLowerCase());
      const color=index?"#9c3308":"#114ea6";
      const label=document.createElement("span");
      label.style.color=color;
      const paths=group?.paths.filter(row=>row.level===level())||[];
      label.textContent=(index?" ┄ ":"━ ")+name+(group?.partial?" (Auszug)":!paths.length?" (kein Flurweg hier)":"");
      legend.append(label);
      for(const row of paths){
        const path=document.createElementNS(svg.namespaceURI,"path");
        path.setAttribute("data-traffic",name);
        path.setAttribute("d","M"+row.points.map(p=>p.join(",")).join("L"));
        path.setAttribute("stroke",color);
        path.setAttribute("stroke-width","2.5");
        path.setAttribute("fill","none");
        path.setAttribute("stroke-linejoin","round");
        path.setAttribute("pointer-events","none");
        path.setAttribute("vector-effect","non-scaling-stroke");
        if(index)path.setAttribute("stroke-dasharray","5 3");
        svg.append(path);
      }
    }
    legend.append(" · bis zur Einheitstür");
    if(single)blocked(names);
  }
  field.onchange=draw;
  function change(info,operation,permissions,measurements){
    const was=field.value,keep=data&&was.startsWith("group-")?data.groups[Number(was.slice(6))]?.group:null;
    data=info;mode=operation;access=permissions;flow=measurements;
    field.remove();legend.remove();
    if(flow||data?.checks.length||access&&data?.groups.length){
      field.replaceChildren(new Option("Wege ausblenden",""));
      if(flow)field.add(new Option((mode==="normal"?"Normal":"Reduziert")+" · Auslastung Flure und Türen","flow"));
      for(const [i,c] of data.checks.entries()){
        field.add(new Option((mode==="normal"?"Normal":"Reduziert")+" · "+c.first+" ↔ "+c.second,i));
      }
      if(access||flow)for(const [i,g] of data.groups.entries())
        field.add(new Option((mode==="normal"?"Normal":"Reduziert")+" · "+g.group,"group-"+i));
      field.selectedIndex=1;
      const index=data.groups.findIndex(g=>g.group===keep);
      if(index>=0&&(access||flow))field.value="group-"+index;
      map.insertBefore(field,svg);map.append(legend);
    }
    draw();
  }
  return {change,draw};
}
api.mount=function(host,{source,accept,url,initial,shell=false,fitGrid=false}){
  let selected=0,variants=[],sequence=0,controller,timer,ready="",pending,working=false,modified=false;
  const panel=document.createElement("section");
  panel.className="ap";
  panel.innerHTML=`<strong class="ap-title">Automatischer Grundriss</strong><div class="ap-form">
    <div class="ap-switch">
      <button type="button" aria-pressed="true">Grundriss</button>
      <button type="button" aria-pressed="false">Fassade</button>
    </div>
    <div class="ap-fields">
      <label>Nutzung<select name="kind"><option value="housing">Wohnungen</option><option value="office">Büros</option><option value="hotel">Hotel</option><option value="house">Einfamilienhaus</option><option value="industrial">Gewerbe</option><option value="mixed">Mischnutzung</option><option value="public">Öffentlich</option><option value="other">Sonstiges</option><option value="shell">Nur Baukörper</option></select></label>
      <div class="ap-sizes">${["target","min","max"].map((k,i)=>'<label>'+["Ziel · m²","Min. · m²","Max. · m²"][i]+'<input type="number" step="1" min="1" name="'+k+'"></label>').join("")}</div>
    </div>
    <div class="ap-finishes" hidden></div>
    <output role="status"></output>
    <section class="ap-out" hidden><div class="ap-tabs"></div><div class="ap-map"></div><section class="ap-placement" hidden></section></section>
  </div>`;
  host.append(panel);
  const find=s=>panel.querySelector(s),field=k=>find('[name="'+k+'"]');
  const note=find("output"),out=find(".ap-out"),pages=[find(".ap-fields"),find(".ap-finishes")];
  const status=(msg,err=false)=>{note.textContent=msg;note.classList.toggle("ap-warn",err)};
  panel.querySelectorAll(".ap-switch button").forEach((tab,i,all)=>tab.onclick=()=>{
    all.forEach((b,j)=>{b.setAttribute("aria-pressed",String(i===j));pages[j].hidden=i!==j});
  });
  let finish,color,original;
  const choose=(key,tint)=>{
    finish=key;color=tint||finishes[key][1];
    for(const el of pages[1].children)el.setAttribute("aria-pressed",String(el.dataset.finish===key));
  };
  for(const [key,[name]] of Object.entries(finishes)){
    const b=document.createElement("button");b.type="button";b.dataset.finish=key;b.textContent=name;
    b.onclick=()=>{modified=true;choose(key);edited()};pages[1].append(b);
  }
  const edited=()=>panel.dispatchEvent(new Event("vp-plan-edit",{bubbles:true}));
  const programBox=document.createElement("section");
  programBox.className="ap-program";pages[0].append(programBox);
  const place=document.createElement("label");
  place.className="ap-place-toggle";
  place.innerHTML='<input type="checkbox" name="placeFurniture"> Räume aufteilen und möblieren';
  pages[0].append(place);
  const placement=find(".ap-placement");
  let editing=0;
  field("kind").add(new Option("Raumprogramm","program"),0);
  const programmed=()=>field("kind").value==="program";
  const program=roomProgram(programBox,url,()=>{modified=true;selected=0;invalidate();edited()});
  const dims=api.dimensions(pages[0]);
  let previousKind,previewLevel=0;
  const numbers=["target","min","max"];
  function reset(plan,kind){
    original=plan;dims.set(plan?.options);
    field("placeFurniture").checked=!!plan?.furniture;
    previewLevel=0;
    const o=plan?.options||{},k=o.kind||kind||"housing";
    if(!plan&&!["house","housing","mixed"].includes(k))field("balcony").value="0";
    program.reset(plan?.program,plan?.options);
    previousKind=k;
    field("kind").value=plan?.program?"program":k;
    numbers.forEach((name,i)=>field(name).value=o[name]??(profiles[k]||profiles.housing)[i]);
    choose(Object.hasOwn(finishes,o.cladding)?o.cladding:"plaster",o.color);
    modified=false;selected=0;invalidate();
  }
  field("kind").onchange=()=>{
    if(programmed())return;
    previousKind=field("kind").value;
    field("balcony").value=["house","housing","mixed"].includes(field("kind").value)?"150":"0";
    if(profiles[field("kind").value])numbers.forEach((name,i)=>field(name).value=profiles[field("kind").value][i]);
  };
  const enabled=()=>!panel.hidden&&field("kind").value!=="shell";
  const shape=()=>fitGrid?api.fitConstruction(source(),dims.read()):source();
  function request(){
    const {ring,path,depth,rise,count,buildup,holes}=shape(),base=ring[0];
    const options={...original?.options,...dims.read(),depth:depth||0,count,rise,kind:field("kind").value,buildup:buildup??original?.options?.buildup??170};
    for(const k of numbers)options[k]=Number(field(k).value);
    options.height=1400;
    const body={schema:"vp-plan/1",ring:api.toLocal(ring,base),path:api.toLocal(path||[],base),options};
    if(holes?.length)body.holes=holes.map(h=>api.toLocal(h,base));
    if(field("placeFurniture").checked)body.placeFurniture=true;
    if(programmed()){
      for(const key of ["kind","min","target","max","mix"])delete options[key];
      body.program=program.read();
      if(body.program.networkTopology)options.cores=program.coreCount();
    }
    return JSON.stringify(body);
  }
  function show(i){
    selected=i;
    const f=variants[i],tabs=find(".ap-tabs"),map=find(".ap-map");
    tabs.replaceChildren();
    variants.forEach((v,j)=>{
      const b=document.createElement("button");b.type="button";
      const counts=v.cores.map(c=>v.units.filter(u=>u.via===c.id).length);
      const mix=counts.length&&Math.min(...counts)!==v.perCore;
      b.textContent=v.perCore&&counts.length&&variants.filter(t=>t.perCore===v.perCore).length===1?
        (mix?Math.min(...counts)+"–":"")+v.perCore+" je Treppe":"Variante "+(j+1);
      const n=document.createElement("small");
      n.textContent=v.metrics.units+(v.metrics.units===1?" Einheit":" Einheiten");b.append(n);
      b.setAttribute("aria-pressed",String(i===j));b.onclick=()=>{modified=true;show(j);edited()};tabs.append(b);
    });
    const xs=f.outline.points.map(p=>p[0]),ys=f.outline.points.map(p=>p[1]),a=Math.min(...xs),b=Math.min(...ys);
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox",[a-600,b-600,Math.max(...xs)-a+1200,Math.max(...ys)-b+1200].join(" "));
    map.replaceChildren();
    const overlay=f.program?trafficPreview(map,svg,()=>previewLevel,f,program):null;
    program.previewTraffic(overlay?.change);
    function mountPlacement(){
      api.furnitureEditor(placement,f,previewLevel,url,
        ()=>{svg.replaceChildren(api.drawing(f,undefined,false,previewLevel));overlay?.draw()},
        ()=>{modified=true;edited()},value=>{editing+=value?1:-1});
    }
    if(f.program||f.furniture){
      const count=f.program?.count||f.options.count;
      const levels=document.createElement("select");
      levels.setAttribute("aria-label","Vorschau Geschoss");
      if(previewLevel>=count)previewLevel=0;
      for(let index=0;index<count;index++){
        const label=index?index+". OG":"EG";
        const zones=f.program?.zones.filter(z=>z.levels.includes(index))||[];
        levels.add(new Option(label+(zones.length?" · "+zones.map(z=>z.name).join(", "):""),index));
      }
      levels.value=String(previewLevel);
      levels.onchange=()=>{previewLevel=Number(levels.value);draw()};
      function draw(){
        const layer=api.drawing(f,undefined,false,previewLevel);
        const level=api.floor(f,previewLevel);
        for(const [index,u] of level.units.entries()){
          const part=layer.querySelector('[data-part="room'+index+'"]');
          if(!part)continue;
          if(f.program&&!u.programZone)part.setAttribute("fill","#e3eaf3");
          const title=document.createElementNS(svg.namespaceURI,"title");
          title.textContent=u.id+" · "+u.name+" · "+u.area.toLocaleString("de-DE")+" m²";
          part.append(title);
          if(!u.label||level.units.length>20||f.furniture)continue;
          const text=document.createElementNS(svg.namespaceURI,"text");
          text.setAttribute("x",u.label[0]);text.setAttribute("y",u.label[1]);
          text.setAttribute("text-anchor","middle");text.setAttribute("pointer-events","none");
          text.setAttribute("font-size",Math.min(1350,(Math.max(...xs)-a)/30));
          text.setAttribute("fill","#163a5a");text.textContent=u.id;layer.append(text);
        }
        svg.replaceChildren(layer);
        overlay?.draw();
        mountPlacement();
      }
      map.append(levels);draw();
      const key=document.createElement("small");
      key.textContent=f.furniture?"Möblierung der gemessenen Räume":"Farbe · zugeordnet   /   Grau · freie Einheit";
      map.append(svg,key);
    }else{
      placement.replaceChildren();placement.hidden=true;
      svg.append(api.drawing(f));map.append(svg);
    }
    if(programmed())program.report(f);
    const limit=f.warnings?.find(s=>s.startsWith("Zeitlimit erreicht"));
    const warning=api.review(f);
    out.hidden=false;status([warning,limit].filter(Boolean).join(" · "),!!(limit||warning));
  }
  function invalidate(){
    placement.replaceChildren();
    clearTimeout(timer);sequence++;controller?.abort();pending=null;ready="";out.hidden=true;status("");
    dims.box.hidden=!enabled();
    find(".ap-sizes").hidden=!enabled()||programmed();
    programBox.hidden=!enabled()||!programmed();
    program.clear();
    panel.toggleAttribute("data-auto",enabled());
    panel.dispatchEvent(new Event("vp-plan-updated",{bubbles:true}));
    if(!enabled()||!panel.isConnected||panel.closest("[hidden]"))return;
    timer=setTimeout(()=>calculate(),260);
  }
  async function calculate(){
    const job=sequence;
    try{
      if(programmed()){
        await program.prepare(shape().count||1,previousKind);
        if(job!==sequence||!programmed())return false;
      }
      const stamp=request();
      if(ready===stamp)return true;
      if(pending?.stamp===stamp)return pending.promise;
      status("Grundrisse werden berechnet …");
      controller?.abort();
      controller=new AbortController();
      const promise=(async()=>{
        if(programmed()){
          const preview=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify(program.read()),signal:controller.signal});
          const resolved=await preview.json();
          if(job!==sequence||controller.signal.aborted)return false;
          if(!resolved.ok){
            const message=resolved.message||"Raumprogramm prüfen.";
            program.issue(message);throw Error(message);
          }
          program.summary(resolved.summary);
        }
        if(!recent.has(stamp)){
          const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:stamp,signal:controller.signal});
          const result=await response.json();
          if(job!==sequence||controller.signal.aborted)return false;
          if(!result.ok||!result.variants?.length)throw Error(result.message||"Berechnung derzeit nicht verfügbar.");
          if(recent.size>=6)recent.delete(recent.keys().next().value);
          recent.set(stamp,result.variants);
        }
        if(job!==sequence||request()!==stamp)return false;
        const cached=recent.get(stamp);
        variants=cached[0]?.furniture?structuredClone(cached):cached;
        if(original?.furniture)for(const variant of variants)api.restoreFurniture(variant,original);
        ready=stamp;
        if(original&&!modified){
          const index=variants.findIndex(v=>v.perCore===original.perCore&&v.units.length===original.units.length);
          selected=index<0?0:index;
        }
        show(Math.min(selected,variants.length-1));return true;
      })();
      pending={stamp,promise};
      return await promise;
    }catch(error){if(job===sequence)status(error.message,true);return false}
    finally{if(job===sequence)pending=null}
  }
  async function commit(guard=()=>true){
    if(working||!enabled()||editing)return false;
    working=true;clearTimeout(timer);
    try{
      if(!await calculate()||!guard()||!enabled()||!ready||ready!==request())return false;
      const f=variants[selected];
      await accept(api.retainDetails({...f,options:{...f.options,color,cladding:finish}},original),shape());
      return true;
    }catch(error){status(error.message,true);return false}
    finally{working=false}
  }

  for(const k of ["input","change"])panel.addEventListener(k,e=>{e.stopPropagation();if(e.target.name){modified=true;invalidate();if(k==="change")edited()}});
  panel.addEventListener("keydown",e=>{if(e.key!=="Escape")e.stopPropagation()});
  reset(initial,shell?"shell":undefined);
  return {panel,invalidate,reset,commit,enabled,settings:()=>dims.read(),modified:()=>modified,saved(){modified=false},destroy(){panel.remove();program.reset();invalidate()}};
};
})(globalThis);
