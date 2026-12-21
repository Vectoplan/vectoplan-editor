import * as THREE from "three";
import type {StairToolParameters} from "./quick_settings";

type Point = readonly [number, number];
type Slab = {ring: Point[]; top: number};
export function stairLayout(zone: readonly Point[], parameters: StairToolParameters) {
  const {stairType:type, startSide, endSide, widthMm, treadCount:n, heightMm, strideMm} = parameters;
  if (zone.length < 3 || ![heightMm,strideMm,widthMm,n].every(Number.isFinite) || !Number.isInteger(n)
    || n<3 || n>64 || widthMm<300 || widthMm>5000 || heightMm<300 || heightMm>12000)
    throw Error("Abmessungen der Treppe prüfen.");
  const height=heightMm/1000, rise=height/(n+1), going=strideMm/1000-2*rise, w=widthMm/1000;
  if (going<.08 || going>1.2) throw Error("Schrittmaß und Anzahl der Auftritte passen nicht zur Höhe.");
  const xs=zone.map(p=>p[0]), zs=zone.map(p=>p[1]);
  const cx=(Math.min(...xs)+Math.max(...xs))/2, cz=(Math.min(...zs)+Math.max(...zs))/2;
  const azimuth={bottom:0,right:1,top:2,left:3};
  const angle=azimuth[startSide]*Math.PI/2, sign=(azimuth[endSide]-azimuth[startSide]+4)%4===3?-1:1;
  const slabs:Slab[]=[];
  const add=(ring:Point[])=>slabs.push({ring,top:rise*(slabs.length+1)});
  const box=(x:number,y:number,dx:number,dy:number)=>add([[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]]);
  const bend=(x:number,y:number,r:number,arc:number,count:number)=>{
    for(let i=0;i<count;i++){
      const corner=(j:number,d:number):Point=>[x-d*Math.cos(arc*j/count),y+d*Math.sin(arc*j/count)];
      add([corner(i,r),corner(i,r+w),corner(i+1,r+w),corner(i+1,r)]);
    }
  };
  if(type==="straight"){
    for(let i=0;i<n;i++)box(0,i*going,w,going);
  }else if(type==="straight_landing"||type==="l_landing"){
    const k=Math.floor(n/2),y=k*going;
    for(let i=0;i<k;i++)box(0,i*going,w,going);
    box(0,y,w,w);
    for(let i=0;i<n-k-1;i++){
      if(type==="l_landing")box(w+i*going,y,going,w);
      else box(0,y+w+i*going,w,going);
    }
  }else if(type==="three_u"){
    if(n<5)throw Error("Drei Läufe erfordern mindestens fünf Auftritte.");
    const k=Math.floor((n-2)/3),j=n-2-2*k,y=k*going;
    for(let i=0;i<k;i++)box(0,i*going,w,going);
    box(0,y,w,w);
    for(let i=0;i<j;i++)box(w+i*going,y,going,w);
    box(w+j*going,y,w,w);
    for(let i=0;i<k;i++)box(w+j*going,y-(i+1)*going,w,going);
  }else if(type==="split_t"||type==="split_e"||type==="merge_t"||type==="merge_e"){
    const tee=type.endsWith("_t"),k=Math.floor(n/2),y=k*going,g=w+.15;
    for(let i=0;i<k;i++)box(0,i*going,w,going);
    box(tee?0:-g,y,tee?w:2*g+w,w);
    for(const side of [-1,1])for(let i=0;i<n-k-1;i++){
      if(tee)box(side===1?w+i*going:-(i+1)*going,y,going,w);
      else box(side*g,y-(i+1)*going,w,going);
      slabs[slabs.length-1]!.top=(k+2+i)*rise;
    }
    if(type.startsWith("merge"))for(const s of slabs)s.top=height-s.top;
  }else if(type==="spiral"){
    const radius=Math.max(.08,going*Math.max(10,Math.min(18,n))/(2*Math.PI)-w*.55);
    bend(radius+w,0,radius,n*going/(radius+.55*w),n);
  }else{
    const quarter=type==="quarter_turn",arc=quarter?Math.PI/2:Math.PI;
    const turn=type==="u_shaped"?1:Math.max(2,Math.round((.1+w/2)*arc/going));
    if(n<turn+2)throw Error("Für die Wende sind mehr Auftritte erforderlich.");
    const first=Math.floor((n-turn)/2), y=first*going;
    for(let i=0;i<first;i++)box(0,i*going,w,going);
    if(type==="u_shaped")box(0,y,2*w+.2,w);
    else bend(w+.1,y,.1,arc,turn);
    for(let i=0;i<n-first-turn;i++){
      if(quarter)box(w+.1+i*going,y+.1,going,w);
      else box(w+.2,y-(i+1)*going,w,going);
    }
  }
  const points=slabs.flatMap(s=>s.ring);
  const mid=(k:0|1)=>(Math.min(...points.map(p=>p[k]))+Math.max(...points.map(p=>p[k])))/2;
  const a=mid(0),b=mid(1);
  function inside([x,z]:Point){
    let inZone=false;
    for(let i=0;i<zone.length;i++){
      const [u,v]=zone[i]!, [s,t]=zone[(i+1)%zone.length]!;
      if(Math.abs((x-u)*(t-v)-(z-v)*(s-u))<1e-7 && (x-u)*(x-s)<=1e-7 && (z-v)*(z-t)<=1e-7)return true;
      if((v>z)!==(t>z)&&x<u+(s-u)*(z-v)/(t-v))inZone=!inZone;
    }
    return inZone;
  }
  for(const slab of slabs){
    slab.ring=slab.ring.map(([x,z])=>[cx+sign*(x-a)*Math.cos(angle)-(z-b)*Math.sin(angle),
      cz-sign*(x-a)*Math.sin(angle)-(z-b)*Math.cos(angle)]);
    if(parameters.direction==="down")slab.top=height-slab.top;
    if(slab.ring.some((p,i)=>{
      const q=slab.ring[(i+1)%4]!;
      return !inside(p)||!inside([(p[0]+q[0])/2,(p[1]+q[1])/2]);
    }))throw Error("Lauf passt nicht in die Fläche. Antritt, Typ oder Maße anpassen.");
  }
  // Each plan tread is one pickable step, even with separate treads, risers and supports.
  const parts:(Slab & {thickness:number})[]=[];
  const style=parameters.construction||"solid";
  for(const s of slabs){
    const thickness=style==="solid"?rise:Math.min(rise*.42,style==="glass"?.032:.055);
    parts.push({...s,thickness});
    if(style==="solid")continue;
    const r=s.ring;
    const len=(i:number,j:number)=>Math.hypot(r[i]![0]-r[j]![0],r[i]![1]-r[j]![1]);
    const start=len(0,1)>=len(1,2)?0:1;
    const pt=(i:number,t:number):Point=>{
      const a=r[(start+i)%4]!,b=r[(start+(i===0?1:2))%4]!;
      return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    };
    const strip=(a:number,b:number,top:number,depth:number)=>{
      parts.push({ring:[pt(0,a),pt(0,b),pt(3,b),pt(3,a)],top,thickness:depth});
    };
    const side=style.includes("stringer"),inset=side?0:.16;
    if(style!=="folded"){
      for(const x of [inset,.92-inset])strip(x,x+.08,s.top+(side?.065:-thickness),rise+(side?.11:.055));
    }
    if(style.startsWith("closed")||style==="folded"){
      const edge=(t:number):Point=>{
        const a=pt(0,t),b=pt(3,t);
        return [.88*a[0]+.12*b[0],.88*a[1]+.12*b[1]];
      };
      parts.push({ring:[pt(0,0),pt(0,1),edge(1),edge(0)],top:s.top-thickness,thickness:rise});
    }
  }
  return {slabs,parts,going,rise,height};
}

// One bounded mesh, shared by the draft and the chunk compiler.
export function stairGeometry(zone: readonly Point[],base:number,p:StairToolParameters,scale=1){
  const {parts}=stairLayout(zone,p),positions:number[]=[];
  for(const {ring,top,thickness} of parts){
    const verts=[top-thickness,top].flatMap(h=>ring.map(([x,z])=>[x*scale,(base+h)*scale,z*scale]));
    const normalY=(ring[1]![1]-ring[0]![1])*(ring[2]![0]-ring[0]![0])-(ring[1]![0]-ring[0]![0])*(ring[2]![1]-ring[0]![1]);
    for(const face of [[4,5,6,7],[3,2,1,0],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
      if(normalY<0)face.reverse();
      for(const i of [0,1,2,0,2,3])positions.push(...verts[face[i]!]!);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.computeVertexNormals();
  return geometry;
}
