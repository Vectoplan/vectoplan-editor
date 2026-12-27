// 05.11 · Nine independent geometric exercises. All dimensions below are
// illustrative; no sample may overwrite an active building or a supplier file.
(function(root){
"use strict";
const S=root.VPFacadeSpecial,{sin,cos,PI}=Math,tau=2*PI;
const cases=[
  ["1–2","Pompidou-Metz","Membrandach mit zwei Durchdringungen und freiem Rand über getrennten Galerien."],
  ["3","London Stadium","Sektoren mit freier Mitte. Umlauf und verkleidete Logen bleiben unterscheidbar."],
  ["4","Zwei Glastürme","Getrennte Achsmaße und Rücksprünge auf einem gemeinsamen Sockel. Ohne Produktzuweisung."],
  ["5–6","MiCo Mailand","Durchlaufende Bekleidungsbänder über einer zweiten Fläche. Bandgrenzen bleiben vom Zeichennetz unabhängig."],
  ["7–8","Haoxue Library","Geneigte Glashaut mit Schrägabschluss und Untersicht. Die inneren Diagonalen haben eigene Achsen."],
  ["9–10","Canary Wharf","Folienkissen mit drei Druckbildern und zwei offenen Feldern am selben Tonnenraster."],
  ["11","Medal of Honor Museum","Obere Bekleidung, auskragende Untersicht und verglaster Eingang als getrennte Zonen."],
  ["12–13","Tschechischer Pavillon","Zwei ansteigende Umläufe. Gleiche Position in der Draufsicht, 3 m Höhendifferenz je Umlauf."],
  ["14","Shenzhen","Die Teilung läuft über Wand und Dach weiter. Glasband, Bekleidung und Dachdeckung bleiben getrennt."]
];
const palette={Glas:"#78b7ce",Metall:"#90a5b7",Membran:"#bacade",Dach:"#e4c28e",Untersicht:"#947856",
  Loge:"#228992",Gewebe:"#4d7181",Unterbau:"#c5cfd7",Klar:"#bee3e9",Teilbedruckt:"#72a9c5",Dicht:"#417a96"};
function build(id){
  const [images,title,note]=cases[id],list=[],lines=[];
  function area(zone,n,m,point,fill,mask=()=>false){
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const points=S.samples((a,b)=>point((i+a)/n,(j+b)/m,a,b,i,j));
      const key=zone+" · "+S.address(i,j),role=typeof fill==="function"?fill(i,j):fill;
      list.push({key,points,zone,role,finish:mask(i,j)?"open":"clear",color:palette[role]});
    }
  }
  function box(zone,x,z,y,w,d,h,n,m,fill){
    const pts=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
    pts.forEach(([a,b],k)=>{
      const [c,e]=pts[(k+1)%4];
      area(zone+" "+(k+1),n,m,(u,v)=>[a+(c-a)*u,y+h*v,b+(e-b)*u],fill);
    });
    area(zone+" oben",1,1,(u,v)=>[x+w*u,y+h,z+d*v],"Dach");
  }
  if(id===0){
    box("West",1500,3500,0,5000,3500,3400,4,1,"Glas");
    box("Ost",8200,2200,0,4400,5600,4300,3,1,"Metall");
    area("Hülle",10,8,(u,v)=>[15000*u,6000+1600*sin(tau*u)*cos(PI*v)+1200*sin(PI*v),10000*v],
      "Membran",(i,j)=>(i===3&&j===3)||(i===7&&j===4));
  }else if(id===1){
    const ring=(u,r,y)=>[r*cos(tau*u),y,.72*r*sin(tau*u)];
    area("Ring",24,2,(u,v)=>ring(u,6800+4600*v,4900-900*v),"Dach");
    area("Umlauf",24,2,(u,v)=>ring(u,11000,4000*v),(i,j)=>j&&i%6===1?"Loge":"Gewebe",(i,j)=>!j&&i%4===0);
  }else if(id===2){
    box("Sockel",0,0,0,16000,6000,2600,4,1,"Metall");
    for(let i=0;i<2;i++){
      const x=1000+i*8000,h=11000+i*5000;
      box("Turm "+i,x,500,2600,5000,5000,h,i+3,5+i,"Glas");
      box("Kopf "+i,x+500,1000,2600+h,4000,4000,3000,i+3,2,"Glas");
    }
  }else if(id===3){
    const top=(u,v)=>[15000*u,5000+2100*sin(tau*u)*cos(PI*v)+880*sin(tau*v),8000*v];
    area("Schale",5,4,(u,v)=>{const [x,y,z]=top(u,v);return [x,y-1000,z]},"Unterbau");
    area("Band",16,6,(u,v)=>top(u,v+.04*sin(tau*u)),"Metall");
  }else if(id===4){
    const foot=u=>2400+2300*u;
    area("Glas",14,3,(u,v)=>[14000*u,foot(u)+(8900-foot(u))*v,1000*v],"Glas");
    area("Unterseite",14,2,(u,v)=>[14000*u,foot(u),6200*v],"Untersicht");
    for(let j=0;j<4;j++)lines.push([[3500*j,foot(j/4),1500],[3500*(j+1),8850,1500]]);
  }else if(id===5){
    area("Dach",12,8,(u,v,a,b)=>{
      const radius=4900+250*16*a*(1-a)*b*(1-b);
      return [22000*u,1700+radius*sin(PI*v),radius*cos(PI*v)];
    },(i,j)=>["Klar","Teilbedruckt","Dicht"][(i+j)%3],(i,j)=>i===5&&[3,4].includes(j));
  }else if(id===6){
    box("Eingang",4200,2500,0,5500,3500,4000,4,1,"Glas");
    box("Oberbau",0,0,4000,14000,8500,4300,7,2,"Metall");
    const x=[0,4200,9700,14000],z=[0,2500,6000,8500];
    area("Unterseite",3,3,(u,v,a,b,i,j)=>[x[i]+a*(x[i+1]-x[i]),4000,z[j]+b*(z[j+1]-z[j])],
      "Untersicht",(i,j)=>i===1&&j===1);
  }else if(id===7){
    area("Spirale",48,2,(u,v)=>[6000*cos(2*tau*u),6000*u+2750*v,6000*sin(2*tau*u)],"Glas");
  }else{
    const sweep=(u,r,y)=>[(9000+r)*cos(PI*u),y,(6000+r)*sin(PI*u)];
    area("Glasband",18,1,(u,v)=>sweep(u,0,2400*v),"Glas");
    area("Übergang",18,5,(u,v)=>sweep(u,-3200*(1-cos(v*PI/2)),2400+3200*sin(v*PI/2)),
      (i,j)=>j<3?"Metall":"Dach");
  }
  const stats={roles:{},open:0,area:0,planar:0,split:0};
  for(const item of list){
    item.metrics=S.measure(item.points);
    if(item.finish==="open"){stats.open++;continue}
    const m=item.metrics;
    stats.area+=m.area;stats.roles[item.role]=(stats.roles[item.role]||0)+1;
    stats.planar=Math.max(stats.planar,m.planar);stats.split=Math.max(stats.split,m.split);
  }
  return {images,title,note,list,stats,lines};
}
root.VPFacadeExamples={cases,build};
})(globalThis);
