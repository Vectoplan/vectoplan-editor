// 05.7 · The hall uses its actual structural axes and roof profile. A single
// storey extrusion of the plot would lose both the gables and the gate reserve.
(function(root){
"use strict";
const original=["ks","spa","cassette","sheet","generic"];
const ids=["ks","spa","fp","promisol","cassette","sheet","generic"];
// A confirmed hall/1 has five fixed snapshots. Add the new systems only on confirmation.
const idsFor=scene=>scene.catalog==="hall/2"?ids:original;
const round=n=>Math.round(n*100)/100;
function form(r){
  const p=r.params||{};
  return [r.kind,r.pattern,r.path,r.depth,r.count,r.rise,r.grid,r.system,r.roofSystem,r.partyEdges||[],
    r.ring,p.wingDepth,p.wingSystem,p.axisShift,p.gateOffset,p.gateWidth,p.gateHeight];
}
function matches(scene,r){
  return !!r&&r.kind==="hall"&&!r.volumes&&JSON.stringify(scene.form)===JSON.stringify(form(r));
}
function snapshot(proposal,index){
  const row=proposal.variant.buildings[index],base=proposal.recipe;
  const recipe={...base,ring:row.ring,path:row.path,depth:row.depth,partyEdges:row.partyEdges||[],
    params:{...base.params},stage:"technical"};
  delete recipe.params.facade;
  if(recipe.volumes)throw Error("Für den Hallenvergleich ist das unveränderte Hallenmuster erforderlich.");
  const {metrics:m,zones,parts}=root.VPRecipes.build(recipe);
  const solid=root.VPRecipes.forms(recipe).parts.find(o=>o.key==="hall").body;
  const [a,b]=recipe.path,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const u=[dx/l,dz/l],v=[-u[1],u[0]],depth=recipe.depth,split=round(m.span+600);
  const local=(p,dir)=>(p[0]-a[0])*dir[0]+(p[1]-a[1])*dir[1];
  const flip=local(zones.find(o=>o.key==="gate").ring[0],v)>0;
  const inward=flip?v.map(n=>-n):v,origin=a.map((n,k)=>n-inward[k]*depth/2);
  const vertices=solid.mesh_mm.vertices;
  const roof=vertices.slice(2,vertices.length/2).reverse().map(([x,y,z])=>
    [round(local([x,z],inward)+depth/2),round(y+solid.preview_base_mm)]);
  roof[0][0]=0;roof.at(-1)[0]=split;
  const closed=recipe.partyEdges.map(i=>{
    const p=row.ring[i].map((n,k)=>(n+row.ring[(i+1)%4][k])/2);
    return local(p,u)<3?"left":local(p,u)>l-3?"right":"rear";
  });
  const frame={length:round(l),depth,split,rise:recipe.rise,axes:m.axes,
    column:parts.find(p=>p.key==="frame-0-left").member.width,clear:m.clearHeight,
    gate:[round(m.gateOffset-m.gateWidth/2),150,m.gateWidth,round(m.gateHeight-150)],roof,closed};
  return {frame,origin,u,inward,parts,form:form(recipe)};
}
function obstacles(frame,service){
  if(!service.enabled)return [];
  const [x,y,w,h]=frame.gate,base=y+h+service.height;
  return [{id:"Leitung",box:[x,base,service.depth,x+w,base+180,service.depth+180]}];
}
// Check the actual recipe members as well as the service reservations in the solver.
function checkMembers(snap,variant){
  const zones=[variant.run,...variant.guides].map(([x,y,z,X,Y,Z],i)=>({
    key:i?"Führung":"Torlauf",label:i?"Führung":"Torlauf",base:y,top:Y,keepClear:true,
    ring:[[x,z],[X,z],[X,Z],[x,Z]].map(([a,b])=>snap.origin.map((o,k)=>o+a*snap.u[k]+b*snap.inward[k]))
  }));
  const hit=root.VPRecipes.clashes(snap.parts,zones)[0];
  if(hit){
    variant.blocked=true;variant.amounts=null;
    variant.issues.push({code:"MEMBER",zone:"track",blocking:true,message:hit.message});
  }
}
function record(snap,result,active,service){
  const {frame,u,inward,origin}=snap,basis=result.designBasis;
  const scene={version:1,type:"hall",basis,form:snap.form,frame,u,inward,faces:[],sight:result.office.sightMm,
    catalog:result.catalog,girt:result.girtDepthMm,grille:result.grille,office:result.office};
  const settings={};
  for(const v of result.variants){
    settings[v.id]={...v.settings};
    const {outerMm,moduleMm}=v.product;
    scene[v.id]={product:{...v.product,pitch:outerMm||moduleMm},blocked:v.blocked,door:v.door,light:v.light};
    if(!v.blocked)Object.assign(scene[v.id],{edges:v.edges,courses:v.courses,rails:v.rails,run:v.run,
      band:v.band,vent:v.vent});
  }
  return {basis,origin,scene,active,settings,service:{...service}};
}
function validate(value,check){
  const {scene,active}=value,{u,inward,frame:f}=scene;
  const range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
  const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>range(v,-150000,150000));
  const color=s=>typeof s==="string"&&/^#[a-f0-9]{6}$/i.test(s);
  const savedIds=idsFor(scene);
  check(scene.type==="hall"&&scene.version===1&&[undefined,"hall/1","hall/2"].includes(scene.catalog)&&
    savedIds.includes(active)&&!scene[active].blocked&&
    scene.faces?.length===0&&vector(u,2)&&vector(inward,2)&&Math.abs(Math.hypot(...u)-1)<1e-6&&
    Math.abs(Math.hypot(...inward)-1)<1e-6&&Math.abs(u[0]*inward[0]+u[1]*inward[1])<1e-6&&
    range(f.length,17998,100000)&&range(f.depth,11998,100000)&&range(f.rise,3000,8000)&&
    range(f.split,6000,f.depth-3600)&&vector(f.gate,4)&&range(scene.sight,10,200)&&range(scene.girt,10,200)&&
    range(scene.grille.pitchMm,20,200)&&range(scene.grille.depthMm,10,300)&&
    Array.isArray(f.closed)&&f.closed.every(s=>["left","right","rear"].includes(s))&&
    Array.isArray(f.roof)&&f.roof.length>=2&&f.roof.length<=9&&
    f.roof.every((p,i)=>vector(p,2)&&p[0]>=0&&p[0]<=f.split&&(!i||p[0]>f.roof[i-1][0])&&
      range(p[1],2500,2*f.rise))&&Array.isArray(f.axes)&&f.axes.length>=3&&f.axes.length<=42&&
    f.axes.every(n=>range(n,0,f.length)));
  for(const id of savedIds){
    const v=scene[id],p=v.product;
    check(typeof v.blocked==="boolean"&&color(p.swatch)&&typeof p.title==="string"&&p.title.length<=100&&
      typeof p.name==="string"&&p.name.length<=160&&range(p.depthMm,1,500)&&range(p.pitch,300,3000));
    if(v.blocked)continue;
    if(scene.catalog==="hall/2"){
      const ys=v.courses,horizontal=value.settings[id].orientation==="horizontal";
      check(Array.isArray(ys)&&ys.length<=22&&v.edges[0]===0);
      if(horizontal){
        const top=v.band?v.band[1]:f.roof[0][1]-120;
        check(ys.length>=2&&ys[0]===150&&Math.abs(ys.at(-1)-top)<.001&&
          ys.every((y,i)=>range(y,150,16000)&&(!i||y>ys[i-1]&&y-ys[i-1]<=p.pitch+.001))&&
          v.edges.slice(1,-1).every(x=>f.axes.includes(x)));
      }else check(!ys.length);
    }
    check(vector(v.run,6)&&typeof v.door.glazed==="boolean"&&range(v.door.depthMm,10,200)&&
      (!v.door.glazed||[750,1500].includes(v.door.baseMm))&&
      (!v.band||vector(v.band,4)&&range(v.light.moduleMm,200,1000)&&color(v.light.swatch)&&range(v.light.depthMm,5,200))&&
      (!v.vent||vector(v.vent,4))&&Array.isArray(v.edges)&&v.edges.length>=2&&v.edges.length<=130&&
      v.edges.every((x,i)=>range(x,0,f.length)&&(!i||x>v.edges[i-1]))&&v.edges.at(-1)===f.length&&
      Array.isArray(v.rails)&&v.rails.length<=120&&v.rails.every(r=>vector(r,3)));
  }
}
// Preserve the chosen APU plinth. The remaining horizontal divisions are illustrative.
function* sections(door,height){
  const plinth=door.glazed?door.baseMm:height;
  for(const [offset,h,glazed] of [[0,plinth,false],[plinth,height-plinth,true]]){
    const n=Math.round(h/500);
    for(let i=0;i<n;i++)yield [offset+i*h/n,h/n,glazed];
  }
}
function* strips(width,bottom,top,cuts){
  const xs=[...new Set([0,width,...cuts.flatMap(([x,,w])=>[x,x+w])])].sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i];
    let y=bottom;
    for(const [x,z,w,h] of cuts){
      if(x>=b||x+w<=a)continue;
      if(z>y)yield [a,y,b-a,z-y];
      y=Math.max(y,z+h);
    }
    if(y<top)yield [a,y,b-a,top-y];
  }
}
// Draw in local millimetres. Solid and glass batches share the project lifecycle.
function* geometry(item,point,solid,glass,color){
  const {scene,active,origin}=item.value,{frame:f,u,inward}=scene;
  const v=scene[active],p=v.product,depth=p.depthMm,L=f.length,D=f.depth,S=f.split,H=f.rise*2;
  const at=([x,y,z])=>point([origin[0]+x*u[0]+z*inward[0],origin[1]+x*u[1]+z*inward[1],y],item.row.storey);
  const base=at([0,0,0]),axes=[[1000,0,0],[0,1000,0],[0,0,1000]].map(a=>at(a).map((n,k)=>(n-base[k])/1000));
  const vertex=([x,y,z])=>base.map((n,k)=>n+x*axes[0][k]+y*axes[1][k]+z*axes[2][k]);
  const metal="#334956",trim="#c4cdd0",office="#77a8bd";
  function quad(a,b,c,d,hex,batch=solid){
    const rgb=color(hex),A=vertex(a),C=vertex(c);
    batch.xyz.push(...A,...vertex(b),...C,...A,...C,...vertex(d));
    for(let i=0;i<6;i++)batch.rgb.push(...rgb);
  }
  function face(x,y,w,h,z,hex,batch){
    if(w>0&&h>0)quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],hex,batch);
  }
  function box(x,y,z,X,Y,Z,hex){
    face(x,y,X-x,Y-y,z,hex);face(x,y,X-x,Y-y,Z,hex);
    for(const a of [x,X])quad([a,y,z],[a,Y,z],[a,Y,Z],[a,y,Z],hex);
    for(const b of [y,Y])quad([x,b,z],[X,b,z],[X,b,Z],[x,b,Z],hex);
  }
  const [gx,gy,gw,gh]=f.gate,head=gy+gh,high=f.roof[0][1]-120;
  const cuts=[f.gate,v.band,v.vent].filter(Boolean).sort((a,b)=>a[1]-b[1]);
  for(const [x,y,w,h] of strips(L,150,high,cuts)){
    face(x,y,w,h,0,p.swatch);
    face(x,y,w,h,depth,p.swatch);
    const horizontal=v.courses?.length>0;
    for(const a of v.edges)if(a>=x&&a<x+w)
      face(a,y,Math.min(horizontal?42:14,x+w-a),h,-2,metal);
    if(horizontal)for(const b of v.courses.slice(1,-1))if(b>=y&&b<y+h)
      face(x,b,w,Math.min(18,y+h-b),-3,metal);
  }
  face(0,0,L,150,0,"#a8b1b6");
  for(const [a,y,b] of v.rails)box(a,y-32,depth,b,y+32,depth+scene.girt,metal);
  for(const [x,y,w,h] of cuts){
    for(const a of [x,x+w])quad([a,y,0],[a,y+h,0],[a,y+h,depth],[a,y,depth],trim);
    for(const b of [y,y+h])quad([x,b,0],[x+w,b,0],[x+w,b,depth],[x,b,depth],trim);
  }
  for(const a of [gx-100,gx+gw])box(a,gy,-25,a+100,head,depth,metal);
  box(gx-100,head,-25,gx+gw+100,head+140,depth,metal);
  const track=v.run[2],blade=track-v.door.depthMm;
  for(const [offset,t,glazed] of sections(v.door,gh)){
    const y=gy+offset;
    if(glazed){
      face(gx,y,gw,t,blade,office,glass);
      for(let j=1;j<4;j++)face(gx+gw*j/4-24,y,48,t,blade-5,metal);
    }else box(gx,y,blade,gx+gw,y+t,track,"#768b97");
    face(gx,y,gw,22,blade-5,metal);
  }
  for(const x of [gx-65,gx+gw+15]){
    const turn=v.run[4]-65;
    box(x,gy,track,x+50,turn,track+60,trim);
    box(x,turn,track,x+50,turn+65,v.run[5],trim);
  }
  if(v.band){
    const [,y,w,h]=v.band;
    const light=v.light;
    face(0,y,w,h,light.depthMm/2,light.swatch,glass);
    for(let x=0;x<w;x+=light.moduleMm)face(x,y,Math.min(18,w-x),h,0,trim);
    for(const b of [y,y+h-45])box(0,b,-5,w,b+45,light.depthMm,metal);
  }
  if(v.vent){
    const [x,y,w,h]=v.vent;
    face(x,y,w,h,scene.grille.depthMm,metal);
    for(let b=0;b+25<=h;b+=scene.grille.pitchMm)
      quad([x,y+b,0],[x+w,y+b,0],[x+w,y+b+25,scene.grille.depthMm/2],[x,y+b+25,scene.grille.depthMm/2],trim);
  }
  yield;
  for(let i=1;i<f.roof.length;i++){
    const [a,A]=f.roof[i-1],[b,B]=f.roof[i];
    quad([0,A,a],[L,A,a],[L,B,b],[0,B,b],"#b1bfc5");
    for(const z of [a,b])if(z===0||z===S){
      const h=z?B:A;face(0,h-120,L,120,z,metal);
    }
    for(const [x,side] of [[0,"left"],[L,"right"]]){
      if(f.closed.includes(side))continue;
      const X=x?x+2:-2;
      quad([x,0,a],[x,0,b],[x,150,b],[x,150,a],"#a8b1b6");
      quad([x,150,a],[x,150,b],[x,B-120,b],[x,A-120,a],p.swatch);
      quad([x,A-120,a],[x,A,a],[x,B,b],[x,B-120,b],trim);
      for(let z=Math.ceil(a/p.pitch)*p.pitch;z<b;z+=p.pitch){
        const y=A+(B-A)*(z-a)/(b-a)-120;
        const t=Math.min(z+12,b);
        quad([X,150,z],[X,150,t],[X,y,t],[X,y,z],metal);
      }
    }
  }
  // The office has its own continuous curtain wall and door, independent of the hall panel grid.
  function officeWall(length,plane){
    const n=Math.ceil(length/1500),step=length/n,s=scene.sight;
    for(let i=0;i<n;i++){
      const x=step*i;
      plane(x,0,s,H-200,metal);
      for(let k=0;k<2;k++){
        const y=k*f.rise,h=f.rise-(k?200:0);
        plane(x+s,y,step-s,450,metal);
        plane(x+s,y+450,step-s,h-450,office,glass);
      }
    }
    plane(length-s,0,s,H-200,metal);
    plane(0,H-250,length,50,metal);
  }
  if(!f.closed.includes("rear")){
    officeWall(L,(x,y,w,h,c,b)=>face(x,y,w,h,D,c,b));
    const x=(L-1800)/2;
    face(x,0,1800,2300,D+5,metal);face(x+70,50,1660,2180,D+10,"#507c90");
    face(x+875,0,50,2300,D+15,metal);
  }
  for(const [x,side] of [[0,"left"],[L,"right"]])if(!f.closed.includes(side))
    officeWall(D-S,(z,y,w,h,c,b)=>quad([x,y,S+z],[x,y+h,S+z],[x,y+h,S+z+w],[x,y,S+z+w],c,b));
  const back=f.roof.at(-1)[1];
  face(0,0,L,back,S,"#d1d9db");
  if(back<H)face(0,back,L,H-back,S,metal);
}
root.VPFacadeHall={ids,idsFor,matches,snapshot,obstacles,checkMembers,record,validate,geometry,sections};
})(globalThis);
