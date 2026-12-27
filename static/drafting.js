// Common construction tools for CAD and WorldEdit. Coordinates in project mm.
(function(root){
"use strict";
const shapes={straight:"Gerade",straight_landing:"Zwischenpodest",quarter_turn:"Viertelwendung",l_landing:"L-Podest",
 half_turn:"Halbwendung",u_shaped:"U-Podest",three_u:"U · drei Läufe",spiral:"Spindel",
 split_t:"T · teilen",merge_t:"T · vereinen",split_e:"E · teilen",merge_e:"E · vereinen"};
const styles={solid:"Block",stringer:"Wangen",closed_stringer:"Wangen geschlossen",saddle:"Aufgesattelt",closed_saddle:"Mit Setzstufe",folded:"Faltwerk",glass:"Glas"};
function picture(id,layout){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("width","24");svg.setAttribute("height","24");
  if(styles[id]){
    svg.setAttribute("viewBox","0 0 75 58");
    const glass=id==="glass",closed=id==="solid"||id==="folded"||id.startsWith("closed");
    const bar=x=>'<path d="M'+x+' 41l20-31 6 3-20 32z" fill="#db8657"/>';
    const side=id.includes("stringer");
    if(side)svg.innerHTML=bar(6);
    if(id.includes("saddle")||glass)svg.innerHTML=bar(14)+bar(35);
    for(let i=2;i>=0;i--){
      svg.innerHTML+='<g transform="translate('+ (9+i*7)+' '+ (40-i*13)+')"><path d="M0 0l11-8 39 5-11 8z" fill="'+(glass?"#a5e5f7":"#d1dce9")+'" stroke="#425d76"/><path d="M0 0l39 5v'+(closed?12:3)+'l-39-5z" fill="#71879c"/></g>';
    }
    if(side)svg.innerHTML+=bar(48);
    return svg;
  }
  const {slabs}=layout([[-30,-30],[30,-30],[30,30],[-30,30]],{stairType:id,widthMm:1000,treadCount:15,heightMm:2645,strideMm:630,startSide:"bottom",endSide:"right",direction:"up"});
  const ps=slabs.flatMap(s=>s.ring),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
  svg.setAttribute("viewBox",[x-.13,y-.13,Math.max(...xs)-x+.26,Math.max(...ys)-y+.26].join(" "));
  svg.innerHTML=slabs.map(s=>'<polygon points="'+s.ring.join(" ")+'" fill="hsl(207,55%,'+(99-s.top*16)+'%)" stroke="#264b75" stroke-width=".046"/>').join("");
  for(const s of slabs)if(s.top<.2)svg.innerHTML+='<circle cx="'+s.ring.reduce((a,p)=>a+p[0]/4,0)+'" cy="'+s.ring.reduce((a,p)=>a+p[1]/4,0)+'" r=".115" fill="#eb762f"/>';
  return svg;
}
function stairs(select,layout){
  const wrap=document.createElement("section"),label=select.closest("label");
  wrap.className="vp-stairs";label.hidden=true;label.style.display="none";label.after(wrap);
  const old=select.value;
  select.replaceChildren(...Object.entries(shapes).map(([v,n])=>new Option(n,v)));
  select.value=old||"straight";
  let construction="solid";
  for(const [title,entries] of [["Treppenlauf",shapes],["Bauart",styles]]){
    const header=document.createElement("strong"),grid=document.createElement("div");
    header.textContent=title;wrap.append(header,grid);
    for(const [id,name] of Object.entries(entries)){
      const b=document.createElement("button");
      b.type="button";b.title=name;b.ariaLabel=name;b.dataset.choice=id;
      b.append(picture(id,layout));
      b.onclick=()=>{if(shapes[id])select.value=id;else construction=id;sync(construction);select.dispatchEvent(new Event("change",{bubbles:true}))};
      grid.append(b);
    }
  }
  function sync(style="solid"){
    construction=style;
    for(const btn of wrap.querySelectorAll("button"))btn.setAttribute("aria-pressed",String([select.value,style].includes(btn.dataset.choice)));
    const [a,b]=wrap.querySelectorAll("strong");a.textContent="Lauf · "+shapes[select.value];b.textContent="Bauart · "+(styles[style]||styles.solid);
  }
  sync();
  return {sync,value:()=>construction};
}
function finish(f){
  return f?.floorBuildUpMm??(f?.elevationMm<0?150:f?.elevationMm>0?160:170);
}
// Unproject each fragment onto the working plane. Derivatives keep the grid legible at grazing angles.
function grid(T){
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const mat=new T.MeshStandardMaterial({transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=`
      varying vec3 vStart,vEnd;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
        mat4 inv=inverse(projectionMatrix*modelViewMatrix);
        vec4 a=inv*vec4(position.xy,-1.,1.);
        vec4 b=inv*vec4(position.xy,1.,1.);
        vStart=a.xyz/a.w;vEnd=b.xyz/b.w;
      }`;
    shader.fragmentShader=`
      uniform float opacity;
      varying vec3 vStart,vEnd;
      uniform mat4 projectionMatrix,modelViewMatrix;
      float gridLine(vec2 p){
        vec2 d=max(fwidth(p),vec2(.0001));
        vec2 a=abs(fract(p-.5)-.5)/d;
        return (1.-min(1.,min(a.x,a.y)))*(1.-smoothstep(.15,.55,max(d.x,d.y)));
      }
      void main(){
        vec3 ray=vEnd-vStart;
        if(abs(ray.y)<.00001)discard;
        float t=-vStart.y/ray.y;
        vec3 p=vStart+t*ray;
        float a=max(gridLine(p.xz)*.62,max(gridLine(p.xz*.1),gridLine(p.xz*.01)));
        if(t<0.||t>1.||a<.002)discard;
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_FragDepth=.5+.5*clip.z/clip.w;
        gl_FragColor=vec4(.43,.56,.69,a*opacity);
      }`;
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=-2;
  return mesh;
}
const names={line:"Linie",line3d:"3D-Linie",guide:"Hilfslinie",circle:"Kreis",ellipse:"Ellipse",rect:"Rechteck"};
const glyphs={line:"M4 20L20 4",line3d:"M4 18L18 3M4 18L20 21V4Z",guide:"M2 19L6 15M8 13L13 8M15 6L20 1",circle:"M3 12a9 9 0 1 1 18 0a9 9 0 1 1-18 0",ellipse:"M2 12a10 6 0 1 1 20 0a10 6 0 1 1-20 0",rect:"M3 5H21V19H3Z"};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function measure(m){
  const [a,b]=m.path;
  return {lengthM:Math.round(dist(a,b))/1000,widthM:m.depth/1000,
    angle:Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])*18000/Math.PI)/100};
}
function resize(m,length,width,degrees){
  const [a,b]=m.path,c=a.map((v,k)=>(v+b[k])/2),t=degrees*Math.PI/180;
  const u=[Math.cos(t),Math.sin(t)],n=[-u[1],u[0]];
  const path=[-1,1].map(s=>c.map((v,k)=>Math.round(v+s*u[k]*length*500)));
  const depth=Math.round(width*1000),corner=(i,s)=>path[i].map((v,k)=>Math.round(v+s*n[k]*depth/2));
  return {path,depth,ring:[corner(1,-1),corner(1,1),corner(0,1),corner(0,-1)]};
}
function segmentHit(p,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return dist(p,[a[0]+t*dx,a[1]+t*dy]);
}
function contains(ps,[x,y]){
  let odd=false;
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const [u,v]=ps[i],[a,b]=ps[j];
    if((v>y)!==(b>y)&&x<u+(y-v)*(a-u)/(b-v))odd=!odd;
  }
  return odd;
}
// Compare interiors in project coordinates. Shared corners and coincident
// boundary segments are legal. Crossing segments can form a narrow overlap
// between vertices. Otherwise one scan per horizontal strip is sufficient.
function overlap(a,b){
  if(!(a?.length>=3&&b?.length>=3))return false;
  for(const k of [0,1]){
    const u=a.map(p=>p[k]),v=b.map(p=>p[k]);
    if(Math.max(...u)<=Math.min(...v)||Math.max(...v)<=Math.min(...u))return false;
  }
  const side=([x,y],[u,v],[p,q])=>(u-x)*(q-y)-(v-y)*(p-x);
  for(let i=0;i<a.length;i++){
    const p=a[i],q=a[(i+1)%a.length];
    for(let j=0;j<b.length;j++){
      const r=b[j],s=b[(j+1)%b.length];
      if(side(p,q,r)*side(p,q,s)<0&&side(r,s,p)*side(r,s,q)<0)return true;
    }
  }
  const cuts=(ring,y)=>{
    const xs=[];
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      if((z>y)!==(v>y))xs.push(x+(u-x)*(y-z)/(v-z));
    }
    return xs.sort((l,r)=>l-r);
  };
  const ys=[...new Set([...a,...b].map(p=>p[1]))].sort((l,r)=>l-r);
  for(let k=1;k<ys.length;k++){
    const y=(ys[k-1]+ys[k])/2,u=cuts(a,y),v=cuts(b,y);
    for(let i=0,j=0;i+1<u.length&&j+1<v.length;){
      if(Math.min(u[i+1],v[j+1])-Math.max(u[i],v[j])>1e-6)return true;
      if(u[i+1]<v[j+1])i+=2;else j+=2;
    }
  }
  return false;
}
function simple(ps,closed=true){
  if(ps.length<(closed?3:2))return false;
  const sides=closed?[...ps,ps[0]]:ps;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  for(let i=1;i<sides.length;i++){
    const a=sides[i-1],b=sides[i];
    if(dist(a,b)<1)return false;
    for(let j=i+2;j<sides.length;j++){
      if(closed&&i===1&&j===sides.length-1)continue;
      const c=sides[j-1],d=sides[j];
      if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||
          Math.min(segmentHit(c,a,b),segmentHit(d,a,b),segmentHit(a,c,d),segmentHit(b,c,d))<.01)return false;
    }
  }
  return !closed||Math.abs(ps.reduce((s,p,i)=>s+cross([0,0],p,sides[i+1]),0))>1;
}
const rowName=r=>({district:"Quartiersfläche",alignment:"Straßenlinie",parcel:"Grundstück"})[r.type]||names[r.type];
function withRing(row,ring){return {...row,ring,a:[...ring[0],0],b:[...ring[1],0]}}
// Shared corners of neighbouring lots belong to one subdivision. Unrelated sketches
// and buildings stay independent, even when coordinates happen to coincide.
function changeLine(rows,row,insert=-1){
  const before=rows.find(v=>v.id===row.id);
  if(!before)throw Error("Zeichnung wurde inzwischen geändert.");
  const family=row.type==="parcel"&&row.id.match(/^lot-[^-]+-/)?.[0];
  const moves=new Map();
  if(family)before.ring.forEach((v,i)=>{
    const dest=row.ring[insert>=0&&i>=insert?i+1:i];
    if(dist(v,dest)>0)moves.set(String(v),dest);
  });
  const changed=rows.map(v=>{
    if(v.id===row.id)return row;
    if(!family||v.storey!==row.storey||v.type!=="parcel"||!v.id.startsWith(family))return v;
    const ring=[];
    for(const [i,p] of v.ring.entries()){
      ring.push(moves.get(String(p))||p);
      if(insert>0){
        const a=before.ring[insert-1],b=before.ring[insert%before.ring.length],q=v.ring[(i+1)%v.ring.length];
        if((!dist(a,p)&&!dist(b,q))||(!dist(a,q)&&!dist(b,p)))ring.push(row.ring[insert]);
      }
    }
    if(ring.length===v.ring.length&&ring.every((p,i)=>p===v.ring[i]))return v;
    if(ring.length>256||!simple(ring))throw Error("Die Änderung würde ein Nachbargrundstück ungültig machen.");
    return withRing(v,ring);
  });
  if(row.study)checkSiteSpace(rows,row,[],row.id);
  if(family){
    const owner=rows.find(v=>v.study&&siteLots(v,[row]).length);
    if(owner)checkSiteSpace(rows,owner,changed.filter((v,i)=>v!==rows[i]),owner.id);
  }
  return changed;
}
function valid(r){
  return typeof r?.id==="string"&&typeof r.storey==="string"&&(Object.hasOwn(names,r.type)||["district","alignment","parcel"].includes(r.type)&&Array.isArray(r.ring)&&r.ring.length>=(r.type==="alignment"?2:3)&&r.ring.length<=256&&r.ring.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=1e9)))&&[r.a,r.b].every(p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e9));
}
function path({type,a,b,ring}){
  if(ring)return (type==="alignment"?ring:[...ring,ring[0]]).map(p=>[...p,0]);
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y;
  if(type==="rect")return [a,[b[0],y,z],b,[x,b[1],z],a];
  if(type==="circle"||type==="ellipse"){
    const u=type==="circle"?dist(a,b):dx,v=type==="circle"?u:dy;
    return Array.from({length:97},(_,i)=>[x+u*Math.cos(i*Math.PI/48),y+v*Math.sin(i*Math.PI/48),z]);
  }
  if(type==="guide"){
    const t=2e6/Math.max(1,dist(a,b));
    return [[x-dx*t,y-dy*t,z],[b[0]+dx*t,b[1]+dy*t,z]];
  }
  return [a,b];
}
function snap(rows,point,tol=125,{details=false}={}){
  let best=null,near=tol,edge=null,gap=tol;
  const guides=[];
  function test(p){const d=dist(point,p);if(d<=near){best=p.slice(0,2);near=d}}
  for(const r of rows){
    if(!valid(r))continue;
    const {a,b,type}=r;
    if(r.ring){r.ring.forEach(test);continue}
    test(a);
    if(type==="ellipse"||type==="circle"){
      const ring=path(r);
      for(let j=0;j<96;j+=24)test(ring[j]);
      continue;
    }
    test(b);
    if(type==="rect"){test([a[0],b[1]]);test([b[0],a[1]])}
    test([(a[0]+b[0])/2,(a[1]+b[1])/2]);
    if(type!=="guide")continue;
    const x=b[0]-a[0],y=b[1]-a[1],t=((point[0]-a[0])*x+(point[1]-a[1])*y)/(x*x+y*y);
    const p=[a[0]+x*t,a[1]+y*t],d=dist(p,point);
    if(d>tol)continue;
    if(d<gap){edge=p;gap=d}
    for(const [q,u,v] of guides){
      const cross=x*v-y*u;if(Math.abs(cross)<.00001)continue;
      const s=((q[0]-a[0])*v-(q[1]-a[1])*u)/cross;test([a[0]+x*s,a[1]+y*s]);
    }
    if(guides.length<64)guides.push([a,x,y]);
  }
  if(!details)return best||edge;
  // A projection moves with the mouse. Only a fixed location can anchor
  // a new pair of tracking guides in the plan editor.
  return best?{point:best,kind:"draft-vertex"}:edge?{point:edge,kind:"guide"}:null;
}
const zoneColors={green:"#a4bf94",garage:"#a89c8a",parking:"#96aab9",drive:"#657482",ramp:"#be8751",underground:"#5268ac"};
function zones(row){
  return Array.isArray(row.study?.zones)?row.study.zones:[];
}
// Adapt only the visible lawn to the edited site. Existing buildings,
// parking and the survey stay in their original project coordinates.
function resizedZones(prior,next){
  const all=zones(prior),clip=root.polygonClipping;
  if(!clip||prior.type!=="district")return all;
  const lawn=all.filter(z=>z.type==="green").map(z=>[z.ring,...(z.holes||[])]);
  if(!lawn.length)return all;
  const ring=path=>{
    const points=path.slice(0,-1).map(p=>p.map(Math.round));
    return points.filter((p,i)=>dist(p,points[(i+1)%points.length])>0);
  };
  try{
    const occupied=clip.difference([prior.ring],lawn);
    const visible=clip.difference([next.ring],occupied);
    const out=all.filter(z=>z.type!=="green");
    for(const [outer,...holes] of visible){
      const boundary=ring(outer);
      if(boundary.length>=3)out.push({type:"green",ring:boundary,holes:holes.map(ring).filter(h=>h.length>=3)});
    }
    return out;
  }catch{
    // Imprecise old garden cut-outs must not block a boundary edit.
    return all;
  }
}
function drawZones(T,group,row,point){
  const packed=new Map();
  for(const z of zones(row)){
    if(!Object.hasOwn(zoneColors,z.type)||!Array.isArray(z.ring)||z.ring.length<3)continue;
    const c=zoneColors[z.type],green=z.type==="green",ramp=z.type==="ramp",garage=z.type==="garage",tg=z.type==="underground";
    const at=(p,h)=>point([...p,h],row.storey);
    const y=green?0:garage?2420:tg?-1000*row.study.rules.drop:12;
    const paths=[z.ring,...(z.holes||[])];
    const vectors=paths.map(ps=>ps.map(p=>new T.Vector2(p[0],p[1])));
    const vertices=paths.flat().map((p,i)=>at(p,ramp&&i>=2?-1000*row.study.rules.drop:y));
    if(!packed.has(c))packed.set(c,[]);
    const faces=packed.get(c);
    for(const [a,b,d] of T.ShapeUtils.triangulateShape(vectors[0],vectors.slice(1)))faces.push(...vertices[a],...vertices[b],...vertices[d]);
    if(garage||ramp||z.type==="parking"){
      for(let j=0;j<z.ring.length;j++){
        const k=(j+1)%z.ring.length,a=vertices[j],b=vertices[k];
        if(garage||ramp){
          const h=ramp?310:0,u=at(z.ring[j],h),v=at(z.ring[k],h);
          if(!ramp||j%2)faces.push(...a,...u,...v,...a,...v,...b);
        }
        if(garage&&j===0){
          // First edge faces the common driveway.
          const door=(x,h,offset)=>at(z.ring[0].map((v,i)=>v+(z.ring[1][i]-v)*x+(v-z.ring[3][i])*offset),h);
          for(const [lo,hi,tone] of [[15,2200,"#60707d"],[820,865,"#afb9bc"],[2170,2220,"#435260"]]){
            const d=lo===15 ? .003 : .005;
            const u=door(.055,lo,d),v=door(.945,lo,d),s=door(.055,hi,d),t=door(.945,hi,d);
            if(!packed.has(tone))packed.set(tone,[]);
            packed.get(tone).push(...u,...s,...t,...u,...t,...v);
          }
        }else if(!garage){
          if(!packed.has("#f8f6df"))packed.set("#f8f6df",[]);
          const mid=z.ring.reduce((v,p)=>v.map((x,k)=>x+p[k]/z.ring.length),[0,0]);
          const inner=p=>at(p.map((x,i)=>x+(mid[i]-x)*.034),22);
          const u=at(z.ring[j],22),v=at(z.ring[k],22),s=inner(z.ring[j]),t=inner(z.ring[k]);
          packed.get("#f8f6df").push(...u,...s,...t,...u,...t,...v);
        }
      }
    }
  }
  for(const [color,data] of packed){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(data,3));geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.92}));
    mesh.raycast=()=>{};mesh.userData.siteZone=true;group.add(mesh);
  }
}
function renderThree(T,group,rows,point){
  const lines=[],guides=[],parcels=[];
  for(const r of rows){
    if(!valid(r))continue;
    if(r.study)drawZones(T,group,r,point);
    const pts=path(r).map(p=>point(p,r.storey)),arr=r.type==="guide"?guides:r.ring?parcels:lines;
    for(let i=1;i<pts.length;i++)arr.push(...pts[i-1],...pts[i]);
  }
  for(const data of [lines,guides,parcels])if(data.length){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(data,3));
    const mesh=new T.LineSegments(g,new T.LineBasicMaterial({color:data===guides?0xef6726:data===parcels?0x248278:0x165bd5,transparent:true,opacity:.94,depthWrite:false,depthTest:data===parcels}));
    mesh.raycast=()=>{};mesh.renderOrder=8;group.add(mesh);
  }
}
// A site proposal is saved as ordinary line-brush bodies. Parcel sketches stay
// independent of the authoritative project boundary from OpenLayer.
function siteBodies(rows,kind,count,rise,rules={}){
  return rows.map(({path,depth,ring},i)=>{
    const house=kind==="house",center_mm=[0,1].map(k=>(path[0][k]+path[1][k])/2);
    const base={design:"box",width_mm:2000,depth_mm:2000,center_mm,radius_mm:0,turn_deg:0,sides:64,
      shear_x_mm:0,shear_z_mm:0,twist_deg:0,top_pct:100,slope_mm:0,material_ref:"concrete"};
    const body={...base,path_mm:path,path_width_mm:depth,free_points_mm:ring,preview_base_mm:0,role:"building",
      label:(house?"Haus ":"Wohnanlage ")+(i+1),building_outline:true,height_mm:count*(rise+200),preview_color:house?"#e6dbc9":"#c5d3d5",
      storeys:{count,rise,kind:"residential"}};

    const pitch=rules.pitch??18,overhang=["closed","freeClosed"].includes(rules.form)?0:Math.round(1000*(rules.overhang??1));
    const bearing=Math.round(overhang*Math.tan(pitch*Math.PI/180));
    const h=200+bearing+Math.round(depth*.5*Math.tan(pitch*Math.PI/180));
    const axis=path[1].map((x,k)=>(x-path[0][k])/dist(...path));
    const extended=path.map((p,i)=>p.map((x,k)=>Math.round(x+axis[k]*overhang*(i?1:-1))));
    const eaves=ring.map((p,i)=>p.map((x,k)=>{
      const end=i<2?1:0;return Math.round(x+extended[end][k]-path[end][k]+(x-path[end][k])*2*overhang/depth);
    }));
    const vertices=[...eaves.map(([x,z])=>[x,0,z]),...eaves.map(([x,z])=>[x,200,z]),
      ...[1,0].map(i=>[extended[i][0],h,extended[i][1]])];
    const faces=[[0,1,2,3],[1,0,4,8,5],[2,1,5,6],[3,2,6,9,7],[0,3,7,4],[4,7,9,8],[5,8,9,6]];
    const roof={...base,height_mm:h,role:"roof",label:"Satteldach",preview_base_mm:count*(rise+200)-bearing,
      preview_color:"#b7644a",mesh_mm:{vertices,faces},roof_config:{type:"gable",axis:"auto",ring,pitch,depth:200,
        overhang,bearing_mm:bearing,close:true}};
    return {body,roof,kind};
  });
}
const finishFloor=finish;
// A shared token links one study to its parcels and independently editable
// building bodies. Imported older models used separate timestamps. Only match
// their generated footprints where a garden cut-out identifies the same house.
function siteToken(row){return row?.id?.match(/^outline-(q[a-z0-9]{11,32})$/)?.[1]}
function siteFloor(floors){
  return floors.reduce((f,s)=>!f||Math.abs(s.elevationMm)<Math.abs(f.elevationMm)?s:f,null);
}
function onLevel(row,level,single=false){
  if(single)return row.storey===level;
  return row.storey===level||!!row.study||row.type==="parcel"&&/^lot-q[a-z0-9]{11,32}-/.test(row.id);
}
function siteLots(site,rows){
  const key=siteToken(site);
  return rows.filter(r=>{
    if(r.type!=="parcel")return false;
    if(key)return r.id.startsWith("lot-"+key+"-");
    if(r.storey!==site.storey)return false;
    if(!/^lot-[a-z0-9]{7,10}-\d+$/.test(r.id))return false;
    const rings=site.type==="district"?[site.ring]:site.study.zones.filter(z=>z.type==="green").map(z=>z.ring);
    return r.ring.every(p=>rings.some(ring=>contains(ring,p)||ring.some((a,i)=>segmentHit(p,a,ring[(i+1)%ring.length])<3)));
  });
}
function checkSiteSpace(rows,outline,lots=[],omit=null){
  // Road layouts have an open axis, so use their actual lots instead of
  // closing the polyline or occupying the entire bounding box.
  const rings=(site,plots)=>site.type==="district"?[site.ring,...plots.map(p=>p.ring)]:
    (plots.length?plots:zones(site).filter(z=>z.type==="green")).map(p=>p.ring);
  const next=rings(outline,lots);
  for(const existing of rows){
    if(!existing.study||existing.id===omit)continue;
    const occupied=rings(existing,siteLots(existing,rows));
    if(next.some(a=>occupied.some(b=>overlap(a,b))))
      throw Error("Quartiere überschneiden sich. Grenze verschieben oder das bestehende Quartier öffnen.");
  }
}
function siteMembers(site,copies){
  const key=siteToken(site),ids=new Set();
  const holes=key?[]:site.study.zones.flatMap(z=>z.holes||[]);
  for(const {primitive:p} of copies){
    const m=p.metadata,id=p.primitive_ref;
    if(key){
      if(id.startsWith("design_"+key+"_")&&(m?.feature?m.feature.scope?.startsWith("site_"+key+"_"):
         m?.role==="building"||m?.role==="roof"&&!m.roof_link?.length))ids.add(id);
      continue;
    }
    if(m?.role!=="building"||m.feature||/^design_q[a-z0-9]{11,32}_/.test(id))continue;
    if(m.storey_id===site.storey&&m.path_mm?.length===2&&
       /^(Haus|Wohnanlage) \d+$/.test(m.label)&&m.free_points_mm?.length===4&&
       holes.some(r=>r.length===4&&m.free_points_mm.every(a=>r.some(b=>dist(a,b)<240))))ids.add(id);
  }
  for(const {primitive:p} of copies){
    const m=p.metadata;
    if(m?.role==="roof"&&m.roof_link?.length&&m.roof_link.every(link=>ids.has(link.id)))ids.add(p.primitive_ref);
  }
  return ids;
}
function removeStudy(state,site){
  const lines=new Set([site.id,...siteLots(site,state.linework).map(r=>r.id)]);
  state.linework=state.linework.filter(row=>!lines.has(row.id));
  for(const id of siteMembers(site,state.localCopies))state.hiddenElementRefs.add(id);
}
function removeEmptySites(state,removed){
  for(const site of state.linework||[]){
    if(!site.study)continue;
    const ids=[...siteMembers(site,state.localCopies)];
    if(ids.some(id=>removed.has(id))&&ids.every(id=>state.hiddenElementRefs.has(id)))removeStudy(state,site);
  }
}
function neighbourhood({opt,panel,overlay,getLevel,project,signal,close,refreshFinishes}){
  const libraryUrl=opt.planUrl?.replace(/\/automation\/plan\/variants$/,"/library/recipes");
  const dialog=root.VPSiteDialog.mount(panel,{send,onChange:change,onFinish:changeFinish,signal,planUrl:opt.planUrl,
    libraryUrl:libraryUrl!==opt.planUrl?libraryUrl:null});
  const {area,el,get:field,edges,constraints}=dialog;
  root.VPDistrictDialog?.mount(area.querySelector('[data-rule-group="plot"]'),opt,signal);
  function clearEdges(){edges.clear();constraints.lines.clear()}
  const status=el("output"),tabs=el(".vp-site-options");
  function loading(kind,active){
    if(active)area.dataset[kind]="";
    else delete area.dataset[kind];
    const pending=area.hasAttribute("data-placing")||area.hasAttribute("data-solving");
    area.setAttribute("aria-busy",String(pending));
  }
  const notice=document.createElement("aside");
  notice.className="vp-site-report";notice.hidden=true;
  notice.setAttribute("role","status");notice.dataset.editorUiInteractive="true";
  panel.after(notice);
  let dismissTimer;
  signal.addEventListener("abort",()=>{clearTimeout(dismissTimer);notice.remove()},{once:true});
  function issues(v){
    const messages=(v.warnings||[]).map(w=>w.message).filter(Boolean);
    if(v.metrics.missing&&!messages.some(t=>/Stellpl|Parken/i.test(t)))
      messages.push(v.metrics.missing+" Stellplätze fehlen.");
    return [...new Set(messages)];
  }
  function report(v,replaced){
    const notes=issues(v);
    clearTimeout(dismissTimer);
    notice.hidden=true;
    if(!notes.length&&(!replaced||opt.editor))return;
    const title=document.createElement("strong"),dismiss=document.createElement("button");
    title.textContent=(replaced?"Neu generiert":"Erstellt")+" · "+v.buildings.length+" Gebäude";
    dismiss.type="button";dismiss.textContent="×";dismiss.setAttribute("aria-label","Hinweise schließen");
    dismiss.onclick=()=>{notice.hidden=true};
    notice.replaceChildren(dismiss,title);
    if(notes.length){
      const list=document.createElement("ul");
      for(const note of notes){
        const row=document.createElement("li");row.textContent=note;list.append(row);
      }
      notice.append(list);
    }else dismissTimer=setTimeout(()=>{notice.hidden=true},6500);
    if(replaced&&!opt.editor){
      const hint=document.createElement("small");
      hint.textContent="Vorherigen Stand mit Strg+Z wiederherstellen.";notice.append(hint);
    }
    notice.hidden=false;
  }
  function describe(button,icon,text,title=text){
    if(button===field("end"))button.toggleAttribute("data-finished",finished);
    button.innerHTML=dialog.icon(icon)+"<span>"+text+"</span>";
    button.title=title;button.setAttribute("aria-label",title);
  }
  let pts=[],mode="area",rows=[],selected=0,job=0,timer,request,saving=false,surface;
  let finished=false,drag=null,sketch=null,preference=null;
  let original=null,otherChanges=false,applySystem=false;
  const variant=()=>rows[selected]?.buildings;
  const designs=root.VPFacadeEdits?.book();
  // Keep the comparison value detached. CAD may mutate the row in place.
  let facadeSource;
  function sameStudy(proposal){
    const r=original?.study?.rules;
    return r&&r.kind===proposal.query.kind&&r.pattern===(proposal.recipe?.pattern??proposal.homePattern)&&
      r.label===proposal.variant.label&&(r.unitsPerLevel||0)===(proposal.variant.unitsPerLevel||0)&&
      (r.skinStyle||"sample")===field("skin").value;
  }
  async function readHousing(proposal,building,abortSignal){
    const index=Number(building.slice(1))-1;
    if(sameStudy(proposal)){
      const id="design_"+siteToken(original)+"_"+(2*index);
      const find=()=>opt.facadeBodies?.().find(host=>host.id===id)?.body;
      const body=find();
      if(!body?.automatic)throw Error("Der vorhandene Wohnbauplan fehlt oder ist nicht eindeutig zugeordnet.");
      return {body,find};
    }
    const {variant:v,query:q}=proposal,row=v.buildings[index];
    const [{body}]=siteBodies([row],q.kind,v.metrics.floors,q.rise,v.rules);
    const result=await send(planRequest(body,row.partyEdges,getLevel(),q.kind==="house"),abortSignal);
    body.automatic=result.variants?.[0];
    if(!body.automatic)throw Error("Grundriss konnte nicht erstellt werden.");
    body.storeys.floorBuildUps=[body.automatic.options.buildup];
    return {body};
  }
  // Finish changes affect only confirmed wall hosts. Leave their plans, local
  // CAD edits and pending choices in the other tabs untouched.
  async function changeFinish(id,restore){
    const row=original,r=row?.study?.rules;
    if(!r||!opt.facadeBodies||!r.floorCategory&&!["house","complex"].includes(r.kind)||
       r.kind!==field("use").value||!!r.floorCategory!==dialog.full())return;
    if(saving||opt.locked()){restore();return}
    const version=job,stamp=siteToken(row),project=root.VPFacadeProject;
    const unchanged=()=>!signal.aborted&&version===job&&original===row&&!opt.locked()&&
      JSON.stringify(opt.rows().find(x=>x.id===row.id))===facadeSource;
    const bodies=()=>opt.facadeBodies().filter(h=>h.id?.startsWith("design_"+stamp+"_")&&h.body?.automatic)
      .sort((a,b)=>Number(a.id.split("_").at(-1))-Number(b.id.split("_").at(-1)));
    const note=field("finish-message");
    note.hidden=true;
    saving=true;area.inert=true;
    try{
      const hosts=bodies();
      if(!unchanged()||!hosts.length||hosts.some((h,i)=>h.id!=="design_"+stamp+"_"+2*i))
        throw Error("Gebäudezuordnung geändert. Grundstück erneut öffnen.");
      let next;
      const records=project.resolve([row],hosts);
      if(records.length===hosts.length&&records.every(item=>!item.error&&item.hostId&&item.value.scene[id])){
        next=row;
        for(const entry of records){
          const item=project.entries([next]).find(v=>v.key===entry.key);
          next=project.switchRows([next],item,id)[0];
        }
      }else{
        if(!query||!request)throw Error("Platzierung noch nicht verfügbar.");
        const raw=await wallFinishes(hosts,r,version,false);
        const rules={...r};
        if(raw)rules.facadeDesign=raw;else delete rules.facadeDesign;
        next={...row,study:{...row.study,rules}};
        if(raw)rules.facadeDesign=project.bind(next,hosts);
      }
      if(!unchanged()||project.resolve([next],bodies()).some(item=>item.error))
        throw Error("Grundriss hat sich geändert. Grundstück erneut öffnen.");
      const linework=opt.rows().map(x=>x.id===row.id?next:x);
      if(await opt.save({linework})===false)throw Error("Fassade konnte nicht übernommen werden.");
      if(version!==job||signal.aborted)return;
      original=next;facadeSource=JSON.stringify(next);
      designs?.reset(next.study.rules.facadeDesign);
      refreshFinishes?.();
    }catch(error){
      if(version===job&&!signal.aborted){restore();note.hidden=false;note.textContent=error.message}
    }finally{saving=false;area.inert=false}
  }
  async function commitFacade(raw,proposal,building){
    if(opt.locked()||saving||rows[selected]!==proposal.variant)throw Error("Lagevariante ist inzwischen gesperrt oder geändert.");
    const source=opt.rows(),prior=original&&source.find(row=>row.id===original.id);
    if(original&&(!prior?.study||JSON.stringify(prior)!==facadeSource))
      throw Error("Quartier wurde inzwischen geändert. Vor der Übernahme erneut öffnen.");
    const message=proposal.query.kind==="conservatory"?"Sonderhaut":["university","culture"].includes(proposal.query.kind)?"Freiformfassaden":
      proposal.query.kind==="stadium"?"Stadionhülle":proposal.query.kind==="tower"?"Hochhausfassaden":
      proposal.query.kind==="hall"?"Hallenfassaden":proposal.recipe?"Beide Fassaden":"Wohnfassaden";
    const reflect=()=>{
      if(proposal.recipe)return;
      const records=JSON.parse(raw).records.map(([,r])=>r.active);
      dialog.selectFinish(new Set(records).size===1?records[0]:"mixed");
    };
    if(!sameStudy(proposal)){
      reflect();
      return message+" vorgemerkt. Mit „Erstellen“ oder „Neu generieren“ ins Modell übernehmen.";
    }
    const r=original.study.rules;
    const next={...prior,study:{...prior.study,rules:{...r,facadeDesign:raw}}};
    if(opt.facadeBodies)next.study.rules.facadeDesign=root.VPFacadeProject.bind(next,opt.facadeBodies(),building);
    saving=true;
    try{
      const applied=await opt.save({linework:source.map(row=>row===prior?next:row)});
      if(applied===false)throw Error("Änderung konnte nicht übernommen werden.");
      original=next;facadeSource=JSON.stringify(next);reflect();
      if(opt.facadeBodies){
        const scope="site_"+siteToken(next)+"_"+(Number(building.slice(1))-1);
        const item=root.VPFacadeProject.resolve([next],opt.facadeBodies()).find(item=>item.scope===scope);
        const suffix=item?.error?" übernommen. "+item.error:
          opt.editor?" im Modell übernommen.":" übernommen. Projekt wie gewohnt speichern.";
        return {confirmed:next.study.rules.facadeDesign,message:message+suffix};
      }
      return message+(opt.editor?" im Modell übernommen.":" übernommen. Projekt wie gewohnt speichern.");
    }finally{saving=false}
  }
  const facade=root.VPFacade?.mount({anchor:field("facade-tools"),send,signal,
    designs,commitFacade,readHousing,
    readProposal:()=>({variant:rows[selected],query,originXZ:pts[0].map(Math.round),
      programme:dialog.full()?prepared?.map(item=>item.body)||[]:null,
      homePattern:dialog.isRecipe()?null:dialog.remember(rows[selected].metrics.floors).pattern,
      recipe:dialog.isRecipe()&&!dialog.full()?dialog.recipe(rows[selected].metrics.floors):null})});
  const attachments=new Map();
  function volumeChoices(){
    const panel=field("site-volumes"),list=field("attachments");
    if(!panel||!opt.siteBodies)return;
    const active=original?.study&&dialog.isRecipe()&&!dialog.full()&&field("use").value===original.study.rules.kind;
    panel.hidden=!active;
    if(!active)return;
    const bodies=opt.siteBodies(),targets=variant().length;
    list.replaceChildren();
    for(const {id,label} of bodies){
      const line=document.createElement("label"),name=document.createElement("span"),select=document.createElement("select");
      name.textContent=label;
      select.add(new Option("Eigenständig",""));
      for(let i=0;i<targets;i++)select.add(new Option("Gebäude "+(i+1),String(i)));
      select.value=attachments.get(id)??"";
      select.disabled=!field("preserve-form").checked;
      select.onchange=()=>{if(select.value)attachments.set(id,select.value);else attachments.delete(id)};
      line.append(name,select);list.append(line);
    }
    panel.querySelector("small").hidden=!bodies.length;
  }
  const minimum=()=>mode==="area"?3:2;
  function contours(){
    const source=opt.rows(),omit=new Set(original?siteLots(original,source):[]);
    return source.flatMap(row=>{
      if(!onLevel(row,getLevel())||row.id===sketch||omit.has(row)||!valid(row)||
         !["district","parcel","rect","circle","ellipse"].includes(row.type))return [];
      const ring=path(row).slice(0,-1).map(([x,y])=>[Math.round(x),Math.round(y)]);
      return ring.length>=3&&ring.length<=128?[{label:rowName(row),ring}]:[];
    });
  }
  const boundary=()=>withRing({type:mode==="area"?"district":"alignment",storey:getLevel(),id:"outline-"+Date.now().toString(36)},pts);
  let context,query;
  // Immutable local solver replies. Coordinates are translated by choose/update,
  // so every consumer needs its own copy. Never add alternative plans to the model.
  const previews=new Map();
  let chars=0;
  const previewKey="vp-site-previews/2";
  function rememberReply(key,raw){
    if(raw.length+key.length>6000000)return;
    const size=([k,v])=>k.length+v.length;
    while(previews.size>=20||chars+key.length+raw.length>6000000){
      const oldest=previews.entries().next().value;
      chars-=size(oldest);previews.delete(oldest[0]);
    }
    previews.set(key,raw);chars+=key.length+raw.length;
  }
  // The last confirmed view can survive a reload of this browser tab.
  // Limit synchronous storage. A blocked or full cache never prevents a save.
  const pageKey=location.pathname+"|"+opt.planUrl;
  try{
    const last=JSON.parse(sessionStorage.getItem(previewKey));
    if(last?.page===pageKey&&Array.isArray(last.entries))
      for(const [key,raw] of last.entries){
        if(typeof key==="string"&&typeof raw==="string"&&JSON.parse(raw)?.variants?.length)
          rememberReply(key,raw);
      }
  }catch{}
  let activePlans=[];
  function retainView(){
    const keys=new Set([JSON.stringify(query),...activePlans]);
    const entries=[...keys].filter(k=>previews.has(k)).map(k=>[k,previews.get(k)]);
    if(entries.reduce((n,[k,v])=>n+k.length+v.length,0)>2000000)return;
    try{sessionStorage.setItem(previewKey,JSON.stringify({page:pageKey,entries}))}catch{}
  }
  async function previewReply(input,abort){
    const key=JSON.stringify(input);
    if(previews.has(key))return JSON.parse(previews.get(key));
    const reply=await send(input,abort);
    if(!abort.aborted&&reply.ok&&reply.variants?.length&&!previews.has(key))
      rememberReply(key,JSON.stringify(reply));
    return reply;
  }
  async function send(body,signal){
    const res=await fetch(opt.planUrl,{method:"POST",headers:{"Content-Type":"application/json"},signal,body:JSON.stringify(body)});
    const data=await res.json();
    if(!data.ok)throw Error(data.message||"Berechnung fehlgeschlagen.");
    return data;
  }
  function details(v,node){
    node.replaceChildren();
    const m=v?.metrics,r=v?.rules;
    if(!m||!r)return;
    const fmt=n=>n==null?"–":n.toLocaleString("de-DE",{maximumFractionDigits:2});
    const add=(a,b)=>{const label=document.createElement("span"),value=document.createElement("b");
      label.textContent=a;value.textContent=b;node.append(label,value)};
    if(m.stale){add("Bestand geändert","Kennzahlen veraltet");node.lastChild.className="vp-shortage"}
    add("Entwurfsstand · "+r.area,fmt(m.area)+" m²");
    add("GRZ I / II",fmt(m.grz)+" / "+fmt(m.grz2));
    add("GFZ / BMZ",fmt(m.gfz)+" / "+fmt(m.bmz));
    if(m.floorArea) add("Geschossfläche"+(m.estimated?" · ca.":""),fmt(m.floorArea)+" m²");
    add("Grünfläche",fmt(m.green)+" m²");
    if(m.ridge)add("Traufe / First",fmt(m.wall)+" / "+fmt(m.ridge)+" m");
    add("H / Grenzabstand",fmt(m.H)+" / "+fmt(m.clearance)+" m");
    if(m.required){
      add("Parken · "+(m.estimated?"ca. ":"")+m.required+" Plätze","Außen "+m.parking+" · Garage "+m.garage);
      add("Tiefgarage",m.underground+" Plätze");
      add("Straßenbezug",({drawn:"Straßenlinie",wfs:"GeoServer",boundary:"Grenze · Ersatz"})[m.street]);
      if(m.missing){add("Noch offen",m.missing+" Plätze");node.lastChild.className="vp-shortage"}
    }
  }
  function projectLocation(){
    const o=context?.origin,a=context?.anchor;
    if(!o||!a)return;
    const [east,north]=context.metresPerDegree||[111320*Math.cos(o.latitude*Math.PI/180),111132];
    return [o.longitude+(pts[0][0]-a[0])/(1000*east),o.latitude+(pts[0][1]-a[1])/(1000*north)];
  }
  function projectZones(v){
    const shift=ring=>ring.map(p=>p.map((x,k)=>x+pts[0][k]));
    return (v.zones||[]).map(z=>({...z,ring:shift(z.ring),holes:(z.holes||[]).map(shift)}));
  }
  function boundaryHit(xy,target){
    if(mode!=="area"||finished)return;
    let hit,near=8;
    for(const ring of context?.rings||[]){
      const ps=ring.map(p=>project([...p,0],target));
      ps.forEach((v,i)=>{
        const k=(i+1)%ps.length;
        if(dist(v,ps[k])<.1)return;
        const d=segmentHit(xy,v,ps[k]);
        if(d<=near){near=d;hit=[ring[i],ring[k],ring]}
      });
    }
    return hit;
  }
  function useEdge([from,to,ring]){
    let a=from.map(Math.round),b=to.map(Math.round);
    if(field("whole").checked){
      if(ring.length>129){status.textContent="Maximal 128 Punkte. Einzelne Kanten übernehmen.";return}
      clearEdges();pts=ring.map(p=>p.map(Math.round));if(dist(pts[0],pts.at(-1))<2)pts.pop();
      finished=true;update();return;
    }
    if(!pts.length)pts=[a,b];
    else{
      if(dist(pts.at(-1),b)<2||dist(pts[0],a)<2)[a,b]=[b,a];
      if(dist(pts.at(-1),a)<2){
        if(dist(pts[0],b)<2){if(pts.length>2)finish();return}
        if(pts.length<128&&!pts.some(v=>dist(v,b)<2)){clearEdges();pts.push(b)}
      }else if(dist(pts[0],b)<2){
        if(pts.length<128&&!pts.some(v=>dist(v,a)<2)){clearEdges();pts.unshift(a)}
      }else{status.textContent="Angrenzende Kante wählen oder mit Umschalt einen freien Punkt setzen.";return}
    }
    update();
  }
  function finish(){
    if(saving)return;
    if(pts.length<minimum()||finished){close();return}
    finished=true;drag=null;describe(field("end"),"draw","Weiterzeichnen");paint();
  }
  field("end").onclick=()=>{if(finished){finished=false;describe(field("end"),"check","Abschließen","Umriss abschließen (Esc)");paint()}else finish()};
  field("check").onclick=async()=>{
    const study=original,node=field("check-result");
    if(!study||saving||!opt.checkSite)return;
    field("check").disabled=true;
    node.textContent="Bestand wird geprüft …";
    try{
      const report=await opt.checkSite(study);
      if(study===original)node.textContent=report;
    }catch(error){if(study===original)node.textContent=error.message}
    finally{field("check").disabled=false}
  };
  field("outline").onclick=async()=>{
    if(saving||opt.locked())return;
    if(original){
      if(!root.confirm("Quartier einschließlich seiner Gebäude und Grundstücksteilung löschen?"))return;
      saving=true;
      try{
        await opt.createSite({storey:original.storey,buildings:[],parcels:[],outline:original,sketch:original.id,remove:true});
        close();
      }catch(e){status.textContent=e.message}
      finally{saving=false}
      return;
    }
    if(!simple(pts,mode==="area")){status.textContent="Kontur ohne Kreuzungen zeichnen.";return}
    saving=true;
    try{
      const row={...boundary(),id:sketch||"sketch-"+Date.now().toString(36)};
      checkSiteSpace(opt.rows(),row,[],sketch);
      await opt.save({linework:sketch?changeLine(opt.rows(),row):[...opt.rows(),row]});close();
    }
    catch(e){status.textContent=e.message}
    finally{saving=false}
  };
  function paint(cursor){
    if(area.hidden||!surface)return;
    const projectAll=ps=>ps.map(p=>project([...p,0],surface)).join(" ");
    const tag=(ps,fill,stroke,closed=true)=>'<'+(closed?'polygon':'polyline')+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.7" points="'+projectAll(ps)+'"/>';
    const line=cursor&&!finished&&!drag?[...pts,cursor]:pts;
    const {buildable,exclusions=[],buildingLines=[]}=mode==="area"?constraints.read():{};
    const winding=Math.sign(pts.reduce((sum,[x,y],i)=>{
      const [u,v]=pts[(i+1)%pts.length];return sum+x*v-y*u;
    },0));
    overlay.innerHTML=(line.length>1?tag(line,mode==="area"?"#4c94ff18":"none","#2269cf",mode==="area"):"")+
      (buildable?tag(buildable,"#00896713","#008967"):"")+
      exclusions.map(ring=>tag(ring,"#bd343535","#bd3435")).join("")+
      (rows[selected]?.zones||[]).filter(z=>z.type!=="green").map(z=>z.type==="underground"?
        '<polygon fill="#516cb30a" stroke="#516cb3" stroke-dasharray="6 4" points="'+projectAll(z.ring)+'"/>':tag(z.ring,zoneColors[z.type]+"ad",zoneColors[z.type])).join("")+
      (field("setbacks").checked?variant()||[]:[]).filter(b=>b.setback).map(b=>
        '<path fill="#f3a32230" fill-rule="evenodd" stroke="#b8690e" stroke-dasharray="5 3" d="M'+projectAll(b.setback)+'Z M'+projectAll(b.ring)+'Z"/>').join("")+
      (variant()||[]).map(b=>(b.lot.length?tag(b.lot,"#8ac3a127","#3e926d"):"")+(b.plates?b.plates[0].polygons.map(poly=>
        '<path fill="#327ed994" fill-rule="evenodd" stroke="#114a98" d="'+poly.map(r=>"M"+projectAll(r)+"Z").join(" ")+'"/>').join(""):
        tag(b.ring,"#327ed994","#114a98")+tag(b.path,"none","#fff",false))).join("")+
      (field("form").value==="closed"?[...edges].filter(i=>i<pts.length).map(i=>'<polyline points="'+projectAll([pts[i],pts[(i+1)%pts.length]])+'" fill="none" stroke="#ce660f" stroke-width="4"/>').join(""):"")+
      buildingLines.map(({edge,offset})=>{
        const a=pts[edge],b=pts[(edge+1)%pts.length];if(!a||!b)return "";
        const scale=winding*offset/(dist(a,b)||1);
        const segment=[a,b].map(([x,y])=>[x-scale*(b[1]-a[1]),y+scale*(b[0]-a[0])]);
        return '<polyline points="'+projectAll(segment)+'" fill="none" stroke="#8e35b1" stroke-width="3" stroke-dasharray="9 3"/>';
      }).join("")+
      pts.map(p=>{const [x,y]=project([...p,0],surface);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="white" stroke="#2269cf" stroke-width="2"/>'}).join("");
    // Keep the fixed preview in the same stacking context as the tool panel.
    if(overlay.parentElement!==panel.parentElement)panel.before(overlay);
  }
  const plans=new Map(),programs=el(".vp-site-programs");
  let previewSerial=0;
  let nativeRequest,prepared=null,preferredPlan=0,recentPick=null;
  function describeFrame(){
    const node=field("system-info");
    const names={steel:"Stahlskelett",timber:"Holzskelett",concrete:"Stahlbetonskelett",masonry:"Tragende Wände"};
    const system=field("system").value;
    node.textContent=names[system];
    if(!prepared)return;
    dialog.framePreview(prepared[0].frame.parts,prepared[0].recipe.path);
    const parts=prepared.flatMap(p=>p.frame.parts);
    const count=role=>parts.filter(p=>p.body.role===role).length;
    node.textContent+=system==="masonry"?" · "+count("beam")+" Ringankerabschnitte":
      " · "+count("column")+" Stützen · "+count("beam")+" Träger";
    node.textContent+=" · "+(prepared[0].body.automatic.options.wall/10).toLocaleString("de-DE")+" cm Außenwand";
  }
  function cancelProgramme(){
    nativeRequest?.abort();nativeRequest=null;loading("solving",false);prepared=null;dialog.previewPlan(null);
  }
  function projectForm(b,count){
    if(!dialog.isRecipe())return;
    const {path,ring,depth,partyEdges=[]}=b;
    const layers=root.VPRecipes.planPlates({...dialog.recipe(count,true),path,ring,depth,partyEdges});
    const ground=layers[0].polygons;
    if(layers.length===1&&ground.length===1&&ground[0].length===1&&ground[0][0].length===4&&
      ring.every(p=>ground[0][0].some(q=>dist(p,q)<3)))return;
    b.plates=layers;
  }
  function programmeInput(choice,b){
    const {path,depth,plates}=b,count=choice.metrics.floors;
    if(b.formError)throw Error(b.formError);
    if(plates?.some(layer=>layer.polygons.length!==1))
      throw Error("Eigenes Raumprogramm erfordert einen zusammenhängenden Grundriss. Unter Grundriss „Je Flügel“ wählen.");
    const [ring,...holes]=plates?.[0].polygons[0]||[b.ring];
    const clear=query.rise-(dialog.isRecipe()?200:0),style=({band:"band",full:"full"})[field("skin").value]||"grid";
    if(clear<2200||clear+200>8000||count*(clear+200)>120000)
      throw Error("Geschosshöhe inklusive 20 cm Decke und Gesamthöhe bis 120 m prüfen.");
    const homes=choice.unitsPerLevel||Math.max(1,Math.round(choice.metrics.units/(count*choice.buildings.length)));
    const size=points=>Math.abs(points.reduce((sum,[x,y],i)=>{
      const [a,c]=points[(i+1)%points.length];return sum+x*c-y*a;
    },0))/2e6;
    const usable=size(ring)-holes.reduce((sum,h)=>sum+size(h),0);
    const program=dialog.programme(count,usable,homes);
    const local=pts=>pts.map(p=>p.map((x,i)=>x-ring[0][i]));
    const system=field("system").value;
    const envelope={steel:[260,"#a9bfce"],timber:[300,"#d1a479"],concrete:[320,"#c0c6c8"],masonry:[365,"#c38770"]}[system];
    const siteSteps=plates?.slice(1).map(({fromLevel,polygons:[[outer,...inner]]})=>
      ({fromLevel,ring:local(outer),holes:inner.map(local)}));
    const attached=b.partyEdges?.map(i=>local([b.ring[i],b.ring[(i+1)%4]]));
    return {schema:"vp-plan/1",siteForm:true,ring:local(ring),...(plates?{holes:holes.map(local)}:{path:local(path)}),
      ...(siteSteps?.length?{siteSteps}:{}),...(attached?.length?{siteParty:attached}:{}),program,placeFurniture:true,
      options:{...(plates?{}:{depth}),count,rise:clear,slab:200,style,balcony:0,cores:dialog.coreCount(),
        construction:system,wall:envelope[0],color:envelope[1],
        buildup:finishFloor(opt.floors().find(s=>s.id===getLevel()))}};
  }
  function assembleProgramme(b,plan,index){
    const {count,rise,slab}=plan.options;
    const kind=dialog.isRecipe()?field("use").value:"office";
    const recipe={kind,path:b.path,ring:b.ring,depth:b.depth,count,rise:rise+slab,stage:"technical",
      system:field("system").value,roofSystem:"concrete",
      grid:Math.round(+field("grid").value*1000),pattern:dialog.isRecipe()?field("pattern").value:"standard",params:dialog.bar()?{bar:true}:{},
      ...(b.plates?{planOrigin:b.plates[0].polygons[0][0][0]}:{})};
    recipe.planFrame=root.VPRecipes.floorFrameAxes(recipe,plan);
    const name=dialog.programmeName()+" "+(index+1);
    const [{body,roof}]=siteBodies([b],query.kind,count,rise,rows[selected].rules);
    if(b.plates)body.free_points_mm=b.plates[0].polygons[0][0];
    body.label=name;body.automatic=plan;
    body.material_ref=({steel:"steel",concrete:"reinforced_concrete",timber:"engineered_wood",masonry:"brick"})[recipe.system];
    body.preview_color=plan.options.color;
    body.storeys.kind=({hall:"industrial",complex:"residential"})[query.kind]||query.kind;
    const frame=root.VPRecipes.build(recipe);
    // The plan cut uses the same member profiles as the editable 3D assembly.
    // Repeated storeys share the section, including the actual steel flanges.
    const [x,z]=body.free_points_mm[0];
    const sections=new Map();
    for(const {body:part} of frame.parts)if(part.role==="column"){
      const k=Math.round(part.preview_base_mm/recipe.rise),vertices=part.mesh_mm.vertices;
      if(!sections.has(k))sections.set(k,[]);
      sections.get(k).push(vertices.slice(0,vertices.length/2).map(([a,,b])=>[a-x,b-z]));
    }
    for(const {levels,value} of [{levels:[0],value:plan},...(plan.overrides||[])]){
      value.frameSection=sections.get(levels[0])||[];
      for(const w of value.walls){
        if(w.outside)w.bearing=!!w.partyWall||recipe.system==="masonry";
        else if(w.wallKind!=="shaft")w.bearing=false;
      }
    }
    return {kind,body,recipe,frame,...(!b.plates&&["office","house","complex"].includes(query.kind)?{roof}:{})};
  }
  async function solveProgramme(choice,token){
    if(field("build").disabled)return;
    field("build").disabled=true;
    const controller=nativeRequest=new AbortController();
    loading("solving",true);
    const current=()=>token===previewSerial&&!controller.signal.aborted&&!signal.aborted;
    const previous=[...status.childNodes],cache=new Map(),results=[];
    try{
      if((designs?.confirmed()||original?.study?.rules?.facadeDesign)&&!original?.study?.rules?.floorCategory)
        throw Error("Bestätigte Sonderfassade vorhanden. Für diese Geometrie die Musterform beibehalten oder die Fassadenauswahl zuerst aufheben.");
      const inputs=choice.buildings.map(b=>programmeInput(choice,b));
      const view=original&&JSON.stringify([original.id,original.study.rules.floorVariant,inputs]);
      for(const [i,input] of inputs.entries()){
        if(!current())return;
        status.textContent="";
        const key=JSON.stringify(input);
        if(!cache.has(key)){
          const res=await previewReply(input,controller.signal);
          if(!current())return;
          if(!res.variants?.length)throw Error("Keine vollständigen Grundrissvarianten erhalten.");
          cache.set(key,res.variants);
        }
        const variants=cache.get(key).filter(p=>p.programReport?.placedRooms>0);
        if(!variants.length)throw Error("Gebäude "+(i+1)+" · Kein Raum platziert. "+(cache.get(key)[0].furniture?.issues?.[0]||"Raumprogramm oder Fensteraufteilung ändern."));
        const options=[];
        let lastError;
        for(const p of variants){
          try{options.push(assembleProgramme(choice.buildings[i],p,i))}catch(e){lastError=e}
        }
        if(!options.length)throw lastError;
        options.sort((a,b)=>b.body.automatic.programReport.placedRooms-a.body.automatic.programReport.placedRooms);
        results.push(options);
      }
      if(!current())return;
      function select(index){
        if(!current())return;
        preferredPlan=index;activePlans=[...cache.keys()];
        prepared=results.map(items=>items[index]||items[0]);describeFrame();
        dialog.previewPlan(prepared.map(({body})=>body.automatic));
        facade?.update("programme");
        const pending=prepared.some(({body})=>body.automatic.programReport.placementPending||
          body.automatic.programReport.placedRooms<body.automatic.programReport.requestedRooms);
        status.replaceChildren(...previous);
        if(pending)status.prepend("Teilbelegung · Hinweise prüfen · ");
        for(const [j,button] of [...programs.children].entries())button.setAttribute("aria-pressed",String(index===j));
        field("build").disabled=false;
      }
      const options=Math.max(...results.map(items=>items.length));
      for(let j=0;j<options;j++){
        const reports=results.map(items=>(items[j]||items[0]).body.automatic.programReport);
        const total=key=>reports.reduce((sum,r)=>sum+r[key],0);
        const button=document.createElement("button"),title=document.createElement("span"),info=document.createElement("small");
        button.type="button";title.textContent="Grundriss "+(j+1);
        info.textContent=total("placedRooms")+" / "+total("requestedRooms")+" Räume";
        button.title="Erdgeschoss · Gebäude 1. Raumzahl für alle Gebäude und Geschosse.";
        button.append(dialog.floorIcon((results[0][j]||results[0][0]).body.automatic),title,info);
        button.onclick=()=>{if(j!==preferredPlan)otherChanges=true;if(view)recentPick={view,index:j};select(j)};programs.append(button);
      }
      programs.hidden=false;
      select(Math.min(view&&recentPick?.view===view?recentPick.index:preferredPlan,options-1));
    }catch(error){
      if(current()){prepared=null;field("build").disabled=true;status.textContent=error.message}
    }finally{if(current())loading("solving",false)}
  }
  function planVariants(kind,bands){
    const key=JSON.stringify([kind,bands]);
    if(!plans.has(key)){
      const task=send({schema:"vp-plan/1",siteInterior:true,kind,compare:true,bands},signal)
        .then(data=>{
          if(!data.variants?.every(p=>p.layouts))throw Error("Raumprogramm nicht verfügbar.");
          return data.variants;
        });
      plans.set(key,task);
      task.catch(()=>{if(plans.get(key)===task)plans.delete(key)});
      if(plans.size>8)plans.delete(plans.keys().next().value);
    }
    return plans.get(key);
  }
  async function comparePrograms(choice){
    const token=++previewSerial;
    cancelProgramme();describeFrame();
    if(dialog.full())facade?.update(null);
    programs.hidden=true;programs.replaceChildren();tabs.hidden=false;
    if(dialog.full())return solveProgramme(choice,token);
    if(!dialog.isRecipe()||field("stage").value!=="complete")return;
    loading("solving",true);
    // A single valid footprint can still offer several real room layouts.
    // Count repeated storeys from the same strips used for final creation.
    try{
      const options={...dialog.recipe(choice.metrics.floors),fitOut:2,skinStyle:field("skin").value};
      const {path,ring,depth,partyEdges=[]}=choice.buildings[0];
      const {bands,stripIndices}=root.VPRecipes.build({...options,path,ring,depth,partyEdges,interior:true});
      if(!bands?.length)throw Error("Keine passenden Raumstreifen. Grundfläche oder Muster anpassen.");
      const variants=await planVariants(options.kind,bands);
      if(token!==previewSerial||signal.aborted)return;
      for(const row of variants){
        const n=stripIndices.reduce((s,j)=>s+(row.layouts[j]?.doors.length||0),0);
        const button=document.createElement("button"),title=document.createElement("span"),info=document.createElement("small");
        button.type="button";button.setAttribute("aria-pressed",String(row.subtype===field("program").value));
        title.textContent=row.name;
        info.textContent=n+" Räume"+(choice.buildings.length>1?" · Gebäude 1":"");
        button.title=n+" Räume über alle Geschosse · Ziel "+row.target.toLocaleString("de-DE")+" m² je Raum";
        button.append(title,info);
        button.onclick=()=>{
          field("program").value=row.subtype;
          field("program").dispatchEvent(new Event("input",{bubbles:true}));
        };
        programs.append(button);
      }
      const models=[];
      for(const [i,b] of choice.buildings.entries()){
        const recipe={...options,path:b.path,ring:b.ring,depth:b.depth,partyEdges:b.partyEdges||[]};
        const choices=i?await planVariants(options.kind,root.VPRecipes.build({...recipe,interior:true}).bands):variants;
        if(token!==previewSerial||signal.aborted)return;
        const interior=choices.find(p=>p.subtype===field("program").value);
        if(!interior)throw Error("Raumaufteilung für Gebäude "+(i+1)+" nicht verfügbar.");
        models.push(root.VPRecipes.build({...recipe,interior}).plan);
      }
      dialog.previewStrips(models,options.count,options.rise);
      programs.hidden=false;
      if(rows.length===1){
        status.prepend(tabs.firstElementChild.querySelector("span").textContent+" · ");
      }
    }catch(error){
      if(token===previewSerial&&!signal.aborted){
        status.textContent=error.message;field("build").disabled=true;
      }
    }finally{if(token===previewSerial)loading("solving",false)}
  }
  async function applyFrame(ready,serial){
    const rules=original.study.rules,note=field("system-info");
    note.textContent="Tragwerk wird berechnet …";
    await ready;
    if(serial!==previewSerial||signal.aborted)return;
    if(field("build").disabled){
      note.textContent="Nicht übernommen · "+status.textContent;return;
    }
    // A material click must not silently save a moved plot, a changed
    // floor programme or a different variant that happens to rank first.
    if(otherChanges||!siteToken(original)||!!rules.floorCategory!==dialog.full()||
       rules.kind!==query.kind||!dialog.full()&&rules.stage!=="technical"||
       dialog.full()&&preferredPlan!==(rules.floorVariant||0)){
      describeFrame();note.textContent+=" · Mit „Neu generieren“ übernehmen";return;
    }
    await buildSite(true);
  }
  function choose(i){
    selected=i;
    dialog.selectSolver(rows[i].buildings);
    if(!dialog.isRecipe())dialog.footprint(rows[i].label);
    facade?.update(dialog.full()?null:query.kind);
    volumeChoices();
    const m=rows[i].metrics;
    if(field("auto").checked)field("count").value=m.floors;
    field("save").disabled=false;
    for(const [j,b] of [...tabs.children].entries())b.setAttribute("aria-pressed",String(i===j));
    field("build").disabled=!variant();
    const units=dialog.isRecipe()||dialog.full()?variant().length+" Gebäude · "+m.floors+" Gesch.":
      m.units+(m.units===1?" Wohnung":" Wohnungen"),spaces=m.required-m.missing;
    status.textContent=units+" · "+spaces+(spaces===1?" Stellplatz":" Stellplätze");
    if(m.missing){
      const warning=document.createElement("strong");
      warning.className="vp-shortage";warning.textContent=" · "+m.missing+" fehlen";status.append(warning);
    }
    if(m.underground)status.append(" · "+m.underground+" TG");
    if(field("setbacks").checked&&m.clearance){
      const offset=document.createElement("span");
      offset.className="vp-site-distance";
      offset.textContent="Abstand "+m.clearance.toFixed(2).replace(".",",")+" m";
      status.append(offset);
    }
    status.title=m.garage+" Garagen · "+m.parking+" im Freien · "+m.underground+" in der Tiefgarage";
    field("summary").hidden=false;
    details(rows[i],el(".vp-metrics"));
    for(const text of issues(rows[i])){
      const hint=document.createElement("span");
      hint.className="vp-shortage";hint.textContent=text;hint.style.gridColumn="1 / -1";
      el(".vp-metrics").append(hint);
    }
    const firstWarning=rows[i].warnings?.find(w=>w.code!=="parking");
    if(firstWarning){
      const warning=document.createElement("strong");
      warning.className="vp-shortage";warning.title=firstWarning.message;
      warning.textContent=firstWarning.message.length>44?" · Hinweis":" · "+firstWarning.message;
      if(firstWarning.message.length>44)status.title+=" · "+firstWarning.message;
      status.append(warning);
    }
    const summary=document.createElement("span");
    summary.className="vp-site-summary";
    summary.append(...status.childNodes);status.append(summary);
    try{dialog.render(variant()?.[0],m.floors)}catch(error){
      status.textContent=error.message;field("build").disabled=true;
    }
    if(mode==="road"&&variant()){
      try{
        const lots=variant().filter(b=>b.lot?.length).map(b=>({ring:b.lot}));
        checkSiteSpace(opt.rows(),{...boundary(),study:rows[i]},lots,sketch);
      }catch(error){status.textContent=error.message;field("build").disabled=true}
    }
    const ready=comparePrograms(rows[i]);
    paint();
    if(applySystem){
      applySystem=false;
      void applyFrame(ready,previewSerial);
    }
  }
  function clear(){
    cancelProgramme();
    loading("placing",false);
    activePlans=[];dialog.framePreview(null);
    ++previewSerial;programs.hidden=true;tabs.hidden=false;
    facade?.update(null);
    job++;clearTimeout(timer);request?.abort();tabs.replaceChildren();rows=[];field("build").disabled=true;
    field("summary").hidden=true;
    status.title="";
  }
  function update(){
    clear();paint();
    const houses=field("use").value==="house";
    describe(field("outline"),original?"trash":"file",original?"Quartier löschen":"Nur Umriss");
    describe(field("build"),original?"reset":"plus",original?"Neu generieren":"Erstellen");
    for(const btn of area.querySelectorAll("[data-route]"))btn.disabled=!!sketch&&btn.dataset.route!==mode;
    if(field("auto").checked)field("count").value="";
    dialog.refresh({mode,points:pts,original,canCheck:!!opt.checkSite});
    const id=job,min=mode==="area"?3:2;
    field("undo").disabled=!pts.length;
    field("end").disabled=pts.length<min;
    field("outline").disabled=!original&&pts.length<min;
    if(pts.length<min)finished=false;
    describe(field("end"),finished?"draw":"check",finished?"Weiterzeichnen":"Abschließen",finished?"Weiterzeichnen":"Umriss abschließen (Esc)");
    if(pts.length<min){
      status.textContent="";
      field("end").title=mode==="area"?"Mindestens drei Eckpunkte setzen.":"Straßenachse mit mindestens zwei Punkten zeichnen.";
      return;
    }
    const invalid=dialog.validate();
    if(invalid){status.textContent=invalid;return}
    if(mode==="area"){
      try{checkSiteSpace(opt.rows(),boundary(),[],sketch)}
      catch(error){status.textContent=error.message;return}
    }
    status.textContent="";
    loading("placing",true);
    timer=setTimeout(async()=>{
      // Match restored inputs only after the rule catalogue has initialized the form.
      await dialog.ready();
      if(id!==job||signal.aborted)return;
      request=new AbortController();
      try{
        const q={schema:"vp-site/1",placementChoices:true,mode,count:+field("count").value,rise:Math.round(+field("rise").value*1000),
          location:projectLocation(),metresPerDegree:context?.metresPerDegree,rules:dialog.rules(),kind:field("use").value,divide:field("divide").checked,side:field("side").value,
          // Older office studies used a flat-roof envelope for their site
          // search. A material-only change must not move their foundations.
          ...(dialog.full()&&dialog.bar()&&
            (!original?.study.rules.floorCategory||original.study.rules.gableRoof||otherChanges)?{gableRoof:true}:{}),
          bindForm:true,...(dialog.isRecipe()&&!dialog.bar()?{pattern:field("pattern").value}:{}),
          ...(field("use").value==="complex"?{floorChoices:true}:{}),
          siteObjective:field("objective").value,...(field("form").value==="closed"?{boundaryEdges:[...edges].sort((a,b)=>a-b)}:{}),
          ...(mode==="area"?constraints.read(pts[0]):{}),
          buildingCount:field("target").value?+field("target").value:null,
          garageMode:houses?"off":field("garage").value,parkingLayout:houses?"row":field("layout").value,
          autoFloors:field("auto").checked,form:field("structure").hidden?"auto":field("form").value,aisle:+field("aisle").value,points:pts.map(p=>p.map((x,k)=>x-pts[0][k]))};
        query=q;const data=await previewReply(q,request.signal);
        if(id!==job)return;
        if(!data.ok||!data.variants?.length)throw Error(data.message||"Berechnung fehlgeschlagen.");
        rows=data.variants;
        if(!dialog.isRecipe()){
          // Keep the site solver's labels as wire identifiers. The cards
          // describe the actual dimensions and plans returned for this lot.
          const names=[...field("home-shape").options].slice(1);
          for(const b of area.querySelectorAll('[data-choice-for="home-shape"]')){
            const label=names.find(o=>o.value===b.dataset.value).textContent;
            const match=rows.find(v=>v.label===label);
            b.disabled=!match;
            let note=b.querySelector("small");
            if(!note){note=document.createElement("small");b.append(note)}
            const first=match?.buildings[0];
            note.textContent=first?(dist(...first.path)/1000).toLocaleString("de-DE",{maximumFractionDigits:1})+
              " × "+(first.depth/1000).toLocaleString("de-DE")+" m":"Passt nicht";
          }
          const preferred=field("home-shape").selectedOptions[0].textContent;
          if(q.kind==="complex"){
            const label=rows.some(v=>v.label===preferred)?preferred:rows[0].label;
            const local=rows.filter(v=>v.label===label);
            if(local.length>1)rows=[...local,...rows.filter(v=>v.label!==label&&!v.unitsPerLevel)];
          }
        }
        rows.forEach((v,i)=>{
          v.zones=projectZones(v);
          for(const row of v.buildings)for(const key of ["ring","path","lot","setback"])if(row[key])row[key]=row[key].map(p=>p.map((x,k)=>x+pts[0][k]));
          for(const row of v.buildings){
            try{projectForm(row,v.metrics.floors)}catch(error){row.formError=error.message}
          }
          const b=dialog.variantButton(v,pts,mode==="road");
          b.onclick=()=>{if(i!==selected)otherChanges=true;preference=v.unitsPerLevel||v.label;choose(i)};tabs.append(b);
        });
        let pick=rows.findIndex(v=>(v.unitsPerLevel||v.label)===preference);
        if(pick===-1&&dialog.full()&&q.kind==="complex"&&q.siteObjective==="balance"){
          // Prefer the less crowded housing programme when there is a choice.
          const sizes=rows.map(v=>v.unitsPerLevel).filter(Number.isInteger);
          if(sizes.length>1)pick=rows.findIndex(v=>v.unitsPerLevel===Math.min(...sizes));
        }
        if(pick===-1&&!dialog.isRecipe())pick=rows.findIndex(v=>v.label===field("home-shape").selectedOptions[0].textContent);
        if(pick===-1){
          // Start with the highest number of served homes. An explicit
          // choice survives redraws and changes to the storey count.
          const rank=m=>q.siteObjective==="footprint"?m.base:q.siteObjective==="floorArea"||dialog.isRecipe()?m.floorArea:m.units+(m.base||0)/100;
          pick=rows.reduce((i,v,j)=>{
            const a=v.metrics,b=rows[i].metrics;
            if(dialog.isRecipe()){
              if(Math.abs(rank(a)-rank(b))>rank(b)*.002)return rank(a)>rank(b)?j:i;
              if(v.label==="Baufeld"||rows[i].label==="Baufeld")return v.label==="Baufeld"?j:i;
            }
            return (a.missing!==b.missing?a.missing<b.missing:rank(a)>rank(b))?j:i;
          },0);
        }
        choose(pick);
      }catch(e){if(id===job)status.textContent=e.message}
      finally{if(id===job)loading("placing",false)}
    },original?0:220);
  }
  function start(next){
    designs?.reset();
    attachments.clear();
    if(field("site-volumes")){field("site-volumes").hidden=true;field("preserve-form").checked=true}
    context=opt.siteContext?.();
    clearEdges();
    if(next==="road"&&["closed","freeClosed"].includes(field("form").value))field("form").value="auto";
    field("parcel").hidden=next!=="area"||!context?.rings?.length;
    otherChanges=false;applySystem=false;mode=next;original=null;pts=[];selected=0;finished=false;drag=null;sketch=null;preference=null;preferredPlan=0;
    constraints.reset(mode==="area"?contours():[],null);
    for(const b of area.querySelectorAll("[data-route]"))b.setAttribute("aria-pressed",String(b.dataset.route===mode));
    for(const r of area.querySelectorAll("[data-road]"))r.hidden=mode!=="road";
    update();
  }
  field("undo").onclick=()=>{pts.pop();clearEdges();update()};
  field("reset").onclick=()=>{pts=[];clearEdges();finished=false;drag=null;update()};
  for(const b of area.querySelectorAll("[data-route]"))b.onclick=()=>{if(!sketch&&mode!==b.dataset.route)start(b.dataset.route)};
  function change(target){
    const material=target===field("system");
    applySystem=!!(material&&original&&original.study.rules.system!==target.value);
    if(!material&&target!==field("whole"))otherChanges=true;
    // On reopen the user may reach the material cards before the first
    // placement arrives. The first valid choice consumes this request.
    if(material&&!variant()&&area.hasAttribute("data-placing")){
      dialog.refresh({mode,points:pts,original,canCheck:!!opt.checkSite});
      return;
    }
    if(target?.closest("[data-site-volumes]")){
      if(target===field("preserve-form")&&variant())volumeChoices();
      return;
    }
    if(target===field("setbacks")){if(variant())choose(selected);return}
    if(target===field("whole"))return;
    if(target===field("floor-source")||target===field("stage")&&dialog.full()){
      update();return;
    }
    // A new form changes the occupied area, the permissible scale and the
    // floor request. The material by itself must keep the chosen placement.
    const local=target?.closest("[data-recipe],[data-system],[data-skin],[data-floor-mode]");
    if(variant()&&local){
      dialog.refresh({mode,points:pts,original,canCheck:!!opt.checkSite});
      const problem=dialog.validate();
      if(problem){field("build").disabled=true;status.textContent=problem}
      else choose(selected);
      return;
    }
    if(["use","form","divide","objective","home-shape","pattern","target","count","auto"].some(key=>target===field(key)))preference=null;
    update();
  }
  // Persist the outline as its own undoable edit. Buildings, the cadastral
  // reference and the last study stay independent until regeneration.
  async function saveBoundary(before,split){
    otherChanges=true;
    if(!simple(pts,mode==="area")){
      pts=before;update();status.textContent="Ungültige Kontur. Letzte Grenze wiederhergestellt.";return;
    }
    if(!original||!sketch||!siteToken(original)){
      if(split!=null)dialog.splitEdge(split);
      update();return;
    }
    const source=opt.rows(),prior=source.find(row=>row.id===sketch);
    if(!prior?.study||opt.locked()||JSON.stringify(prior.ring)!==JSON.stringify(original.ring)){
      pts=before;update();status.textContent="Bearbeitungsstand geändert. Grundstück erneut öffnen.";return;
    }
    const next=withRing(prior,pts);
    const rules={...prior.study.rules};
    const checkEdges=(edges,lines)=>{
      if(edges.length>8||lines.length>16)throw Error("Durch das Teilen entstehen mehr als 8 Anbaukanten oder 16 Baulinien.");
    };
    saving=true;area.inert=true;
    const version=job;
    try{
      if(!valid(next))throw Error("Ungültige Grundstücksgrenze.");
      if(split!=null){
        const expand=edge=>dialog.splitIndices(edge,split);
        checkEdges([...edges].flatMap(expand),[...constraints.lines].flatMap(expand));
        if(rules.boundaryEdges){
          const attached=String(rules.boundaryEdges).split(",").map(Number).flatMap(expand);
          checkEdges(attached,[]);
          rules.boundaryEdges=attached.join(",");
        }
      }
      if(rules.siteConstraints){
        // Saved restrictions are relative to the old first vertex. Moving that
        // vertex must never translate the actual buildable/excluded areas.
        const c=JSON.parse(rules.siteConstraints);
        const shift=ring=>ring.map(p=>p.map((x,k)=>x+prior.ring[0][k]-pts[0][k]));
        if(c.buildable)c.buildable=shift(c.buildable);
        if(c.exclusions)c.exclusions=c.exclusions.map(shift);
        if(split!=null&&c.buildingLines){
          c.buildingLines=c.buildingLines.flatMap(line=>dialog.splitIndices(line.edge,split).map(edge=>({...line,edge})));
          checkEdges([],c.buildingLines);
        }
        rules.siteConstraints=JSON.stringify(c);
      }
      next.study={...prior.study,rules,zones:resizedZones(prior,next),metrics:{...prior.study.metrics,stale:true,boundaryChanged:true}};
      await opt.save({linework:changeLine(source,next)});
      if(version===job){
        if(split!=null)dialog.splitEdge(split);
        original=next;facadeSource=JSON.stringify(next);update();
      }
    }catch(error){
      if(version===job){pts=prior.ring.slice();update();status.textContent=error.message}
    }finally{saving=false;area.inert=false}
  }
  function planRequest(body,partyEdges,level,house){
    const base=body.free_points_mm[0],local=pts=>pts.map(p=>p.map((x,i)=>x-base[i])),spec=body.storeys;
    return {schema:"vp-plan/1",siteTemplate:true,ring:local(body.free_points_mm),path:local(body.path_mm),
        ...(rows[selected]?.unitsPerLevel?{unitsPerLevel:rows[selected].unitsPerLevel}:{}),
        ...(partyEdges?.length?{partyEdges}:{}),
        options:{depth:body.path_width_mm,count:spec.count,rise:spec.rise,kind:house?"house":"housing",
          style:({band:"band",full:"full"})[field("skin").value]||"grid",
          color:body.preview_color,height:1400,buildup:finishFloor(opt.floors().find(s=>s.id===level)),...(house?{min:40,target:115,max:180,lifts:0}:{})}};
  }
  async function addPlans(buildings,level,version){
    const templates=new Map();
    for(const [i,{body}] of buildings.entries()){
      const key=JSON.stringify(planRequest(body,variant()[i].partyEdges,level,field("use").value==="house"));
      if(!templates.has(key)){
        request=new AbortController();
        const response=await fetch(opt.planUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:key,signal:request.signal});
        const data=await response.json();
        if(version!==job||level!==getLevel())throw Error("Auswahl wurde geändert.");
        if(!data.ok||!data.variants?.length)throw Error(data.message||"Grundriss konnte nicht erstellt werden.");
        templates.set(key,data.variants[0]);
      }
      body.automatic=structuredClone(templates.get(key));
    }
  }
  async function generate(choice,stamp,version){
    const options=dialog.recipe(choice.metrics.floors),buildings=[];
    const complete=field("stage").value==="complete";
    let parts=0;
    for(const [i,{ring,path,depth,partyEdges=[]}] of choice.buildings.entries()){
      if(version!==job)throw Error("Auswahl wurde geändert.");
      const recipe={...options,ring,path,depth,partyEdges,fitOut:2};
      if(complete||["band","full"].includes(field("skin").value))recipe.skinStyle=field("skin").value;
      const scene=designs?.forBuilding({query,recipe,variant:choice},"B"+(i+1));
      if(scene){
        if(!root.VPFacadeProject.matches(scene,recipe))
          throw Error("Gebäude B"+(i+1)+" geändert. Im Fassadenvergleich die neue Form prüfen und die Systeme übernehmen.");
        recipe.stage="technical";
        recipe.params={...recipe.params};
        delete recipe.skinStyle;
        if(scene.type!=="stadium")delete recipe.params.facade;
      }
      if(complete){
        const subtype=field("program").value;
        if(!subtype)throw Error("Raumprogramme noch nicht verfügbar. Gebietsprofile neu laden.");
        const {bands}=root.VPRecipes.build({...recipe,interior:true});
        if(!bands?.length)throw Error("Keine geeigneten Raumstreifen. Grundfläche, Höhe oder Muster anpassen.");
        const variants=await planVariants(recipe.kind,bands);
        if(job!==version)throw Error("Auswahl wurde geändert.");
        recipe.interior=variants.find(p=>p.subtype===subtype);
        if(!recipe.interior)throw Error("Raumprogramm konnte nicht erzeugt werden.");
      }
      const result=recipe.stage==="form"?root.VPRecipes.forms(recipe):root.VPRecipes.build(recipe);
      parts+=result.parts.length;
      if(parts>5000)throw Error("Mehr als 5.000 Bauteile. Gebäudezahl oder Geschosse reduzieren.");
      buildings.push({kind:options.kind,parts:root.VPFeatures.bind(result.parts,recipe,"site_"+stamp+"_"+i)});
      if(i+1<choice.buildings.length){
        status.textContent=(i+1)+" / "+choice.buildings.length+" Gebäude";
        await new Promise(resolve=>setTimeout(resolve,0));
      }
    }
    return buildings;
  }
  // Measure the final wall layout, including its real floor overrides and openings.
  // Never reuse a previous scene on a changed footprint or a different building.
  async function wallFinishes(buildings,rules,version,progress=true){
    const previous=original?root.VPFacadeProject.entries([original]):[];
    const choice=dialog.finish();
    if(choice==="existing")return null;
    if(previous.some(item=>item.error||!item.hostId))
      throw Error("Vorhandene Sonderfassade zuerst im Fassadenvergleich prüfen.");
    const proposal={query,originXZ:pts[0].map(Math.round),programme:buildings.map(b=>b.body)};
    const data=root.VPFacade.fromProposal(proposal,version,"finish-"+version);
    const records=[];
    for(const [i,{body}] of buildings.entries()){
      const id="B"+(i+1),prior=previous.find(item=>item.building===id)?.value;
      const active=choice??prior?.active;
      if(!active)continue;
      if(progress)status.textContent="Fassade · Gebäude "+(i+1)+" von "+buildings.length;
      const {query:input,source}=root.VPFacadeHousing.request(body,id,proposal,data);
      if(prior)Object.assign(input.residential,{insulation:prior.insulation,projectionMm:prior.projectionMm,availableMm:prior.availableMm});
      const result=await send(input,request.signal);
      if(version!==job||signal.aborted)throw Error("Auswahl wurde geändert.");
      if(result.operation!=="residential"||result.buildingId!==id||result.runId!==input.runId||
         result.baseRevision!==input.baseRevision||!result.variants?.some(v=>v.id===active))
        throw Error("Fassadensystem nicht verfügbar. Auswahl prüfen.");
      const record=root.VPFacadeHousing.record(result,source,active,result.faces[0]?.id);
      records.push([JSON.stringify([rules.kind,rules.pattern,rules.label,id]),record]);
    }
    return records.length?JSON.stringify({schema:"vp-facade-edit/1",records}):null;
  }
  field("build").onclick=()=>buildSite(false);
  async function buildSite(live){
    if(saving||!variant()||opt.locked()||field("build").disabled)return;
    const level=getLevel(),rise=query.rise,count=rows[selected].metrics.floors;
    const custom=dialog.isRecipe(),choice=rows[selected];
    if(count*(rise+(custom?0:200))>120000){status.textContent="Gebäudehöhe auf 120 m begrenzen.";return}
    const stamp=siteToken(original)||"q"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
    const parcels=variant().flatMap((b,i)=>!b.lot.length?[]:[{type:"parcel",storey:level,id:"lot-"+stamp+"-"+i,
      a:[...b.lot[0],0],b:[...b.lot[1],0],ring:b.lot}]);
    const replacing=original?1+siteLots(original,opt.rows()).length:sketch?1:0;
    if(1+parcels.length+opt.rows().length-replacing>3000){status.textContent="Zu viele Zeichnungselemente.";return}
    saving=true;area.inert=true;
    const version=job;
    try{
      status.textContent=custom?({form:"Formen",technical:"Bauteile",complete:"Tragwerk, Grundrisse und Fassade"})[field("stage").value]+" werden erzeugt …":"Grundrisse werden erstellt …";
      const full=dialog.full();
      if(live){
        field("system-info").textContent="Tragwerk wird übernommen …";
        if(full&&opt.facadeBodies){
          const bodies=new Map(opt.facadeBodies().map(h=>[h.id,h.body]));
          if(choice.buildings.length!==[...bodies].filter(([id,body])=>id?.startsWith("design_"+stamp+"_")&&body?.automatic).length||
             choice.buildings.some((b,i)=>{
               const host=bodies.get("design_"+stamp+"_"+2*i),plan=host?.automatic;
               return !plan||host.storeys?.count!==count||!prepared[i].body.free_points_mm.every((p,j)=>host.free_points_mm?.[j]&&dist(p,host.free_points_mm[j])<=1)||
                 plan.overrides?.some(o=>o.generated!=="program")||plan.wallHatches||plan.annotations||plan.openStates;
             }))throw Error("Geänderter Grundriss. Bitte vor dem Neugenerieren prüfen.");
        }
      }
      if(full&&(!prepared||prepared.length!==choice.buildings.length))throw Error("Grundriss neu berechnen.");
      const buildings=full?prepared.map(({kind,body,recipe,frame,roof},i)=>({
        kind,body:structuredClone(body),...(roof?{roof:structuredClone(roof)}:{}),parts:root.VPFeatures.bind(frame.parts,recipe,"site_"+stamp+"_"+i)
      })):custom?await generate(choice,stamp,version):siteBodies(variant(),field("use").value,count,rise,choice.rules);
      if(full&&buildings.reduce((n,b)=>n+b.parts.length+1,0)>5000)throw Error("Mehr als 5.000 Bauteile. Gebäudezahl oder Geschosse reduzieren.");
      if(!custom&&!full)await addPlans(buildings,level,version);
      if(version!==job)return;
      const outline={...boundary(),id:"outline-"+stamp};
      if(choice.rules){
        if(!full&&query.kind==="complex"&&choice.metrics.units!==buildings.reduce((n,{body})=>n+body.automatic.units.length*count,0)){
          const unitCounts=buildings.map(({body})=>body.automatic.units.length*count);
          const data=await send({...query,floorChoices:false,count,buildingCount:buildings.length,unitCounts,variant:choice.label},request.signal);
          if(version!==job)return;
          const revised=data.variants[0];
          if(revised.buildings.length!==buildings.length||revised.metrics.floors!==count||
             revised.buildings.some((v,i)=>v.path.some((p,j)=>dist(p.map((x,k)=>x+pts[0][k]),buildings[i].body.path_mm[j])>1)))
            throw Error("Fläche erneut berechnen.");
          choice.zones=projectZones(revised);choice.metrics=revised.metrics;
          choice.warnings=[...(choice.warnings||[]).filter(w=>w.code!=="parking"),
            ...(revised.warnings||[]).filter(w=>w.code==="parking")];
        }
        outline.study={rules:{...choice.rules,...dialog.remember(count),kind:query.kind,divide:query.divide,side:query.side,aisle:query.aisle,
          ...(choice.unitsPerLevel?{unitsPerLevel:choice.unitsPerLevel}:{}),
          boundaryEdges:(query.boundaryEdges||[]).join(","),siteObjective:query.siteObjective,
          label:choice.label,setbacks:field("setbacks").checked},metrics:choice.metrics,zones:choice.zones};
        if(full){
          outline.study.rules.floorVariant=preferredPlan;
          outline.study.rules.automatic=query.autoFloors;
          outline.study.rules.count=count;
        }
        let facadeDesign=designs?.confirmed()??original?.study?.rules?.facadeDesign;
        if(original?.study?.rules?.floorCategory&&dialog.finish()==="existing")facadeDesign=null;
        if(!full&&custom&&original?.study?.rules?.floorCategory&&facadeDesign)
          throw Error("Vor dem Wechsel zur Musterform unter Fassaden „Ohne Belag“ wählen.");
        if((full||!custom)&&(dialog.finish()!==null||full&&facadeDesign)){
          facadeDesign=await wallFinishes(buildings,outline.study.rules,version);
          if(version!==job)return;
        }
        if(facadeDesign!=null){
          outline.study.rules.facadeDesign=facadeDesign;
          const hosts=buildings.map(({body,parts},index)=>{
            if(body)return {id:"design_"+stamp+"_"+2*index,body};
            const feature=parts[0].feature;
            return {id:root.VPFeatures.ref(feature),feature};
          });
          outline.study.rules.facadeDesign=root.VPFacadeProject.bind(outline,hosts);
        }
        if(custom&&buildings.every(b=>b.parts[0].feature.recipe.stage==="technical"&&!b.parts[0].feature.recipe.params?.facade)){
          outline.study.rules.stage="technical";
          delete outline.study.rules.param_facade;
        }
      }
      const spec={storey:level,buildings,parcels,outline,sketch};
      if(custom&&opt.siteBodies&&original&&!field("site-volumes").hidden){
        const reset=!field("preserve-form").checked;
        spec.modelOptions={reset,attach:reset?[]:[...attachments].map(([id,index])=>({id,index:Number(index)}))};
      }
      checkSiteSpace(opt.rows(),outline,parcels,sketch);
      const editorLimit=custom||full?6*1024*1024-8192:1020000;
      if(opt.editor&&new TextEncoder().encode(JSON.stringify(spec)).length>editorLimit)throw Error("Bitte das Quartier in zwei Abschnitten erstellen.");
      const replaced=!!original;
      if(live){
        if(!opt.editor)spec.modelOptions={...spec.modelOptions,systemOnly:true};
        if(signal.aborted||version!==job||opt.locked()||JSON.stringify(opt.rows().find(x=>x.id===original.id))!==facadeSource)
          throw Error("Projektstand geändert. Bebauungsplanung erneut öffnen.");
      }
      if(await opt.createSite(spec)===false)throw Error("Gebäude konnte nicht übernommen werden.");
      recentPick=null;retainView();
      if(live){
        original=opt.rows().find(x=>x.id===outline.id)||outline;
        facadeSource=JSON.stringify(original);
        designs?.reset(original.study.rules.facadeDesign);
        refreshFinishes?.();describeFrame();status.textContent="";
        return;
      }
      close();report(choice,replaced);
    }
    catch(e){
      if(version===job){
        status.textContent=e.message;
        if(live)field("system-info").textContent="Nicht übernommen · "+e.message;
      }
    }
    finally{saving=false;area.inert=false}
  }
  signal.addEventListener("abort",clear,{once:true});
  return {
    get studyId(){return original?.id},
    reflectFinish(row){
      if(!original||row.id!==original.id)return;
      original=row;facadeSource=JSON.stringify(row);
      designs?.reset(row.study.rules.facadeDesign);
      const ids=new Set(root.VPFacadeProject.entries([row]).map(item=>item.value?.active));
      dialog.selectFinish(ids.size===1?[...ids][0]:"mixed");
    },
    get inspectingFacade(){return !!facade?.active()},
    start(){notice.hidden=true;area.hidden=false;dialog.restore();dialog.loadRules();start(mode)},stop(){clear();pts=[];drag=null;area.hidden=true},get active(){return !area.hidden},
    resume(row,target){
      start(row.type==="district"?"area":"road");surface=target;sketch=row.id;
      if(row.study){
        original=row;facadeSource=JSON.stringify(row);
        const r=row.study.rules;
        designs?.reset(r.facadeDesign);
        const lots=siteLots(row,opt.rows()).length;
        const kind=r.kind||(row.study.metrics.underground||row.study.metrics.units>lots&&r.count>1?"complex":"house");
        dialog.restore({...r,kind,divide:r.divide??!!lots,automatic:!!r.automatic});
        if(r.facadeDesign){
          const ids=new Set(root.VPFacadeProject.entries([row]).map(item=>item.value?.active));
          dialog.selectFinish(ids.size===1?[...ids][0]:"mixed");
        }
        if(r.floorCategory){
          preferredPlan=r.floorVariant||0;
          const host=opt.facadeBodies?.().find(h=>h.id==="design_"+siteToken(row)+"_0");
          if(r.floorCustom!==false)dialog.restoreProgramme(host?.body?.automatic);
        }
        preference=r.unitsPerLevel||r.label;
      }
      if(mode==="area")constraints.reset(contours(),original);
      pts=row.ring.slice();finished=true;update();
    },
    get plane(){return original?.storey||getLevel()},
    paint,finish,details,back(){if(!saving)field("undo").click()},
    clearPoints(){if(!saving)field(original?"outline":"reset").click()},
    release(e){
      if(!drag||e?.pointerId!=null&&drag.id!==e.pointerId)return;
      const current=drag;drag=null;
      if(!current.dirty)return;
      if(!e||e.type==="pointercancel"){
        pts=current.before;update();return;
      }
      void saveBoundary(current.before,current.before.length!==pts.length?current.index-1:null);
    },
    draw(p,target,commit,e){
      if(saving)return;
      surface=target;
      const xy=[e.clientX,e.clientY];
      let pt=p.slice(0,2);
      if(drag&&drag.id!==e.pointerId)return;
      if(!commit&&drag&&!(e.buttons&1)){this.release(e);return}
      if(e.shiftKey&&opt.constrain&&pts.length&&!finished&&!drag)pt=opt.constrain(pts.at(-1),pt,target);
      if(commit){
        const nodes=pts.map(v=>project([...v,0],target));
        const index=nodes.findIndex(v=>dist(v,xy)<=9);
        if(index>=0){
          if(!finished&&index===0&&mode==="area"&&pts.length>=3)finish();
          drag={id:e.pointerId,index,point:pt,nodes:pts,before:pts};
          target.setPointerCapture?.(e.pointerId);
          return;
        }
        const edge=!e.shiftKey&&boundaryHit(xy,target);
        if(edge){useEdge(edge);return}
        const end=mode==="area"?nodes.length:nodes.length-1;
        if(finished||e.shiftKey){
          for(let i=0;i<end;i++){
            if(segmentHit(xy,nodes[i],nodes[(i+1)%nodes.length])>7)continue;
            if(e.shiftKey&&pts.length<128){
              const before=pts;
              pts=pts.slice();pts.splice(i+1,0,pt);drag={id:e.pointerId,index:i+1,point:pt,nodes:pts,before,dirty:true};clear();paint();
            }else drag={id:e.pointerId,edge:i,point:pt,nodes:pts,before:pts};
            target.setPointerCapture?.(e.pointerId);
            return;
          }
        }
        if(finished)return;
        if(pts.length>=128||pts.length&&dist(p,pts.at(-1))<100)return;
        clearEdges();pts.push(pt);update();
      }else if(drag){
        if(!drag.dirty&&dist(pt,drag.point)<1)return;
        if(!drag.dirty)clear();
        drag.dirty=true;
        pts=drag.nodes.map((v,i)=>i===drag.index||i===drag.edge||i===(drag.edge+1)%pts.length?
          v.map((x,k)=>x+pt[k]-drag.point[k]):v);
        paint();
      }else{
        paint(pt);
        const edge=!e.shiftKey&&boundaryHit(xy,target);
        if(edge)overlay.insertAdjacentHTML("beforeend",'<polyline points="'+edge.slice(0,2).map(p=>project([...p,0],target)).join(" ")+'" fill="none" stroke="#f38225" stroke-width="4"/>');
      }
    }};
}

function mount(opt){
  const panel=document.createElement("section"),button=document.createElement("button");
  const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="'+glyphs[k]+'"/></svg>';
  button.innerHTML=icon("line");button.type="button";button.title=button.ariaLabel="Zeichnen und Hilfslinien";
  button.className="vp-pencil";panel.className="vp-pencil-panel";panel.hidden=true;
  panel.dataset.editorUiInteractive=button.dataset.editorUiInteractive="true";
  if(opt.editor){panel.classList.add("editor-pencil");button.classList.add("editor-pencil")}
  panel.innerHTML='<header>Zeichnen<button type="button" aria-label="Schließen">×</button></header>'+
   (opt.editor?'<select aria-label="Zeichengeschoss"></select><label>Fußbodenaufbau · cm<input data-finish type="number" step=".1" min="0" max="100"></label>':'')+
   '<div class="vp-tools">'+Object.entries(names).map(([k,name])=>'<button type="button" data-kind="'+k+'">'+icon(k)+name+'</button>').join("")+'</div>'+
   '<div data-z hidden><label>Anfang · m<input value="0" inputmode="decimal"></label><label>Ende · m<input value="1" inputmode="decimal"></label></div>'+
   '<output></output><footer><select aria-label="Zeichnungselement"></select><button type="button" title="Element löschen">Löschen</button></footer>';
  opt.host.append(button);opt.root.append(panel);
  const overlay=document.createElementNS("http://www.w3.org/2000/svg","svg");
  overlay.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998";
  const get=sel=>panel.querySelector(sel),floor=opt.editor?get("select"):null,finishInput=get("[data-finish]"),list=get("footer select"),out=get("output"),del=get("footer button");
  const fold=document.createElement("button"),dismiss=get("header button");
  fold.type="button";fold.hidden=true;fold.className="vp-site-fold";
  fold.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10 L8 5 13 10" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
  dismiss.before(fold);
  function minimize(compact){
    panel.classList.toggle("vp-site-compact",compact);
    fold.title=compact?"Bebauungsplanung aufklappen":"Zum Zeichnen einklappen";
    fold.setAttribute("aria-label",fold.title);
    fold.setAttribute("aria-expanded",String(!compact));
  }
  fold.onclick=()=>minimize(!panel.classList.contains("vp-site-compact"));
  const controller=new AbortController(),signal=controller.signal;
  let kind="line",start,active,busy=false,level="",fingerprint="",lastCanvas;
  const ground=()=>siteFloor(opt.floors())?.id||level;
  const site=neighbourhood({opt,panel,overlay,refreshFinishes:()=>switcher?.sync(true),getLevel:ground,project:(p,s)=>opt.project(p,site.plane,s),signal,close});
  const siteButton=button.cloneNode(false);
  siteButton.title=siteButton.ariaLabel="Bebauungsplanung";
  siteButton.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M2 10l5-4 5 4v10H2zM13 20h9V3H11v3M5 20v-6h4v6M15 7h4m-4 4h4m-4 4h4"/></svg>';
  siteButton.classList.replace("vp-pencil","vp-district");
  opt.host.append(siteButton);
  siteButton.onclick=()=>{if(site.active)return close();if(!panel.hidden)close();toggle(true)};
  function controls(on){
    panel.classList.toggle("is-site",on);
    fold.hidden=!on;minimize(false);
    get("header").firstChild.textContent=on?"Bebauungsplanung":"Zeichnen";
    overlay.style.zIndex=on?"14":"9998";
    if(on)site.start();else site.stop();
    siteButton.setAttribute("aria-expanded",String(on));
  }
  function reset(){
    opt.coordinate?.(null);start=null;overlay.remove();if(lastCanvas)lastCanvas.style.removeProperty("cursor");
    out.textContent=kind==="circle"||kind==="ellipse"?"Mittelpunkt und Radius festlegen":"Start- und Endpunkt anklicken";
  }
  const switcher=root.VPFacadeProject?.controls({...opt,
    facadeHost:panel.querySelector('[data-pane="facades"]'),
    rows:opt.rows,activeStudy:()=>site.studyId,onSwitched:row=>site.reflectFinish(row)
  },signal);
  const current=()=>opt.rows().filter(r=>onLevel(r,site.active?site.plane:level,!site.active&&opt.singleStorey?.()));
  function sync(force=false){
    switcher?.sync();
    if(panel.hidden)return;
    const floors=opt.floors(),f=floors.find(v=>v.id===(floor?floor.value:opt.level()))||floors.find(v=>v.elevationMm===0)||floors[0];
    if(!f)return;
    const next=JSON.stringify([f.id,floors.map(v=>[v.id,v.name,finish(v)]),opt.rows().map(r=>r.id)]);
    if(!force&&fingerprint===next)return;
    const changedLevel=level!==f.id;fingerprint=next;level=f.id;reset();
    if(changedLevel&&site.active)site.paint();
    if(floor){
      floor.replaceChildren(...floors.map(v=>new Option(v.name||v.id,v.id)));floor.value=level;
      finishInput.value=String(finish(f)/10);
      opt.setLevel?.(f);
    }
    list.replaceChildren(...current().map((r,i)=>new Option((i+1)+" · "+rowName(r),r.id)));
    list.selectedIndex=list.options.length-1;del.disabled=!list.options.length;
    get("footer").hidden=del.disabled;
  }
  async function save(change){
    if(busy||opt.locked())return;
    busy=true;reset();
    try{await opt.save(change);sync(true)}catch(e){sync(true);out.textContent=e.message}finally{busy=false}
  }
  function choose(type){
    kind=type;reset();get("[data-z]").hidden=kind!=="line3d";
    for(const b of panel.querySelectorAll("[data-kind]"))b.setAttribute("aria-pressed",String(kind===b.dataset.kind));
  }
  function close(){deselect();controls(false);panel.hidden=true;button.setAttribute("aria-expanded","false");reset();opt.close?.();switcher?.sync(true)}
  function toggle(isSite=false){
    if(!panel.hidden)return close();
    if(opt.locked())return;
    deselect();opt.open?.();panel.hidden=false;button.setAttribute("aria-expanded",String(!isSite));sync(true);choose(kind);controls(isSite);
  }
  button.onclick=()=>{if(site.active)close();toggle()};dismiss.onclick=close;
  if(!opt.editor){
    // Hover exposes variants without cancelling a draft or starting a line.
    const menu=document.createElement("div");
    menu.popover="manual";menu.className="cad-line-menu studio-ui";
    let enter,leave;
    const hide=()=>{clearTimeout(enter);clearTimeout(leave);if(menu.matches(":popover-open"))menu.hidePopover()};
    const defer=()=>{clearTimeout(enter);leave=setTimeout(hide,200)};
    for(const [type,label] of Object.entries(names)){
      const item=document.createElement("button");item.type="button";item.innerHTML=icon(type)+label;
      item.onclick=()=>{hide();if(site.active)close();if(panel.hidden)toggle();choose(type)};
      menu.append(item);
    }
    opt.root.append(menu);
    button.onpointerenter=e=>{
      if(e.buttons||e.pointerType==="touch")return;
      hide();
      enter=setTimeout(()=>{
        if(!button.getClientRects().length)return;
        menu.showPopover();
        const r=button.getBoundingClientRect();
        menu.style.left=r.right+8+"px";menu.style.top=Math.max(6,Math.min(innerHeight-menu.offsetHeight-6,r.top))+"px";
      },130);
    };
    button.onpointerleave=menu.onpointerleave=defer;
    menu.onpointerenter=()=>clearTimeout(leave);
    window.addEventListener("pointerdown",e=>{if(!menu.contains(e.target))hide()},{signal,capture:true});
    window.addEventListener("keydown",e=>{if(e.key==="Escape")hide()},{signal});
  }
  for(const b of panel.querySelectorAll("[data-kind]"))b.onclick=()=>choose(b.dataset.kind);
  if(floor){
    floor.onchange=()=>sync(true);
    finishInput.onchange=()=>{if(finishInput.value&&finishInput.checkValidity())save({floorBuildUp:{storey:level,mm:Math.round(finishInput.valueAsNumber*10)}});else sync(true)};
  }
  del.onclick=()=>{
    const row=opt.rows().find(r=>r.id===list.value);
    if(row?.study){controls(true);site.resume(row,null);switcher?.sync(true);return}
    save({linework:opt.rows().filter(r=>r.id!==list.value)});
  };
  const z=i=>kind==="line3d"?Math.round(Number(get("[data-z]").querySelectorAll("input")[i].value.replace(",","."))*1000):0;
  // A single screen-space picker serves SVG, the CAD canvas and WorldEdit.
  // Never steal pointer input while a different construction tool is active.
  let selection=null,motion=null,groundClick=null;
  const editBar=document.createElement("section");
  editBar.className="vp-pencil-panel vp-line-editor"+(opt.editor?" editor-pencil":"");
  editBar.hidden=true;editBar.dataset.editorUiInteractive="true";
  editBar.innerHTML='<header><strong></strong><button type="button" aria-label="Schließen">×</button></header>'+
    '<div class="vp-metrics"></div><output>Punkte oder Kante ziehen</output><button type="button" data-resume hidden>Bebauung planen</button><footer><button data-remove type="button">Löschen</button><button data-done type="button">Fertig</button></footer>';
  opt.root.append(editBar);
  function deselect(){
    selection=motion=groundClick=null;editBar.hidden=true;
    if(panel.hidden)overlay.remove();
  }
  function paintSelection(){
    if(!selection)return;
    const {row,surface}=selection,project=p=>opt.project(p,row.storey,surface);
    const nodes=row.ring?row.ring.map(v=>[...v,0]):[row.a,row.b];
    overlay.innerHTML='<polyline stroke="#0764d5" stroke-width="2.5" points="'+path(row).map(project).join(" ")+'" fill="'+(row.ring&&row.type!=="alignment"?"#1865d617":"none")+'"/>'+
      nodes.map(p=>{const [x,y]=project(p);return '<circle cx="'+x+'" cy="'+y+'" r="5" fill="white" stroke="#1468d9" stroke-width="2"/>'}).join("");
    if(!overlay.isConnected)document.body.append(overlay);
  }
  function inspect(e){
    groundClick=null;
    if(!panel.hidden||button.hidden||busy||opt.locked()||!opt.surface(e.target)||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||opt.canPick?.(e)===false)return;
    const surface=e.target.ownerSVGElement||e.target;
    const xy=[e.clientX,e.clientY],storey=opt.level?.()||level||opt.floors()[0]?.id;
    const modelTarget=e.target.closest?.("[data-element-ref]");
    const canvas=surface.tagName.toLowerCase()==="canvas";
    const at=(p,row)=>opt.project(p,row.storey,surface),drawings=opt.rows();
    let best=Infinity,hit=null;
    for(const row of drawings){
      if(!onLevel(row,storey,!site.active&&opt.singleStorey?.())||opt.hideSite?.()&&row.ring)continue;
      const isSelected=selection?.row.id===row.id;
      const nodes=(row.ring?row.ring.map(v=>[...v,0]):[row.a,row.b]).map(p=>at(p,row));
      const verts=path(row).map(p=>at(p,row));
      const index=nodes.findIndex(p=>dist(p,xy)<9);
      let score=index>=0?-3:Infinity,edge=-1;
      if(index<0)for(let k=1;k<verts.length;k++){
        const d=segmentHit(xy,verts[k-1],verts[k]);
        if(d<=6&&d<score){score=d;edge=k-1}
      }
      if(!Number.isFinite(score)&&!modelTarget&&
          (row.ring&&row.type!=="alignment"||["rect","circle","ellipse"].includes(row.type))&&contains(verts,xy)){
        score=row.type==="district"?20:12;
      }
      if(!Number.isFinite(score))continue;
      const owner=!e.shiftKey&&row.type==="parcel"&&drawings.find(r=>r.study&&siteLots(r,[row]).length);
      const target=owner||row;
      if(owner&&score===12)score=20;
      if(target.type==="district"&&score<=6)score-=.5;
      if(isSelected)score-=2;
      if(score>best)continue;
      if(score===best){
        // Legacy districts can coincide in plan. Prefer the active storey,
        // then the most recently inserted study, including hits on its lots.
        if(!target.study||!hit.row.study)continue;
        const here=target.storey===storey,there=hit.row.storey===storey;
        if(here!==there?!here:drawings.indexOf(target)<=drawings.indexOf(hit.row))continue;
      }
      best=score;hit={row:target,surface,index,edge};
    }
    if(!hit){if(selection)deselect();return}
    if(canvas&&hit.row.ring&&opt.hitBody?.(e)){deselect();return}
    // In 3D an empty-ground drag still orbits the view. Only select the
    // polygon on release if the pointer stayed in place.
    // An unselected parcel is also the empty background of the plan.
    // Let a drag draw the screen marquee. Only a click picks the parcel.
    const emptyLot=opt.planMarquee&&hit.row.ring&&selection?.row.id!==hit.row.id;
    if((canvas||hit.row.study||emptyLot)&&hit.index<0&&hit.edge<0){
      groundClick={id:e.pointerId,xy,hit};return;
    }
    startEdit(hit,e);
  }
  function openSite(row,surface){
    if(!row?.study||opt.locked())return;
    if(!panel.hidden)close();
    opt.unselect?.();toggle(true);
    if(floor&&floor.value!==row.storey){floor.value=row.storey;sync(true)}
    site.resume(row,surface);
    switcher?.sync(true);
  }
  function startEdit({row,index,edge,surface},e,clickOnly=false){
    if(row.study){
      if(!clickOnly){e.preventDefault();e.stopImmediatePropagation()}
      openSite(row,surface);
      if(!clickOnly)draw(e,true);
      return;
    }
    const h=index===1?row.b[2]:row.a[2],origin=opt.point(e,h,row.storey);
    if(!origin)return;
    if(!clickOnly){e.preventDefault();e.stopImmediatePropagation()}
    if(!selection)opt.unselect?.();
    editBar.hidden=false;
    editBar.querySelector("[data-resume]").hidden=!row.ring||!row.id.startsWith("sketch-");
    editBar.querySelector("strong").textContent=rowName(row);
    site.details(row.study,editBar.querySelector(".vp-metrics"));
    editBar.querySelector("output").textContent=row.ring?"Punkt oder Kante ziehen · Umschalt + Klick fügt einen Punkt ein.":"Endpunkt oder Linie ziehen";
    selection={surface,row};
    if(clickOnly){paintSelection();return}
    motion={id:e.pointerId,origin,h,row,index,edge,original:row,source:opt.rows()};
    if(row.ring&&e.shiftKey&&edge>=0&&row.ring.length<128){
      const ps=row.ring.slice();ps.splice(edge+1,0,origin.map(Math.round));
      selection.row=motion.original=withRing(row,ps);motion.index=edge+1;motion.changed=true;
    }
    surface.setPointerCapture?.(e.pointerId);
    paintSelection();
  }
  function moveSelection(e){
    if(!motion||motion.id!==e.pointerId)return;
    e.preventDefault();e.stopImmediatePropagation();
    const {origin,h,index,edge,original:r}=motion,p=opt.point(e,h,r.storey);
    if(!p)return;
    const delta=p.map((v,k)=>Math.round(v-origin[k]));
    const move=v=>v.map((x,k)=>k===2?x:x+delta[k]);
    if(r.ring){
      const ps=r.ring.map((v,i)=>index>=0?(i===index?move(v):v):
        edge<0||i===edge||i===(edge+1)%r.ring.length?move(v):v);
      selection.row=withRing(r,ps);
    }else selection.row={...r,a:index===1?r.a:move(r.a),b:index===0?r.b:move(r.b)};
    motion.changed=true;
    paintSelection();
  }
  async function writeSelection(remove,insert=-1){
    if(!selection||busy||opt.locked())return;
    const {row}=selection,rows=opt.rows();
    if(!remove&&(!valid(row)|| (row.ring?!simple(row.ring,row.type!=="alignment"):
        dist(row.a,row.b)<1&&row.a[2]===row.b[2]))){
      editBar.querySelector("output").textContent="Ungültige Kontur. Bitte erneut ziehen.";
      selection.row=rows.find(v=>v.id===row.id);paintSelection();return;
    }
    busy=true;editBar.inert=true;
    try{
      const linework=remove?rows.filter(v=>v.id!==row.id):changeLine(rows,row,insert);
      await opt.save({linework});
      if(remove)deselect();else paintSelection();
    }catch(error){
      if(selection){selection.row=rows.find(v=>v.id===row.id);paintSelection()}
      editBar.querySelector("output").textContent=error.message;
    }
    finally{busy=false;editBar.inert=false}
  }
  let openingRelease;
  function drop(e){
    if(groundClick?.id===e.pointerId){
      const {xy,hit}=groundClick;groundClick=null;
      // The canvas already received this pointerdown. OrbitControls must
      // receive its matching pointerup even when that click opens the panel.
      openingRelease=e;
      if(e.type==="pointerup"&&panel.hidden&&dist(xy,[e.clientX,e.clientY])<=4&&opt.surface(e.target))startEdit(hit,e,true);
      else deselect();
    }
    if(site.active)site.release(e);
    if(!motion||motion.id!==e.pointerId)return;
    e.stopImmediatePropagation();
    const drag=motion;motion=null;
    if(e.type==="pointercancel"||drag.source!==opt.rows()){deselect();return}
    if(drag.changed)void writeSelection(false,drag.row===drag.original?-1:drag.index);
    else if(drag.index>=0&&selection?.surface.tagName.toLowerCase()==="svg"&&opt.measure){
      const row=drag.row,k=drag.index,ps=row.ring||[row.a,row.b];
      const other=k+1<ps.length?k+1:row.ring&&row.type!=="alignment"?0:k-1;
      opt.measure(ps[k],ps[other],q=>{
        if(selection?.row!==row||drag.source!==opt.rows())return;
        const p=q.map(Math.round);
        if(row.ring)selection.row=withRing(row,ps.map((v,j)=>j===k?p:v));
        else selection.row={...row,[k?"b":"a"]:[...p,ps[k][2]]};
        void writeSelection(false);
      });
    }
  }
  editBar.querySelector("[data-resume]").onclick=()=>{
    if(!selection||busy||opt.locked())return;
    const {row,surface}=selection;toggle(true);
    if(floor&&floor.value!==row.storey){floor.value=row.storey;sync(true)}
    site.resume(row,surface);
  };
  editBar.querySelector("[data-remove]").onclick=()=>writeSelection(true);
  editBar.querySelector("[data-done]").onclick=editBar.querySelector("header button").onclick=deselect;
  window.addEventListener("pointerdown",inspect,{signal,capture:true});
  window.addEventListener("pointermove",moveSelection,{signal,capture:true});
  for(const name of ["pointerup","pointercancel"])window.addEventListener(name,drop,{signal,capture:true});
  window.addEventListener("blur",()=>{groundClick=null;site.release();if(motion)deselect()},{signal});
  window.addEventListener("lostpointercapture",e=>site.release(e),{signal,capture:true});
  function key(e){
    // Let the modal handle Escape, selection and keyboard navigation. Block
    // the global CAD shortcuts on the underlying proposal while it is inert.
    if(site.inspectingFacade||e.target.closest?.(".vp-d-dialog")){e.stopImmediatePropagation();return true}
    if(!selection&&panel.hidden)return false;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="a"&&!e.target.closest?.("input,textarea,select")&&!busy&&!panel.querySelector('[inert]')){close();return false}
    const esc=e.key==="Escape",end=e.key==="Enter",del=e.key==="Delete"||e.key==="Backspace";
    if(!esc&&(!(end||del)||e.target.closest?.("input,select,textarea,[contenteditable=true]")||end&&e.target.closest?.("button,summary")))return false;
    if(!esc&&!site.active&&!selection)return false;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat||busy)return true;
    if(selection){if(del)void writeSelection(true);else deselect()}
    else if(site.active){
      if(del){if(e.key==="Backspace")site.back();else site.clearPoints()}
      else site.finish();
    }else if(start)reset();else close();
    return true;
  }
  function draw(event,commit,exact){
    if(panel.hidden||!opt.surface(event.target)||event.button>0||event.altKey||event.buttons>1)return;
    if(commit){event.preventDefault();event.stopImmediatePropagation()}
    if(busy||opt.locked())return;
    const surface=event.target.ownerSVGElement||event.target;
    if(active!==surface){reset();active=surface}
    const height=site.active?0:z(start?1:0);
    if(!Number.isFinite(height)||Math.abs(height)>1e6){out.textContent="Höhe prüfen";return}
    const pt=opt.point(event,height,site.active?site.plane:level);
    if(!pt)return;
    const hit=surface.tagName?.toLowerCase()==="svg"&&opt.isSnap?.()?pt:snap(current(),pt,opt.tolerance?.()||125);
    let [x,y]=hit||pt;
    if(event.shiftKey&&start&&opt.constrain){
      [x,y]=opt.constrain(start,pt,surface);
    }else if(start&&(event.shiftKey||event.ctrlKey&&!hit&&kind!=="ellipse"&&kind!=="rect")){
      const t=Math.round(Math.atan2(y-start[1],x-start[0])*4/Math.PI)*Math.PI/4,d=dist(start,pt);
      x=start[0]+d*Math.cos(t);y=start[1]+d*Math.sin(t);
    }
    let p=[Math.round(x),Math.round(y),height];
    if(!site.active&&opt.coordinate&&surface.tagName?.toLowerCase()==="svg"){
      const anchor=start||p;
      const take=(point,dz)=>draw(event,true,[...point,kind==="line3d"?anchor[2]+dz:height]);
      const typed=exact?null:opt.coordinate(anchor,take);
      if(typed){
        if(!typed.point)return;
        p=[...typed.point,kind==="line3d"?anchor[2]+typed.dz:height];
      }
      if(exact)p=exact;
      if(commit)opt.coordinate(null);
    }
    if(site.active){site.draw(p,surface,commit,event);return}
    if(commit&&!start){
      start=p;out.textContent="Endpunkt wählen · Esc bricht ab";
      if(opt.coordinate&&surface.tagName?.toLowerCase()==="svg")
        opt.coordinate(start,(point,dz)=>draw(event,true,[...point,kind==="line3d"?start[2]+dz:height]));
      return;
    }
    const r={type:kind,storey:level,a:start||p,b:p};
    if(commit){
      if(dist(start,p)<1&&(kind!=="line3d"||start[2]===p[2])||["ellipse","rect"].includes(kind)&&(start[0]===p[0]||start[1]===p[1]))return;
      if(opt.rows().length>=3000){out.textContent="Maximal 3.000 Zeichnungselemente";return}
      r.id="ln-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9);
      save({linework:[...opt.rows(),r]});return;
    }
    lastCanvas=surface;if(surface.tagName!=="svg")lastCanvas.style.setProperty("cursor","crosshair","important");
    const project=p=>opt.project(p,level,surface);
    const verts=start?path(r).map(project):[],c=project(p);
    if(!overlay.isConnected)document.body.append(overlay);
    overlay.innerHTML='<polyline fill="none" stroke="#1468d9" stroke-width="2" points="'+verts.join(" ")+'"/><circle fill="white" stroke="'+(hit?"#0758c9":"#1468d9")+'" stroke-width="2" cx="'+c[0]+'" cy="'+c[1]+'" r="'+(hit?6:3)+'"/>';
  }
  for(const name of ["pointerdown","pointermove","pointerup","mousedown","mouseup","click","dblclick"])window.addEventListener(name,e=>{
    if(e===openingRelease||panel.hidden||!opt.surface(e.target)||e.button>0||e.altKey||e.buttons>1)return;
    if(name==="pointerdown"||name==="pointermove")draw(e,name==="pointerdown");
    else{e.preventDefault();e.stopImmediatePropagation()}
  },{signal,capture:true});
  let redraw;
  function refreshSite(){
    if(!site.active&&!selection)return;
    clearTimeout(redraw);
    redraw=setTimeout(()=>{if(!signal.aborted){if(site.active)site.paint();if(selection)paintSelection()}},100);
  }
  for(const name of ["wheel","resize","pointerup"])window.addEventListener(name,refreshSite,{signal,passive:true});
  window.addEventListener("keydown",e=>{
    key(e)
  },{signal,capture:true});
  return {sync,close,key,openSite,show(v){button.hidden=siteButton.hidden=!v;switcher?.show(v);if(!v)close()},destroy(){close();controller.abort();button.remove();siteButton.remove();panel.remove();editBar.remove()}};
}
function editor(T,ui,group,save,signal){
  const runtime=ui.runtime,canvas=runtime.getRenderer().domElement,ray=new T.Raycaster();
  let active,workplane;
  const fallback={id:"ground_floor",elevationMm:0,name:"Erdgeschoss"};
  const floors=()=>group()?.userData.storeys?.length?group().userData.storeys:[fallback];
  const rows=()=>group()?.userData.linework||[];
  const elevation=(id,h)=>1+((floors().find(s=>s.id===id)?.elevationMm||0)+h)/1000;
  const snapper=(x,z)=>snap(rows().filter(r=>r.storey===(active?.id||fallback.id)),[1000*x,1000*z]);
  root.VPDraft.worldSnap=snapper;
  function cast(e){
    const camera=runtime.getCamera(),r=canvas.getBoundingClientRect();
    if(!camera)return false;
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera);
    return true;
  }
  const api=mount({editor:true,facadeBodies:()=>group()?.userData.facadeHosts||[],siteContext(){
    const detail={};window.dispatchEvent(new CustomEvent("vp-site-context",{detail}));return detail.context;
  },districtRevision:()=>group()?.userData.revision,
    districtStudy:()=>group()?.userData.districtStudy,
    applyDistrict:(districtStudy,revision)=>save({revision,districtStudy}),
    planUrl:"/editor/api/cad/automation/plan/variants",createSite:spec=>save({revision:group().userData.revision,createSite:spec}),root:ui.root,host:ui.root,locked:()=>!group(),surface:target=>target===canvas,
    canPick:()=>!document.pointerLockElement&&runtime.getWorkspaceMode()==="planning"&&
      !ui.root.querySelector('button[title^="CAD-Körper"][aria-pressed=true]'),
    floors,rows,open(){
      if(document.pointerLockElement)void runtime.getInputController()?.exitPointerLock("cad-settings");
      const parent=group().parent;
      if(parent){
        workplane=grid(T);workplane.position.y=1.006;parent.add(workplane);
      }
    },
    close(){if(workplane){workplane.removeFromParent();workplane.material.dispose();workplane.geometry.dispose();workplane=null}},
    setLevel(f){active=f;if(workplane)workplane.position.y=elevation(f.id,6)},
    save:change=>save({revision:group().userData.revision,...change}),
    hitBody(e){return cast(e)&&ray.intersectObjects(group().children,true).some(hit=>hit.object.isMesh)},
    point(e,h,id){
      if(!cast(e))return;
      const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-elevation(id,h)),new T.Vector3());
      return p&&[1000*p.x,1000*p.z];
    },
    project([x,z,h],id){
      const p=new T.Vector3(x/1000,elevation(id,h),z/1000).project(runtime.getCamera()),r=canvas.getBoundingClientRect();
      return [r.left+(p.x+1)*r.width/2,r.top+(1-p.y)*r.height/2];
    }
  });
  signal.addEventListener("abort",()=>{api.destroy();if(root.VPDraft.worldSnap===snapper)delete root.VPDraft.worldSnap},{once:true});
  return api;
}
root.VPDraft={siteToken,siteLots,siteMembers,siteFloor,onLevel,checkSiteSpace,removeStudy,removeEmptySites,editor,zoneColors,zones,changeLine,measure,resize,simple,siteBodies,stairs,picture,finish,grid,valid,snap,path,renderThree,mount};
})(globalThis);
