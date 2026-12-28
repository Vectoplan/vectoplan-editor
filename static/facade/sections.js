// 05.2 · Vertical section through the same structural edge in both variants.
(function(root){
"use strict";
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const mm=value=>fmt.format(value)+" mm";
const firstConflict=sections=>Math.max(0,sections.findIndex(s=>s.checks.some(c=>c.hits.length)));

function controls(host,sections,selected,change){
  const cut=sections[selected];
  const row=document.createElement("div");
  row.className="fa-cuts";
  host.querySelector(".fa-controls").after(row);
  for(const [name,labels,values] of [
    ["Anschluss",["Fuß","Kopf"],[selected%3,selected%3+3]],
    ["Schnitt im Feld",["Links","Mitte","Rechts"],[0,1,2].map(n=>n+(cut.end==="head"?3:0))]
  ]){
    const group=document.createElement("div");
    group.setAttribute("role","group");group.setAttribute("aria-label",name);
    values.forEach((value,i)=>{
      const button=document.createElement("button");
      button.textContent=labels[i];
      button.setAttribute("aria-pressed",selected===value);
      button.onclick=()=>change("edge"+value);
      group.append(button);
    });
    row.append(group);
  }
  const caption=document.createElement("span");
  caption.textContent=mm(cut.xMm)+" von links · "+([...new Set(cut.plates.map(p=>p.id+
    (p.thicknessMm==null?" · Dicke offen":" · "+mm(p.thicknessMm))))].join(", ")||"Keine Platte im Schnitt");
  row.append(caption);
}

function draw(card,cut,index,variant,layers){
  const check=cut.checks[index];
  const legend=card.querySelector(".fa-legend"),info=card.querySelector(".fa-label");
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  card.querySelector("canvas").replaceWith(svg);
  svg.setAttribute("viewBox","0 0 520 304");
  svg.setAttribute("aria-label","Deckenrand · "+(cut.end==="foot"?"Fuß":"Kopf")+" · "+variant.id);
  svg.setAttribute("role","img");
  const add=(name,attrs,text,parent=svg)=>{
    const el=document.createElementNS(ns,name);
    for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
    if(text!=null)el.textContent=text;
    parent.append(el);
    return el;
  };
  const id="facade-hatch-"+variant.id;
  const hatch=add("pattern",{id,width:7,height:7,patternUnits:"userSpaceOnUse"});
  add("path",{d:"M-1 1L1 -1M0 7L7 0M6 8L8 6",stroke:"#bf3424","stroke-width":2},null,hatch);
  const x=z=>397+.58*z;
  const y=h=>(cut.end==="foot"?225:149)-.58*(h-cut.yMm);
  const layer=add("svg",{x:0,y:28,width:520,height:242,viewBox:"0 28 520 242",overflow:"hidden"});
  const rect=([z,h,d,t],fill,stroke,name)=>{
    const elem=add("rect",{x:x(z),y:y(h+t),width:.58*d,height:.58*t,fill,stroke,"stroke-width":.85},null,layer);
    add("title",{},name,elem);
  };
  const swatch=(color,label)=>{
    const item=document.createElement("span"),chip=document.createElement("i");
    chip.style.background=color;
    item.append(chip,label);
    legend.append(item);
  };
  const plates=cut.plates.filter(p=>p.thicknessMm!=null);
  for(const p of plates){
    rect([p.backMm,p.bottomMm,p.frontMm-p.backMm,p.thicknessMm],"#d5dee4","#718799",p.id+" · "+mm(p.thicknessMm));
  }
  if(plates.length)swatch("#d5dee4","Tragwerk");
  const visible=new Set();
  for(const i of check.indices){
    const part=variant.parts[i],material=layers.get(part.role);
    const [,h,z,,height,depth]=part.boxMm;
    if(y(h+height)>=270||y(h)<=28)continue;
    rect([z,h,depth,height],material.color,"#354f60",material.title+" · "+mm(depth));
    if(!visible.has(part.role))swatch(material.color,material.title);
    visible.add(part.role);
  }
  for(const hit of check.hits){
    const name=layers.get(variant.parts[hit.part].role).title;
    rect(hit.rectMm,"url(#"+id+")","#bd3927",name+" × "+cut.plates[hit.plate].id+
      " · "+mm(hit.rectMm[2])+" tief · "+mm(hit.rectMm[3])+" hoch");
  }
  add("path",{d:"M20 "+y(cut.yMm)+"H487M397 23V274",stroke:"#2b556a","stroke-dasharray":"5 4",fill:"none"});
  add("text",{x:20,y:17},"← Innen");
  add("text",{x:397,y:17,"text-anchor":"middle"},"Außenlinie");
  add("text",{x:505,y:17,"text-anchor":"end"},"Außen →");
  add("path",{d:"M20 274H484",stroke:"#9eb1bf"});
  for(let z=-600;z<=100;z+=100){
    add("path",{d:"M"+x(z)+" 274v5",stroke:"#718799"});
    add("text",{x:x(z),y:294,"text-anchor":"middle"},z);
  }
  add("text",{x:483,y:294},"mm");
  const gap=check.gapMm;
  const title=document.createElement("b");
  info.append(title);
  if(check.hits.length){
    info.classList.add("fa-clash");
    title.textContent="Überschneidung"+(gap<0?" · "+mm(-gap)+" fehlen bis zur Hinterkante":"");
    const names=check.hits.map(hit=>layers.get(variant.parts[hit.part].role).title);
    info.append(document.createElement("br"),[...new Set(names)].join(", "));
  }else if(check.status==="unknown"){
    title.textContent=plates.length<cut.plates.length?"Plattendicke fehlt · Schnitt unvollständig":"Keine Platte an dieser Schnittstelle";
  }else if(check.status==="apart"){
    title.textContent="Kein gemeinsamer Höhenbereich mit der Platte";
  }else{
    title.textContent=gap===0?"Bündiger Kontakt · kein Zwischenraum":mm(gap)+" Abstand zur Plattenkante";
  }
}
root.VPFacadeSections={firstConflict,controls,draw};
})(globalThis);
