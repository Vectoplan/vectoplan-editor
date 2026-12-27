// 05.10 · Stations, seams and areas are in project mm, before any render tessellation.
(function(root){
"use strict";
const pi=Math.PI,tau=2*pi,{sin,cos,hypot,ceil,abs,max,min}=Math;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const length=(a,b)=>hypot(...sub(a,b));
const horizontal=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
const round=n=>Math.round(n*1000)/1000;
const products={
  viss:{name:"Jansen VISS 60",sight:60,ink:"#26404e",glass:"#6aaac3",
    url:"https://www.jansen.com/de/building-systems-stahlprofilsysteme/produkte/detail/viss-fassade.html",
    note:"Stahl-Pfosten-Riegel mit 60 mm Ansichtsbreite. Plane Scheiben und sichtbare Profile."},
  sg:{name:"Schüco FWS 50 SG",sight:50,ink:"#152b40",glass:"#5392b0",
    url:"https://www.schueco.com/de/architekten/produkte/fassaden/stahl-fassade/pfosten-riegel-fassaden/fws-50-sg",
    note:"Structural Glazing mit 50 mm Systemansicht. Außen schmale Modellfugen, ebene Einzelfelder."},
  metal:{name:"3A Composites · ALUCOBOND PLUS",sight:16,ink:"#47586a",glass:"#85b9cf",
    url:"https://www.alucobond.com/de/produkte/nach-marke/alucobond-plus/",
    note:"Gefaltete Aluminiumverbundbekleidung mit separaten Glasfeldern. Unterkonstruktion und Rückwand projektbezogen planen."},
  bend:{name:"sedak · Gebogenes Isolierglas",sight:22,ink:"#7d959e",glass:"#6bbdb9",
    url:"https://www.sedak.com/de/highlight/zylindrisch-gebogenes-isolierglas",
    note:"Zardini HQ als Projektreferenz für zylindrisch gebogenes Isolierglas. Elliptische Felder, Glasaufbau und Halterung gesondert anfragen."}
};
function ids(kind){return kind==="culture"?["viss","sg","metal"]:["viss","sg","bend"]}
function demand(ok,message="Geometrie der Fassade prüfen."){if(!ok)throw Error(message)}
// The sign of a plane normal does not affect either area or the distance to the plane.
function surface([a,b,c,d]){
  const n=cross(sub(b,a),sub(c,a)),l=hypot(...n);
  demand(l>.00001,"Feld hat keine eindeutige Bezugsebene.");
  return {area:(l+hypot(...cross(sub(c,a),sub(d,a))))/2e6,
    elevation:(hypot(n[0],n[2])+horizontalNormal(a,c,d))/2e6,
    warp:abs(dot(n,sub(d,a)))/l};
}
function horizontalNormal(a,b,c){const [x,,z]=cross(sub(b,a),sub(c,a));return hypot(x,z)}
// An edit on a plan view alone may have several equally valid heights (spiral).
function seam(points,anchor){
  const hits=points.map((p,i)=>({p,i})).filter(({p})=>horizontal(p,anchor)<.1&&
    (anchor[1]==null||abs(p[1]-anchor[1])<.1));
  demand(hits.length&&hits.every(hit=>length(hit.p,hits[0].p)<.1),
    hits.length?"Naht mehrdeutig. Höhe der Leitkante wählen.":"Naht liegt außerhalb der Leitkurve.");
  return hits[0].i;
}
function helix(radius,rise,n){
  demand(radius>0&&Number.isFinite(radius)&&Number.isFinite(rise)&&Number.isInteger(n)&&n>=3&&n<=512);
  const pts=Array.from({length:n+1},(_,i)=>[radius*cos(tau*i/n),rise*i/n,radius*sin(tau*i/n)]);
  return {pts,closed:length(pts[0],pts[n])<.1,arc:tau*radius/n,chord:2*radius*sin(pi/n),
    sag:radius*(1-cos(pi/n)),run:hypot(tau*radius,rise)};
}
function basis(r){
  const {facade,...p}=r.params||{};
  return [r.kind,r.pattern,r.path,r.depth,r.count,r.rise,r.grid,r.system,r.roofSystem,r.partyEdges||[],
    r.ring,Object.keys(p).sort().map(k=>[k,p[k]])];
}
function matches(scene,r){
  return !!r&&!r.volumes&&scene.kind===r.kind&&scene.basis===JSON.stringify(basis(r));
}
// Read the actual 03 boundary stations. Temporary reference panels never enter the saved frame.
function snapshot(proposal,index){
  const row=proposal.variant.buildings[index],base=proposal.recipe,kind=base.kind;
  demand(["university","culture"].includes(kind)&&!base.volumes,"Bitte ein parametrisches Hof- oder Foyermuster wählen.");
  const r={...base,path:row.path,ring:row.ring,depth:row.depth,partyEdges:row.partyEdges||[],
    stage:"technical",params:{...base.params,facade:true}};
  const origin=r.path[0],vec=sub(r.path[1],origin),u=vec.map(t=>t/hypot(...vec));
  const {parts,zones}=root.VPRecipes.build(r);
  const xyz=({body})=>body.mesh_mm.vertices.map(([x,y,z])=>
    [x-origin[0],y+body.preview_base_mm,z-origin[1]].map(round));
  const frame={u,edges:[],courts:[],roof:[]};
  const edge=(zone,a,b,c,d,extra={})=>frame.edges.push({zone,q:[a,b,c,d],...extra});
  if(kind==="culture"){
    const panels=parts.filter(p=>/^canopy-\d+$/.test(p.key));
    demand(panels.length,"Dachkante am Foyer fehlt.");
    const foot=([x,,z])=>[x,200,z];
    const axis=([x,,z])=>x*u[0]+z*u[1];
    const project=p=>[p[0]+u[1]*((p[2]*u[0]-p[0]*u[1])+r.depth/2-300),200,
      p[2]-u[0]*((p[2]*u[0]-p[0]*u[1])+r.depth/2-300)].map(round);
    const rear=p=>[p[0]-u[1]*(r.depth/2-(p[2]*u[0]-p[0]*u[1])),p[1],
      p[2]+u[0]*(r.depth/2-(p[2]*u[0]-p[0]*u[1]))].map(round);
    const roof=parts.filter(p=>p.body.role==="roof");
    for(const p of roof){
      const v=xyz(p);
      if(v.length===8)frame.roof.push(v.slice(0,4));
    }
    const strips=parts.filter(p=>/^(canopy-\d+|eave-[01])$/.test(p.key)).map(p=>{
      let [a,b]=xyz(p);
      if(axis(a)>axis(b))[a,b]=[b,a];
      return {a,b,key:p.key};
    }).sort((a,b)=>axis(a.a)-axis(b.a));
    for(const [i,{a,b,key}] of strips.entries()){
      if(i)demand(length(strips[i-1].b,a)<1,"Die Dachkante am Foyer ist unterbrochen.");
      const j=Number(key.split("-")[1]);
      edge("Foyer",project(a),project(b),b,a,{flip:key.startsWith("canopy")&&j%2===0});
      edge("Rückseite",foot(rear(b)),foot(rear(a)),rear(a),rear(b));
    }
    for(const p of [strips[0].a,strips.at(-1).b])edge("Giebel",project(p),foot(rear(p)),rear(p),p);
  }else{
    for(const p of parts){
      if(/^(lab|library)-front-/.test(p.key)){
        const v=xyz(p);
        edge(p.zone==="lab"?"Labor":"Bibliothek",v[0],v[1],v[5],v[4]);continue;
      }
      if(!/^court-\d+-glass$/.test(p.key)&&p.key!=="outer-glass")continue;
      const v=xyz(p),bottom=v.filter((_,i)=>i%4===0),top=v.filter((_,i)=>i%4===3);
      if(p.key==="outer-glass"){
        // Retain every wave station, adding two exact cuts for the access zone.
        const entry=zones.find(z=>z.key==="entry").ring.slice(0,2).map(p=>dot(sub(p,origin),u));
        for(let i=0;i<bottom.length;i++){
          const j=(i+1)%bottom.length,a=bottom[i],b=bottom[j],c=top[j],d=top[i];
          const x=p=>p[0]*u[0]+p[2]*u[1],z=p=>p[2]*u[0]-p[0]*u[1];
          const front=abs(z(a)+r.depth/2)<.1&&abs(z(b)+r.depth/2)<.1;
          const cuts=front?entry.map(t=>(t-x(a))/(x(b)-x(a))).filter(t=>t>.00001&&t<.99999):[];
          let start=0;
          for(const end of [...cuts,1]){
            const m=x(mix(a,b,(start+end)/2));
            if(!front||m<entry[0]||m>entry[1])
              edge("Außenrand",mix(a,b,start),mix(a,b,end),mix(d,c,end),mix(d,c,start));
            start=end;
          }
        }
        continue;
      }
      const zone=zones.find(z=>z.key===p.zone),[cx,cz]=sub(zone.center,origin),[rx,rz]=zone.radii;
      const samples=bottom.map(([x,y,z])=>{
        const angle=Math.atan2(((z-cz)*u[0]-(x-cx)*u[1])/rz,((x-cx)*u[0]+(z-cz)*u[1])/rx);
        return [(angle+tau)%tau,y];
      }).sort((a,b)=>a[0]-b[0]);
      frame.courts.push({cx:round(cx),cz:round(cz),rx,rz,samples,h:round(top[0][1]-bottom[0][1])});
    }
    const library=zones.find(z=>z.key==="library");
    if(library){
      const left=zones.find(z=>z.key==="landscape").ring[2],right=library.ring[3];
      const gap=length(left,right),run=min(3000,length(library.ring[2],right)*.6);
      const start=sub(left,origin);
      const pt=t=>[start[0]+t*u[0]-300*u[1],start[1]+t*u[1]+300*u[0]].map(round);
      frame.screen={a:pt(-run),b:pt(gap+run),gap,run,h:r.rise-400};
    }
    demand(frame.courts.length&&frame.edges.length,"Hofränder oder Außenkontur fehlen.");
  }
  const stamp=JSON.stringify(basis(r)),scene={type:"curves",version:1,kind,basis:stamp,frame,faces:[]};
  for(const id of ids(kind)){
    const settings={rows:id==="sg"?2:3,n:40,tolerance:20,seam:0,rise:0,screen:false,flips:[]};
    scene[id]={product:{...products[id]},settings};
    // Start flat alternatives within the chord tolerance of the largest courtyard.
    // This only runs when creating the reference frame, never on a saved setting.
    const plan=report(scene,id);
    if(plan.blocked&&plan.needed<=192)settings.n=plan.needed;
  }
  const value={origin,basis:stamp,scene,active:kind==="culture"?"metal":"bend"};
  return value;
}

// Angular stations retain their identity when the drawing uses a finer mesh.
// Interpolate floor heights on the authored 03 boundary, including the wrap interval.
function at(c,u,t){
  const a=(t%tau+tau)%tau,rows=c.samples;
  let lo=0,hi=rows.length;
  while(lo<hi){const j=(lo+hi)>>1;if(rows[j][0]<=a)lo=j+1;else hi=j}
  const [a0,y0]=rows[(lo+rows.length-1)%rows.length],[a1,y1]=rows[lo%rows.length];
  const f=(a-a0+(lo===0?tau:0))/(a1-a0+(lo===0||lo===rows.length?tau:0));
  const x=c.rx*cos(a),z=c.rz*sin(a);
  return [c.cx+x*u[0]-z*u[1],y0+f*(y1-y0),c.cz+x*u[1]+z*u[0]];
}
function arc(c,a,b){
  if(c.rx===c.rz)return c.rx*(b-a);
  const speed=t=>hypot(c.rx*sin(t),c.rz*cos(t));
  let sum=speed(a)+speed(b);
  for(let i=1;i<16;i++)sum+=(i%2?4:2)*speed(a+(b-a)*i/16);
  return (b-a)*sum/48;
}
// Maximum normal deviation of an ellipse arc from the line of its chord.
// For very eccentric ellipses the conservative bound also covers the chord ends.
function sag(c,a,b){
  const t=(a+b)/2;
  return (1-cos((b-a)/2))/hypot(cos(t)/c.rx,sin(t)/c.rz);
}
function report(scene,id){
  const {frame}=scene,s=scene[id].settings;
  const radius=max(0,...frame.courts.flatMap(c=>[c.rx,c.rz]));
  const bound=radius*(1-cos(pi/s.n)),blocked=id!=="bend"&&bound>s.tolerance+1e-8;
  const needed=radius>s.tolerance?ceil(pi/Math.acos(1-s.tolerance/radius)):3;
  return {bound,blocked,needed:max(8,needed)};
}
function validate(value,check){
  const {active,scene}=value,{kind,frame:f}=scene;
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const valid=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  const list=(v,n)=>Array.isArray(v)&&v.length===n;
  const pt=p=>list(p,3)&&p.every(x=>valid(x,-1e6,1e6));
  const quad=q=>list(q,4)&&q.every(pt);
  check(scene.type==="curves"&&scene.version===1&&list(scene.faces,0)&&
    ["culture","university"].includes(kind)&&ids(kind).includes(active)&&
    scene.basis===value.basis&&JSON.parse(scene.basis)[0]===kind&&
    list(f.u,2)&&f.u.every(Number.isFinite)&&abs(hypot(...f.u)-1)<1e-7);
  check(Array.isArray(f.edges)&&integer(f.edges.length,1,600)&&f.edges.every(e=>
    ["Foyer","Giebel","Rückseite","Außenrand","Labor","Bibliothek"].includes(e.zone)&&quad(e.q)&&
    (e.flip==null||typeof e.flip==="boolean")&&length(e.q[0],e.q[1])>.01&&length(e.q[0],e.q[3])>1));
  check(Array.isArray(f.roof)&&f.roof.length<=300&&f.roof.every(quad));
  check(list(f.courts,kind==="culture"?0:7)&&f.courts.every(c=>
    valid(c.cx,-1e6,1e6)&&valid(c.cz,-1e6,1e6)&&valid(c.rx,100,1e6)&&valid(c.rz,100,1e6)&&
    valid(c.h,2000,8000)&&Array.isArray(c.samples)&&integer(c.samples.length,4,128)&&
    c.samples.every((a,i)=>list(a,2)&&valid(a[0],0,tau)&&valid(a[1],0,10000)&&(!i||a[0]>c.samples[i-1][0]))));
  const b=f.screen;
  if(b)check(kind==="university"&&[b.a,b.b].every(p=>list(p,2)&&p.every(n=>valid(n,-1e6,1e6)))&&
    valid(b.run,1,3000)&&valid(b.gap,1,1e6)&&valid(b.h,100,8000)&&abs(length(b.a,b.b)-b.gap-2*b.run)<.1);
  for(const id of ids(kind)){
    const {settings:s,product:p}=scene[id];
    check(p.name===products[id].name&&p.sight===products[id].sight&&
      integer(s.n,8,192)&&integer(s.rows,1,6)&&integer(s.tolerance,1,150)&&
      [0,90,180,270].includes(s.seam)&&integer(s.rise,-20000,20000)&&
      f.courts.every(c=>abs(s.rise)<=c.h-300)&&typeof s.screen==="boolean"&&(!s.screen||!!b)&&
      Array.isArray(s.flips)&&s.flips.length<=f.edges.length&&new Set(s.flips).size===s.flips.length&&
      s.flips.every(i=>integer(i,0,f.edges.length-1)&&f.edges[i].zone==="Foyer"));
  }
  check(!report(scene,active).blocked);
}
// A folded bay is two original 03 triangles. Shared cuts on their diagonal keep
// a horizontal joint continuous across the fold even on a non-planar bay.
function strips(edge,rows){
  let [a,b,c,d]=edge.q;
  if(edge.flip)[a,b,c,d]=[b,a,d,c];
  const line=t=>[mix(a,d,t),mix(a,c,t),mix(b,c,t)],result=[];
  let low=line(0);
  for(let j=1;j<=rows;j++){
    const high=line(j/rows);
    if(edge.zone==="Foyer"){
      result.push({q:[low[0],low[1],high[1],high[0]],side:0},
        {q:[low[1],low[2],high[2],high[1]],side:1});
    }else result.push({q:[low[0],low[2],high[2],high[0]],side:0});
    low=high;
  }
  return result;
}
function model(scene,id){
  const {frame:f}=scene,s=scene[id].settings,curved=id==="bend";
  const panels=[],rings=[],m={area:0,projection:0,metal:0,glass:0,sag:0,rim:0,warp:0,roof:0,
    screen:0,span:0,floor:0,bent:0,head:0};
  const add=(cell,area)=>{
    panels.push(cell);m.area+=area;
    if(cell.metal)m.metal+=area;else m.glass+=area;
  };
  for(const q of f.roof)m.roof+=surface(q).area;
  const flips=new Set(s.flips);
  f.edges.forEach((edge,i)=>{
    const {area,elevation,warp}=surface(edge.flip?[edge.q[1],edge.q[0],edge.q[3],edge.q[2]]:edge.q);
    const foyer=edge.zone==="Foyer";
    if(foyer){
      m.warp=max(m.warp,warp);m.floor+=area;m.projection+=elevation;m.head+=length(edge.q[2],edge.q[3]);
    }
    const parts=strips(edge,s.rows);
    parts.forEach(({q,side},j)=>{
      const metal=foyer?((id==="metal"&&side===0)!==flips.has(i)):["Rückseite","Giebel"].includes(edge.zone);
      const oriented=length(q[0],q[1])<.001?[q[2],q[3],q[0],q[1]]:q;
      add({q:oriented,edge:i,key:"E"+i+"."+j,metal},surface(oriented).area);
    });
  });
  for(const [index,c] of f.courts.entries()){
    const n=s.n,a0=s.seam*pi/180,sections=[];
    let run=0,flat=0,offset=0;
    for(let i=0;i<n;i++){
      const a=a0+tau*i/n,b=a0+tau*(i+1)/n,span=arc(c,a,b);
      const left=at(c,f.u,a),right=at(c,f.u,b),chord=horizontal(left,right);
      const error=sag(c,a,b);
      sections.push({a,b,left,right,chord,span,error,start:run});
      run+=span;flat+=chord;offset=max(offset,error);
    }
    const lift=t=>(c.h-s.rise)/2+s.rise*t/run;
    const seamLine=sections.map(p=>[p.left[0],p.left[1]+lift(p.start),p.left[2]]);
    const end=sections.at(-1).right;
    seamLine.push([end[0],end[1]+lift(run),end[2]]);
    seam(seamLine,seamLine[0]);
    rings.push({run,flat,offset,seamLine,sections});
    m.sag=max(m.sag,offset);
    for(let i=0;i<c.samples.length;i++){
      const da=c.samples[i][0],db=i===c.samples.length-1?c.samples[0][0]+tau:c.samples[i+1][0];
      m.rim=max(m.rim,sag(c,da,db));
    }
    for(const [i,p] of sections.entries()){
      const {start,span,left,right,chord}=p;
      const limits=[0,lift(start),c.h],ends=[0,lift(start+span),c.h];
      for(let j=0;j<2;j++){
        const upper=(pt,t)=>[pt[0],pt[1]+t,pt[2]];
        const q=[upper(left,limits[j]),upper(right,ends[j]),upper(right,ends[j+1]),upper(left,limits[j+1])];
        const area=(curved?span:chord)*(limits[j+1]-limits[j]+ends[j+1]-ends[j])/2e6;
        add({key:"H"+index+"."+i+"."+j,q,ring:index,sector:i,part:j,metal:false},area);
        if(curved)m.bent+=area;
      }
    }
  }
  if(s.screen){
    const {gap,run,h}=f.screen;
    m.screen=(gap+2*run)*h/1e6;m.span=gap*h/1e6;
  }
  return {id,s,panels,rings,m,...report(scene,id)};
}

// Subdivide curved glass only for display. Internal samples never acquire a joint or a field ID.
function* facets(plan,frame,cell,resolution=4){
  const q=cell.q;
  if(plan.id!=="bend"||cell.ring==null){yield {q,first:true,last:true};return}
  const c=frame.courts[cell.ring],ring=plan.rings[cell.ring],p=ring.sections[cell.sector];
  let bottom=q[0],top=q[3];
  for(let i=1;i<=resolution;i++){
    const t=i/resolution,angle=p.a+(p.b-p.a)*t,b=at(c,frame.u,angle);
    const h=(c.h-plan.s.rise)/2+plan.s.rise*(p.start+arc(c,p.a,angle))/ring.run;
    const seam=[b[0],b[1]+h,b[2]];
    const B=cell.part?seam:b,T=cell.part?[b[0],b[1]+c.h,b[2]]:seam;
    yield {q:[bottom,B,T,top],first:i===1,last:i===resolution};
    bottom=B;top=T;
  }
}
// The canopy and floor follow 03's polygonal rims. The glass may use another
// division entirely. Split at the union of both sets of stations and join the
// two piecewise linear boundaries without adding a single façade field.
function* returns(plan,frame,index,resolution=4){
  const c=frame.courts[index],s=plan.s,base=s.seam*pi/180;
  const n=s.n*(plan.id==="bend"?resolution:1);
  const a=c.samples.map(([angle])=>angle);
  const b=Array.from({length:n},(_,i)=>(base+tau*i/n)%tau).sort((x,y)=>x-y);
  const stations=[...new Set([...a,...b])].sort((x,y)=>x-y);
  function trace(angles){
    const pts=angles.map(t=>at(c,frame.u,t));
    let i=0;
    return t=>{
      while(i<angles.length&&angles[i]<t)i++;
      const start=(i+angles.length-1)%angles.length,end=i%angles.length;
      const t0=angles[start]-(i===0?tau:0),t1=angles[end]+(i===angles.length?tau:0);
      return mix(pts[start],pts[end],(t-t0)/(t1-t0));
    };
  }
  const rim=trace(a),wall=trace(b),pairs=stations.map(t=>[rim(t),wall(t)]);
  for(let i=0;i<pairs.length;i++){
    const [u,v]=pairs[i],[z,w]=pairs[(i+1)%pairs.length];
    const q=[u,z,w,v];
    yield {floor:q,roof:q.map(([x,y,z])=>[x,y+c.h,z])};
  }
}

function* geometry(item,point,solid,glass,color){
  const {scene,origin,active:id}=item.value,f=scene.frame,p=products[id],plan=model(scene,id);
  const world=([x,y,z])=>point([origin[0]+x,origin[1]+z,y],item.row.storey);
  function face(q,hex,batch=solid){
    const [a,b,c,d]=q.map(world),rgb=color(hex);
    batch.xyz.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<6;i++)batch.rgb.push(...rgb);
  }
  function frameLine(a,b,c,d,w){
    const r=(x,y)=>mix(x,y,min(.38,w/max(.01,length(x,y))));
    face([a,b,r(b,c),r(a,d)],p.ink);
  }
  let n=0;
  for(const cell of plan.panels){
    for(const {q,first,last} of facets(plan,f,cell)){
      const [a,b,c,d]=q,w=(id==="sg"?16:p.sight)/2;
      if(cell.metal)face(q,id==="metal"?"#c5c6c4":"#8597a6");
      else face(q,p.glass,glass);
      // A triangle has one repeated corner. Use the other vertex for the border.
      const rail=(a,b,c,d,width)=>{
        if(length(a,b)<.01)return;
        frameLine(a,b,length(b,c)<.01?d:c,length(a,d)<.01?c:d,width);
      };
      rail(a,b,c,d,w);rail(c,d,a,b,w);
      if(first)rail(d,a,b,c,w);
      if(last)rail(b,c,d,a,w);
    }
    if(++n%48===0)yield;
  }
  for(let i=0;i<f.courts.length;i++)for(const band of returns(plan,f,i)){
    face(band.floor,"#687e8b");face(band.roof,"#687e8b");
    if(++n%96===0)yield;
  }
  // 03's roof cover is normally emitted together with its default glass.
  // Its underside and top are retained independently of the selected façade.
  const up=a=>[a[0],a[1]+200,a[2]];
  for(const q of f.roof){
    face(q,"#b2bfc7");face(q.map(up),"#d4dde1");
    for(let i=0;i<4;i++){
      const a=q[i],b=q[(i+1)%4];
      face([a,b,up(b),up(a)],"#617686");
    }
  }
  if(plan.s.screen){
    const {a,b,h}=f.screen,W=length(a,b),cols=min(256,ceil(W/240)),rows=ceil(h/240);
    const at=(u,v)=>[a[0]+(b[0]-a[0])*u,200+h*v,a[1]+(b[1]-a[1])*u];
    const line=(x,y,X,Y)=>face([at(x,y),at(X,y),at(X,Y),at(x,Y)],"#355674");
    const fill=1-Math.sqrt(root.VPFacadeShells.catalog.mono1601.porosity);
    for(let i=0;i<cols;i++)line(i/cols,0,(i+fill)/cols,1);
    for(let i=0;i<rows;i++)line(0,i/rows,1,(i+fill)/rows);
  }
}
root.VPFacadeCurves={ids,products,snapshot,report,validate,matches,model,geometry,facets,returns,helix,seam,surface};
})(globalThis);
