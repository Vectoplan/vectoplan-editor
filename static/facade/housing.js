// 05.6 · A single wall and opening inventory for both viewers and all finishes.
(function(root){
"use strict";
const ids=["existing","direct","classic","ventec","terca","brick","alpha","tectiva"];
const round=n=>Math.round(n*10000)/10000;
function inventory(body,origin){
  const plan=body?.automatic,spec=body?.storeys,ring=body?.free_points_mm,api=root.VPPlan;
  if(!spec||!api?.matches(plan,ring)||!Number.isInteger(spec.count)||spec.count<1||spec.count>120)
    throw Error("Grundriss und Wohnkontur passen nicht zusammen.");
  const openings=[],o=plan.options,levels=api.levels(plan,spec),wall=o.wall??365;
  const host=({steel:"H02",concrete:"H02",timber:"H03",precast:"H04"})[o.construction]||"H01";
  const middle=(a,b)=>a.map((v,k)=>round((v+b[k])/2-origin[k]));
  const partyMm=(o.partyEdges||[]).map(i=>middle(ring[i],ring[(i+1)%ring.length]));
  for(let i=0;i<spec.count;i++){
    const f=api.floor(plan,i);
    if(f.walls.some(w=>w.outside&&!w.rail&&(w.removed||w.offset||w.manualWidth&&w.manualWidth!==wall))||
      (f.options.wall??365)!==wall||["panels","timber","brick"].includes(f.options.cladding))
      throw Error("Versetzte, unterschiedlich starke oder bereits bekleidete Außenwände separat prüfen.");
    const finish=api.floorFinish(spec,i);
    for(const list of ["windows","doors"])f[list].forEach((raw,j)=>{
      const w=f.walls[raw.wall];
      if(!w?.outside||w.rail||raw.removed)return;
      const landing=raw.kind==="entry"&&i>0;
      if(landing&&f.mode!=="landing")return;
      const op=landing?{...raw,kind:"window",sill:raw.sill??900,height:raw.height??1250}:raw;
      const {bottom,top}=api.openingLevels(op,f.options,spec.rise,finish);
      const kind=op.leaves===0?"void":op.kind==="window"?"window":"door";
      const [x,z]=middle(op.a,op.b).map((v,k)=>round(v+ring[0][k]));
      openings.push([api.portalId(i,landing?"landingWindow":list.slice(0,-1),j),kind,levels[i],x,z,
        round(Math.hypot(op.b[0]-op.a[0],op.b[1]-op.a[1])),bottom,top-bottom]);
    });
  }
  // Exact source comparison. No mesh, duplicated floor plan or material from the host.
  const contours=Array.from({length:spec.count},(_,i)=>api.floor(plan,i).outline);
  const shaped=contours.some(f=>f.holes?.length||f!==contours[0]&&JSON.stringify(f)!==JSON.stringify(contours[0]));
  const source=JSON.stringify([ring,levels,wall,host,partyMm,openings,...(shaped?[contours]:[])]);
  return {host,partyMm,openings,source};
}
function request(body,buildingId,proposal,data){
  const originXZ=proposal.originXZ;
  const {levels,building}=root.VPDistrictMeasurement.fromWallPlan(buildingId,proposal.query.kind,body,{originXZ});
  const {source,...residential}=inventory(body,originXZ);
  const measured=root.VPFacade.fromMeasurement({levels,buildings:[building]},data.baseRevision,data.runId);
  measured.frame.originXZMm=originXZ;
  measured.model.parts.push(...data.model.parts.filter(p=>p.buildingId!==buildingId));
  return {source,query:{...measured,operation:"residential",residential:{...residential,buildingId}}};
}
function record(result,source,active,focus){
  const basis=result.designBasis,scene={version:1,type:"residential",source,basis,
    partId:result.inventory?.partId,faces:[]};
  const insulation={};
  for(const {product:p,amounts:a,id} of result.variants){
    const {name,title,pattern,moduleMm,swatch,revision,depthMm}=p;
    scene[id]={product:{name,title,pattern,moduleMm,swatch,revision,depthMm},extra:a.sillExtensionMm};
    if(p.insulationMm!=null)insulation[id]=p.insulationMm;
  }
  scene.faces=result.faces.map(f=>({...(scene.partId&&{id:f.id,levelId:f.level,portalIds:f.openings.map(op=>op.id)}),
    base:f.base,size:[f.width,f.height],ends:f.ends,
    cuts:f.openings.map(op=>[...op.rectMm,op.hasSill])}));
  return {basis,scene,active,focus,origin:result.frame.originXZMm,insulation,
    availableMm:result.availableMm,projectionMm:result.projectionMm};
}
function matches(value,body){
  try{return value.scene.source===inventory(body,value.origin).source}
  catch{return false}
}
function validate(value,check){
  const {scene,availableMm,projectionMm}=value;
  const range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
  check(scene.version===1&&scene.type==="residential"&&typeof scene.source==="string"&&
    ids.includes(value.active)&&range(availableMm,0,1000)&&range(projectionMm,0,300)&&
    Array.isArray(scene.faces)&&scene.faces.length&&scene.faces.length<=2301);
  for(const id of ids){
    const {product:p,extra}=scene[id];
    check(typeof p.name==="string"&&p.name.length<=160&&typeof p.title==="string"&&p.title.length<=100&&
      /^#[a-f0-9]{6}$/i.test(p.swatch)&&range(p.depthMm,0,800)&&range(extra,0,1100)&&
      ["plain","grid","bond"].includes(p.pattern)&&(p.pattern==="plain"||
        Array.isArray(p.moduleMm)&&p.moduleMm.length===2&&p.moduleMm.every(n=>range(n,50,10000))));
  }
  let cuts=0;
  const faces=new Set(),portals=new Set();
  for(const face of scene.faces){
    if(scene.partId){
      check(face.id&&face.levelId&&!faces.has(face.id)&&face.portalIds.length===face.cuts.length);
      faces.add(face.id);
      for(const id of face.portalIds){
        check(id&&!portals.has(id));
        portals.add(id);
      }
    }
    const [x,y,z,nx,nz]=face.base,[w,h]=face.size;
    check([x,y,z].every(n=>range(n,-1e9,1e9))&&[nx,nz].every(Number.isFinite)&&
      Math.abs(Math.hypot(nx,nz)-1)<.00001&&range(w,.001,1e6)&&range(h,1,120000)&&
      Array.isArray(face.ends)&&face.ends.length===2&&face.ends.every(b=>typeof b==="boolean")&&
      Array.isArray(face.cuts)&&(cuts+=face.cuts.length)<=2048);
    for(const [a,b,c,d,s] of face.cuts)
      check(range(a,0,w)&&range(b,0,h)&&range(c,1,w-a+.001)&&range(d,1,h-b+.001)&&typeof s==="boolean");
  }
}
// Partition at opening jambs, then draw only the remaining vertical intervals.
function* strips(face,depth){
  const [w,h]=face.size;
  const bounds=new Set([face.ends[0]?-depth:0,w+(face.ends[1]?depth:0)]);
  const cuts=face.cuts.slice().sort((a,b)=>a[1]-b[1]);
  for(const [x,,width] of cuts){bounds.add(x);bounds.add(x+width)}
  const xs=[...bounds].sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){
    const x=xs[i-1],right=xs[i];
    let bottom=0;
    for(const [a,b,c,d] of cuts){
      if(a>=right||a+c<=x)continue;
      if(b>bottom)yield [x,bottom,right-x,b-bottom];
      bottom=Math.max(bottom,b+d);
    }
    if(h>bottom)yield [x,bottom,right-x,h-bottom];
  }
}
// One small repeating mask per active building. Mipmaps keep distant joints
// stable, and the number of triangles depends only on the opening cuts.
function joints(T,p){
  if(p.pattern==="plain")return null;
  const bond=p.pattern==="bond",pitch=bond?[250,2000/12]:p.moduleMm;
  const size=256,canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,size,size);
  ctx.fillStyle=bond?"#646464":"#404040";
  const lineX=Math.max(1,Math.round(size*10/pitch[0]));
  const lineY=Math.max(1,Math.round(size*(bond?1000/12-71:10)/pitch[1]));
  ctx.fillRect(0,0,size,lineY);
  ctx.fillRect(0,0,lineX,bond?size/2:size);
  if(bond){
    ctx.fillRect(0,size/2,size,lineY);
    ctx.fillRect(size/2,size/2,lineX,size/2);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.flipY=false;
  return {map,pitch};
}
function* skin(face,value,plane,reveal,quad,vertex){
  const {product:p,extra}=value.scene[value.active],depth=p.depthMm;
  if(!depth)return;
  const [width,height]=face.size;
  const left=face.ends[0]?-depth:0,right=width+(face.ends[1]?depth:0);
  // Close the addition against the wall, including the returns at party walls.
  for(const z of [0,height])
    quad(vertex(0,z,0),vertex(width,z,0),vertex(right,z,depth),vertex(left,z,depth),p.swatch);
  for(const x of [left,right])if(x===0||x===width)
    quad(vertex(x,0,0),vertex(x,height,0),vertex(x,height,depth),vertex(x,0,depth),p.swatch);
  let n=0;
  for(const [x,y,w,h] of strips(face,depth)){
    plane(x,y,w,h,depth,p.swatch,undefined,true);
    if(++n%32===0)yield;
  }
  for(const [x,y,w,h,sill] of face.cuts){
    reveal(x,y,w,h,depth,0,p.swatch);
    if(!sill||!extra)continue;
    const back=Math.min(80,value.availableMm),front=value.availableMm+extra,top=y-42;
    quad(vertex(x,top,back),vertex(x+w,top,back),vertex(x+w,top,front),vertex(x,top,front),"#8c9daa");
    plane(x,top-16,w,16,front,"#607584");
  }
}
// Use the exposed edges of the actual roof infill. They already follow
// ridge direction, split roof planes and the underside of the rafters.
// Coordinates in the roof assembly are [plan X, plan Z, height] in mm.
function gableSkin(face,value,blocks,quad,vertex,pitch){
  const [x,y,z,nx,nz]=face.base,[width,height]=face.size;
  const {depthMm:d,swatch}=value.scene[value.active].product;
  const local=([a,b,h])=>{
    const u=a-value.origin[0]-x,v=b-value.origin[1]-z;
    return [u*nz-v*nx,h,u*nx+v*nz];
  };
  for(const block of blocks){
    const edge=block.top.map(local);
    for(let i=0;i<edge.length;i++){
      let a=edge[i],b=edge[(i+1)%edge.length];
      // Only the external side of this face. Party walls have no face.
      if(Math.abs(a[2])>2||Math.abs(b[2])>2||Math.max(a[1],b[1])<1)continue;
      if(a[0]>b[0])[a,b]=[b,a];
      if(b[0]-a[0]<1||a[0]<-3||b[0]>width+3)continue;
      const lo=Math.max(0,a[0]),hi=Math.min(width,b[0]);
      const front=(u,h)=>vertex(u,height+h,d);
      const left=front(lo,a[1]),right=front(hi,b[1]);
      let uv;
      if(pitch){
        const l=lo/pitch[0],r=hi/pitch[0],base=(y+height)/pitch[1];
        const lh=base+a[1]/pitch[1],rh=base+b[1]/pitch[1];
        uv=[l,base,r,base,r,rh,l,base,r,rh,l,lh];
      }
      quad(front(lo,0),front(hi,0),right,left,swatch,undefined,uv);
      quad(left,right,vertex(hi,height+b[1],0),vertex(lo,height+a[1],0),swatch);
    }
  }
}
root.VPFacadeHousing={ids,inventory,request,record,matches,validate,strips,skin,joints,gableSkin};
})(globalThis);
