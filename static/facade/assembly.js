// 05.2 · the same vertical bay, two physical assemblies. All measures come from the server.
(function(root){
"use strict";
const number=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const mm=x=>number.format(x)+" mm";

function show(host,data,index,mode,changeBay,changeMode){
  const detail=data.detail,zone=data.variants[0].zones[index],axes=detail.axesMm;
  const [left,right]=detail.spanMm;
  const width=Math.max(...detail.variants.map(v=>v.spanMm[1]-v.spanMm[0]));
  const edge=mode.startsWith("edge"),cuts=root.VPFacadeSections;
  const connections=mode==="connections";
  const selected=edge?Number(mode.slice(4)):cuts.firstConflict(detail.sections);
  const step=mode==="built"?0:Math.min(1350,Math.max(620,width*.7));
  const angle=mode==="inside"?-2.06:mode==="built"?-.64:-1.08;
  const depth=Math.max(1,...detail.variants.map(v=>v.depthMm));
  const bounds=[0,0,-depth,width,zone.heightMm,depth+5*step];
  host.innerHTML=`
    <div class="fa-controls">
      <select aria-label="Achsfeld für beide Aufbauten"></select>
      <button data-mode="built">Montiert</button>
      <button data-mode="open">Explosionsansicht</button>
      <button data-mode="inside">Von innen</button>
      <button data-mode="edge${selected}">Deckenrand</button>
      <button data-mode="connections">Anschlüsse</button>
    </div>
    <div class="fa-cards"></div>
    <div class="fa-foot"></div>`;
  const select=host.querySelector("select");
  const band=zone.fields.filter(f=>f.rectMm[1]===zone.bandsMm[0]);
  for(let i=0;i<axes.length-1;i++){
    const x=axes[i],mid=band.find(f=>f.rectMm[0]<=x&&x<f.rectMm[0]+f.rectMm[2]-.0000001);
    const entry=data.entry?.faceId===zone.faceId&&data.entry.rectMm[0]===x;
    const label=entry?"Eingang":mid?.locked?"Fixierter Flügel":({F04:"Flügel A",F02:"Festfeld A",F08:"Freifeld A"})[mid?.kind]||"Wandfeld A";
    select.add(new Option("Bereich "+(i+1)+" · "+label+" · "+number.format(x/1000)+"–"+
      number.format(axes[i+1]/1000)+" m",String(i)));
  }
  select.selectedIndex=detail.bay;
  select.onchange=()=>{
    const i=select.selectedIndex;
    changeBay((axes[i]+axes[i+1])/2);
  };
  for(const button of host.querySelectorAll("[data-mode]")){
    button.setAttribute("aria-pressed",button.dataset.mode===mode);
    button.onclick=()=>changeMode(button.dataset.mode);
  }
  if(edge)cuts.controls(host,detail.sections,selected,changeMode);
  for(const [i,v] of detail.variants.entries()){
    const variant=data.variants[i],card=document.createElement("article");
    host.querySelector(".fa-cards").append(card);
    card.innerHTML=`<div class="fa-title"><b></b><span></span></div>
      <canvas width="1040" height="624"></canvas>
      <div class="fa-legend"></div>
      <div class="fa-label" aria-live="polite"></div>`;
    const el=s=>card.querySelector(s),canvas=el("canvas"),info=el(".fa-label");
    el("b").textContent=v.id+" · "+variant.name+" · Feld "+(v.bay+1)+" · "+mm(v.spanMm[1]-v.spanMm[0]);
    el(".fa-title span").textContent=variant.product.name;
    const problems=variant.zones[index].issues.filter(e=>
      e.xMm>=v.spanMm[0]&&(e.xMm<v.spanMm[1]||(e.end&&e.xMm===v.spanMm[1])));
    const remaining=connections?problems.filter(p=>!["MISSING_SUPPORT","REACH","MISSING_REVEAL","BLOCKED_JOINT"].includes(p.code)):problems;
    if(remaining.length){
      const notice=document.createElement("div");
      notice.className="fc-issues";
      const labels={INFILL_DEPTH:"Festglas außerhalb des Bereichs",REACH:"Ausladung außerhalb des Bereichs",
        MISSING_SUPPORT:"Auflager fehlt",MISSING_REVEAL:"Leibungsabschluss fehlt",BLOCKED_JOINT:"Bewegungsfuge blockiert",
        CLEARANCE:"Durchgang zu schmal",PROFILE_TOO_WIDE:"Profil zu breit",
        PANEL_TOO_SMALL:"Tafel zu klein",LIMIT:"Außengrenze überschritten",OPEN_EDGE:"Freifeld · Randabschluss prüfen"};
      notice.textContent=[...new Set(remaining.map(p=>(labels[p.code]||p.code)+
        (p.errorMm?" · Abweichung "+mm(p.errorMm):"")))].join(" / ");
      card.append(notice);
    }
    canvas.setAttribute("aria-label",variant.name+" · Bauteile im Feld "+(v.bay+1));
    if(connections){
      root.VPFacadeConnections.show(card,v,variant,variant.zones[index],detail.requirements);
      if(v.warning)card.append(v.warning);
      continue;
    }
    if(v.warning){
      canvas.hidden=true;info.textContent=v.warning;
      continue;
    }
    const layers=new Map(v.layers.map(l=>[l.key,l]));
    if(edge){
      cuts.draw(card,detail.sections[selected],i,v,layers);
      continue;
    }
    const conflicts=detail.sections.filter(s=>s.checks[i].hits.length);
    if(conflicts.length){
      const jump=document.createElement("button");
      jump.className="fa-alert";
      jump.textContent="Überschneidung am Deckenrand · "+conflicts.length+" von 6 Schnitten ansehen →";
      jump.onclick=()=>changeMode("edge"+detail.sections.indexOf(conflicts[0]));
      card.append(jump);
    }
    const buttons=new Map();
    const choose=k=>{
      const part=v.parts[k];
      const layer=part&&layers.get(part.role);
      for(const [key,button] of buttons)button.setAttribute("aria-pressed",key===layer?.key);
      info.replaceChildren();
      const title=document.createElement("b");
      info.append(title);
      if(part){
        title.textContent=layer.title+" · "+part.boxMm.slice(3).map(n=>number.format(n)).join(" × ")+" mm";
        info.append(document.createElement("br"),layer.note+" ");
        if(layer.url){
          const link=document.createElement("a");
          link.target="_blank";link.rel="noopener noreferrer";link.href=layer.url;
          link.textContent=layer.source+" ↗";info.append(link);
        }
      }else{
        title.textContent="Modelltiefe "+mm(v.depthMm)+" · "+v.parts.length+" Teilkörper";
        info.append(document.createElement("br"),"Bauteil oder Legende wählen für Breite × Höhe × Tiefe im Ausschnitt.");
      }
      root.VPFacadeScene.boxes(canvas,bounds,v,step,angle,k,j=>choose(k===j?-1:j));
    };
    for(const l of [...v.layers].sort((a,b)=>a.step-b.step)){
      const button=document.createElement("button"),swatch=document.createElement("i");
      swatch.style.background=l.color;
      button.append(swatch,l.title);
      button.onclick=()=>choose(button.getAttribute("aria-pressed")==="true"?-1:
        v.parts.findIndex(p=>p.role===l.key));
      buttons.set(l.key,button);el(".fa-legend").append(button);
    }
    choose(-1);
  }
  const ends=end=>{
    const refs=detail.variants.flatMap(v=>v.anchors.filter(a=>a.end===end).map(a=>a.supportId||"fehlt"));
    return [...new Set(refs)].join(", ")||"ohne Prüfpunkt";
  };
  host.querySelector(".fa-foot").textContent="Gemeinsamer Bereich "+mm(left)+" bis "+mm(right)+" · Höhe "+mm(zone.heightMm)+
    " · Fuß "+ends("foot")+" · Kopf "+ends("head")+
    (edge?" · Je drei Stichproben an Fuß und Kopf. Rot schraffiert sind Überschneidungen der Modellkörper.":
    " · Entwurf mit schematischen Befestigungen. Verankerung und Tragfähigkeit offen.");
}
root.VPFacadeAssembly={show};
})(globalThis);
