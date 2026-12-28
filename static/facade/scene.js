// Static orthographic study. Redraw only on user actions, no second scene loop.
// Keep a depth buffer for courtyards, overhangs and the actual recipe members.
(function(root){
"use strict";
function raster(canvas, angle, meshes, up=.42){
  const W=canvas.width,H=canvas.height,ctx=canvas.getContext("2d");
  const frame=ctx.createImageData(W,H),depth=new Float32Array(W*H).fill(-Infinity);
  const hits=new Int32Array(W*H);
  const c=Math.cos(angle),s=Math.sin(angle),front=Math.sqrt(1-up*up);
  const transform=([x,y,z])=>[x*c-z*s,(x*s+z*c)*up-y*front,(x*s+z*c)*front+y*up];
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const mesh of meshes)for(const vertex of mesh.vertices){
    const [x,y]=transform(vertex);
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
  }
  const scale=Math.min(W/(x1-x0),H/(y1-y0))*.92;
  const project=p=>{
    const [x,y,d]=transform(p);
    return [(x-(x0+x1)/2)*scale+W/2,(y-(y0+y1)/2)*scale+H/2,d];
  };
  // Convex planar polygons. Interpolate depth along both scan-line boundaries.
  function polygon(vertices,color,shade,id=0,bias=0){
    const pts=vertices.map(project);
    let first=H,last=0;
    for(const [,y] of pts){first=Math.min(first,y);last=Math.max(last,y)}
    const red=(color>>16)*shade,green=((color>>8)&255)*shade,blue=(color&255)*shade;
    for(let y=Math.max(0,Math.ceil(first));y<last&&y<H;y++){
      let l=Infinity,r=-Infinity,a=0,b=0;
      for(let j=0;j<pts.length;j++){
        const p=pts[j],q=pts[(j+1)%pts.length];
        if((p[1]>y)===(q[1]>y))continue;
        const t=(y-p[1])/(q[1]-p[1]),x=p[0]+t*(q[0]-p[0]),z=p[2]+t*(q[2]-p[2]);
        if(x<l){l=x;a=z}
        if(x>r){r=x;b=z}
      }
      const step=(b-a)/(r-l);
      for(let x=Math.max(0,Math.ceil(l));x<r&&x<W;x++){
        const k=y*W+x,z=a+(x-l)*step+bias;
        if(depth[k]>z)continue;
        hits[k]=id;depth[k]=z;
        const i=k*4;
        frame.data[i]=red;frame.data[i+1]=green;frame.data[i+2]=blue;frame.data[i+3]=255;
      }
    }
  }
  return {polygon,scale,finish(pick){
    ctx.putImageData(frame,0,0);
    canvas.onclick=e=>{
      const r=canvas.getBoundingClientRect();
      const id=hits[Math.floor((e.clientY-r.top)*H/r.height)*W+Math.floor((e.clientX-r.left)*W/r.width)];
      if(id>0)pick(id-1);
    };
  }};
}

function draw(canvas,meshes,angle,response,variant,pick){
  const {polygon,scale,finish}=raster(canvas,angle,meshes);
  for(const m of meshes){
    for(const face of m.faces){
      const pts=face.map(i=>m.vertices[i]);
      const [a,b,c]=pts,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
      const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
      const light=Math.abs((nx*.28+ny*.85+nz*.44)/Math.hypot(nx,ny,nz));
      const color=m.role==="roof"?0xd4dddf:m.role==="slab"?0xbdc9cc:m.role==="column"?0x677e89:0x506675;
      polygon(pts,color,.63+light*.43);
    }
  }
  if(variant)variant.zones.forEach((zone,i)=>{
    const face=response.faces[i];
    const [nx,,nz]=face.normal, [ox,oy,oz]=face.outerMm[3];
    if(nx*Math.sin(angle)+nz*Math.cos(angle)<.00001)return;
    const light=.84+.15*Math.cos(angle+.8)*nz-.15*Math.sin(angle+.8)*nx;
    const point=(u,h)=>[ox+u*nz,oy+h,oz-u*nx];
    const rect=([x,y,w,h],color,inset=0,bias=2,shade=1)=>{
      if(w<=2*inset||h<=2*inset)return;
      const l=x+inset,r=x+w-inset,b=y+inset,t=y+h-inset;
      polygon([point(l,b),point(r,b),point(r,t),point(l,t)],color,light*shade,i+1,bias);
    };
    const wall=variant.id==="A";
    const base=wall?0x837f78:variant.product.timber?0x805439:0x243b4c;
    if(!zone.amounts.freeM2)rect([0,0,zone.widthMm,zone.heightMm],base);
    else for(const f of zone.fields)if(f.kind!=="F08")rect(f.rectMm,base);
    const swatch=wall?parseInt(variant.product.swatch.slice(1),16):0;
    for(const [j,panel] of (zone.panelsMm||[]).entries()){
      // Keep joints legible at thumbnail resolution.
      rect(panel,swatch,Math.max(0,.62/scale-5),3,1-.022*(j%3));
    }
    const sight=wall?0:variant.product.sightMm;
    for(const f of zone.fields){
      const [x,y,w,h]=f.rectMm;
      if(f.kind==="F08"||f.kind==="F01"&&wall)continue;
      if(wall)rect(f.rectMm,0x354651,0,4);
      const inset=wall?68:sight/2;
      if(f.kind==="F01")rect(f.rectMm,0x526d7f,inset,4);
      else {
        const open=f.kind==="F04",border=inset+(open?60:0);
        if(f.locked)rect(f.rectMm,0xffdb63,inset,4.5);
        rect(f.rectMm,open?0x5297a6:0x91c4d6,border,5,1-.04*(Math.floor(x/1000)%3));
        if(w>2*border&&h>2*border)
          rect([x+border,y+border,w-2*border,(h-2*border)*.4],open?0x418294:0x7ab0c6,0,6);
      }
    }
    if(response.entry?.faceId===zone.faceId)rect(response.entry.rectMm,0xf5a041,0,7);
    for(const problem of zone.issues){
      const w=Math.min(230,zone.widthMm),h=Math.min(230,zone.heightMm);
      const y=problem.yMm??(problem.end==="head"?zone.heightMm:0);
      rect([Math.max(0,Math.min(problem.xMm-w/2,zone.widthMm-w)),
        Math.max(0,Math.min(y-h/2,zone.heightMm-h)),w,h],0xe33653,0,8);
    }
  });
  finish(pick);
}
function corners([x,y,z,w,h,d],shift=0){
  return Array.from({length:8},(_,i)=>[x+(i&1?w:0),y+(i&2?h:0),z+shift+(i&4?d:0)]);
}

// Both systems share a camera and bounding box. Displace only the display vertices.
function boxes(canvas,bounds,variant,step,angle,selected,pick){
  const {polygon,finish}=raster(canvas,angle,[{vertices:corners(bounds)}],.24);
  const byKey=new Map(variant.layers.map(l=>[l.key,l]));
  const faces=[
    [[0,2,6,4],.72],[[1,3,7,5],.75],[[0,1,5,4],.60],
    [[2,3,7,6],1.12],[[0,1,3,2],.93],[[4,5,7,6],1]
  ];
  for(const [i,p] of variant.parts.entries()){
    const layer=byKey.get(p.role);
    const vertices=corners(p.boxMm,step*layer.step);
    const color=i===selected?0xf69a33:parseInt(layer.color.slice(1),16);
    for(const [face,light] of faces)polygon(face.map(k=>vertices[k]),color,light,i+1);
  }
  finish(pick);
}
root.VPFacadeScene={draw,boxes};
})(globalThis);
