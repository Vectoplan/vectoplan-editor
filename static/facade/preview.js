// 05.1 · Detached, read-only view of the current proposal in CAD and Editor.
(function(root) {
"use strict";
const schema = "vp-facade/1";
const roles = {
  exterior:["Außen", "#1266c5"], courtyard:["Hof", "#008673"],
  contact:["Kontakt", "#c65118"], soffit:["Untersicht", "#8151bc"],
  roof:["Oberseite", "#617587"], ground:["Boden", "#8d795c"],
  unresolved:["Ungeklärt", "#b5265e"]
};
const format = new Intl.NumberFormat("de-DE", {maximumFractionDigits:3});
const area = n => (n>0 && n<.001 ? "< 0,001" : format.format(n))+" m²";
const keyOf = f => f.unresolved ? "unresolved" : f.kind;
const label = f => roles[f.kind][0]+(f.unresolved?" · ungeklärt":"");
const point = p => p.map(n=>format.format(n/1000)).join(" / ");
const title = s => (s.levelId?.toUpperCase() || "Abschnitt")+" · "+
  format.format(s.baseMm/1000)+" – "+format.format(s.topMm/1000)+" m";

function fromMeasurement(measured, revision, runId) {
  const {levels,buildings} = measured;
  const byId = new Map(levels.map((s,i)=>[s.id,i]));
  const parts = buildings.flatMap(b=>b.parts.map(p=>{
    const ids=p.levelIds, i=byId.get(ids[0]);
    if(i==null || ids.some((id,j)=>byId.get(id)!==i+j))throw Error("Geschossbezug prüfen.");
    return {id:p.id,buildingId:b.id,footprint:p.footprint,source:p.source,locked:p.locked,
      baseMm:levels[i].elevationMm,topMm:levels[i+ids.length-1].topMm,
      reference:b.basis==="sampled"?"unknown":"finished",
      ...(b.basis==="wallAxis"?{axisWallMm:b.axisWallMm}:{})};
  }));
  return {schema,operation:"analyze",baseRevision:revision,runId,
    frame:{id:"local-proposal",unit:"mm",up:"Y",northXZ:[0,1]},
    model:{id:"proposal",levels,parts}};
}

function fromProposal({variant,query,recipe,originXZ=[0,0],programme}, revision, runId) {
  if(programme){
    const measure=root.VPDistrictMeasurement;
    const entries=programme.map((body,i)=>measure.fromWallPlan("B"+(i+1),query.kind,body,{originXZ}));
    const request=fromMeasurement(measure.combine(entries),revision,runId);
    request.frame.originXZMm=[...originXZ];
    return request;
  }
  const selected={...variant,rules:{...variant.rules,kind:query.kind,rise:query.rise/1000}};
  const measured=root.VPDistrictMeasurement.fromProposal(selected,{
    ids:variant.buildings.map((_,i)=>"B"+(i+1)),originXZ,
    pattern:recipe?.pattern,params:recipe?.params
  });
  const request=fromMeasurement(measured,revision,runId);
  request.frame.originXZMm=[...originXZ];
  // The residential measuring adapter also serves existing CAD bodies.
  // Here the source is always the new proposal, even when resuming a study.
  for(const part of request.model.parts)part.source=recipe?"recipe":"generated";
  return request;
}

function read(request,result) {
  const [v]=result?.variants||[];
  const revisions=request.revisions??{form:request.baseRevision};
  const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
  const validRing=r=>Array.isArray(r)&&r.length>=3&&r.every(validPoint);
  if(!result?.ok || result.schema!==schema || result.operation!=="analyze" ||
     result.runId!==request.runId || result.baseRevision!==request.baseRevision ||
     result.variants.length!==1 || v?.id!==request.model.id || v.frame?.id!==request.frame.id ||
     v.frame.unit!==request.frame.unit || v.frame.up!==request.frame.up ||
     JSON.stringify(v.frame.originXZMm)!==JSON.stringify(request.frame.originXZMm) ||
     !request.frame.northXZ.every((n,i)=>n===v.frame.northXZ?.[i]) ||
     !Object.entries(revisions).every(([k,n])=>v.revisions?.[k]===n) ||
     !v.sections?.length || !v.faces?.length || !v.totals || !Array.isArray(v.parts) ||
     !v.faces.every(f=>Object.hasOwn(roles,f.kind)&&Number.isInteger(f.section)&&v.sections[f.section]&&
       Number.isFinite(f.areaM2)&&validRing(f.outerMm)&&Array.isArray(f.holesMm)&&
       f.holesMm.every(validRing)&&validPoint(f.normal)&&Array.isArray(f.edgeIds)&&
       f.partIds?.length&&f.partIds.every(id=>v.parts.some(p=>p.id===id))))
    throw Error("Fassadenantwort passt nicht zur gewählten Form.");
  return v;
}

function createPreview(send) {
  let job;
  function cancel(){ job?.abort(); job=null; }
  async function analyze(input) {
    cancel();
    const active=job=new AbortController();
    try {
      const result=await send(input,active.signal);
      return job===active?read(input,result):null;
    } catch(error) {
      if(job!==active)return null;
      throw error;
    } finally { if(job===active)job=null; }
  }
  return {analyze,cancel};
}

const svg=(kind,props)=>{
  const el=document.createElementNS("http://www.w3.org/2000/svg",kind);
  for(const [k,v] of Object.entries(props))el.setAttribute(k,v);
  return el;
};

function render(host,v,compare) {
  host.innerHTML=`
    <div class="vf-summary"><div><small>Vertikal gesamt · mit Hof</small><strong></strong></div>
      <div><small>Kontakte separat</small><strong></strong></div>
      <div><small>Untersichten</small><strong></strong></div></div>
    <div class="vf-layout">
      <section><div class="vf-row"><select aria-label="Höhenabschnitt"></select>
        <select aria-label="Flächenart"><option value="">Wände &amp; Untersichten</option></select></div>
        <svg class="vf-plan" role="group" aria-label="Lage der Flächen"></svg>
        <div class="vf-legend"></div>
        <div class="vf-subtotal"></div></section>
      <section class="vf-info"><small>Fläche untersuchen</small>
        <select aria-label="Einzelfläche"></select><div class="vf-data"></div></section>
    </div>
    <div class="vf-note">Formstudie · Bruttoflächen vor Öffnungsabzug. <span></span></div>`;
  const el=s=>host.querySelector(s);
  const [level,filter,list]=host.querySelectorAll("select");
  const plan=el(".vf-plan"),details=el(".vf-data");
  let selected;
  if(compare){
    const launch=document.createElement("button");
    launch.className="vf-compare";launch.type="button";
    launch.textContent="Fassaden vergleichen";
    launch.onclick=()=>compare(selected);
    el(".vf-summary").append(launch);
  }
  const byId=new Map(v.parts.map(p=>[p.id,p]));
  const totals=v.totals;
  host.querySelectorAll(".vf-summary strong").forEach((node,i)=>{
    node.textContent=area([totals.verticalM2,totals.contactM2,totals.soffitM2][i]);
  });
  v.sections.forEach((s,i)=>level.add(new Option(title(s),i)));
  if(totals.unresolvedM2>0)el(".vf-note").prepend("Ungeklärte Bezüge sind markiert. ");
  for(const [k,[name,color]] of Object.entries(roles)){
    if(!totals[k+"M2"])continue;
    filter.add(new Option(name,k));
    const key=document.createElement("span");
    key.style.setProperty("--vf-key",color);
    key.textContent=name;el(".vf-legend").append(key);
  }
  const points=v.faces.flatMap(f=>f.outerMm);
  const bounds=i=>points.reduce(([min,max],p)=>[Math.min(min,p[i]),Math.max(max,p[i])],[Infinity,-Infinity]);
  const [x,X]=bounds(0),[z,Z]=bounds(2),pad=Math.max(X-x,Z-z)*.08;
  plan.setAttribute("viewBox",[x-pad,-Z-pad,X-x+2*pad,Z-z+2*pad].join(" "));
  const xy=p=>p[0]+","+(-p[2]);
  const paths=new Map();
  function inspect(f) {
    selected=f;
    for(const [key,p] of paths)p.classList.toggle("vf-picked",key===f);
    plan.querySelector(".vf-marker")?.remove();
    el(".vf-note span").textContent=f?.kind==="contact"?"Die Raute markiert eine gemeinsame Kontaktfläche.":
      f?.lengthM!=null?"Der Pfeil zeigt die Außenseite der gewählten Wand.":
      "Waagerechte Flächen werden separat ausgewiesen.";
    details.replaceChildren();
    if(!f){details.textContent="Keine entsprechende Fläche auf dieser Höhe.";return}
    const color=roles[keyOf(f)][1];
    if(f.lengthM!=null){
      const [a,,,b]=f.outerMm,midX=(a[0]+b[0])/2,midY=-(a[2]+b[2])/2;
      const degrees=Math.atan2(-f.normal[2],f.normal[0])*180/Math.PI;
      const marker=svg("path",{class:"vf-marker",fill:color,stroke:"white","stroke-width":1.5,
        "pointer-events":"none",transform:`translate(${midX} ${midY}) rotate(${degrees}) scale(${pad/28})`,
        d:f.kind==="contact"?"M-6 0L0 -6L6 0L0 6Z":"M-3 -3H10V-8L23 0L10 8V3H-3Z"});
      plan.append(marker);
    }
    const head=document.createElement("strong");
    head.style.color=color;head.textContent=area(f.areaM2);
    details.append(head);
    const dl=document.createElement("dl");details.append(dl);
    function row(name,value){
      const dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=name;dd.textContent=value;dl.append(dt,dd);
    }
    const parts=f.partIds.map(id=>byId.get(id));
    const ref={structure:"Rohbaukante",finished:"Fertige Außenkante",unknown:"Ungeklärt"};
    const src={existing:"Bestand",generated:"Generiert",manual:"Manuell",recipe:"Muster"};
    row("Rolle",label(f));
    row("Herkunft",parts.map(p=>p.id+" · "+src[p.source]).join(" / "));
    row("Bezug",[...new Set(parts.map(p=>ref[p.reference]))].join(" / ")+(f.locked?" · fixiert":""));
    for(const edge of f.edgeIds){
      const binding=v.bindings[edge];
      if(binding?.supportIds)row("Auflager",binding.supportIds.join(", "));
      if(binding?.openingIds)row("Öffnungswünsche",binding.openingIds.join(", "));
    }
    if(f.lengthM!=null)row("Länge",format.format(f.lengthM)+" m");
    row(f.kind==="contact"?"Normale von "+parts[0].id:"Normale XYZ",f.normal.map(n=>format.format(n)).join(" / "));
    const more=document.createElement("details"),summary=document.createElement("summary");
    summary.textContent="Kontur · lokal X / Y / Z in m";more.append(summary);
    for(const [i,ring] of [f.outerMm,...f.holesMm].entries()){
      const text=document.createElement("pre");
      text.textContent=(i?"Loch "+i+"\n":"")+ring.map(point).join("\n");more.append(text);
    }
    if(v.frame.originXZMm){
      const origin=document.createElement("small");
      origin.textContent="Ursprung X / Z · "+point(v.frame.originXZMm)+" m";
      more.append(origin);
    }
    details.append(more);
    const id=document.createElement("code");id.textContent=f.id;details.append(id);
  }
  function draw(){
    const n=+level.value,s=v.sections[n];
    const group=v.faces.filter(f=>f.section===n);
    const focus=f=>filter.value?f.kind===filter.value || (filter.value==="unresolved"&&f.unresolved):
      f.lengthM!=null||f.kind==="soffit";
    const choices=group.filter(focus).sort((a,b)=>a.kind.localeCompare(b.kind)||b.areaM2-a.areaM2);
    list.replaceChildren();list.disabled=!choices.length;
    choices.forEach((f,i)=>list.add(new Option((i+1)+" · "+label(f)+" · "+area(f.areaM2),i)));
    list.onchange=()=>inspect(choices[list.selectedIndex]);
    el(".vf-subtotal").textContent="Auf dieser Höhe · "+format.format(s.perimeterM)+" m Rand · "+
      area(s.verticalM2)+" vertikal · "+area(s.contactM2)+" Kontakt";
    plan.replaceChildren();paths.clear();
    const visible=group.filter(f=>f.lengthM!=null||focus(f));
    for(const f of visible.sort((a,b)=>Number(a.lengthM!=null)-Number(b.lengthM!=null))){
      const wall=f.lengthM!=null,color=roles[keyOf(f)][1],pick=focus(f);
      const d=wall?"M"+xy(f.outerMm[0])+"L"+xy(f.outerMm[3]):
        [f.outerMm,...f.holesMm].map(r=>"M"+r.map(xy).join("L")+"Z").join("");
      const p=svg("path",{d,stroke:pick?color:"#bdcad7",fill:wall?"none":color,
        "fill-opacity":".20","fill-rule":"evenodd","stroke-width":pick?(wall?5:1.5):1.5,
        "vector-effect":"non-scaling-stroke","stroke-linejoin":"round","pointer-events":"none"});
      plan.append(p);
      if(!pick)continue;
      paths.set(f,p);
      const hit=svg("path",{d,"fill-rule":"evenodd",fill:wall?"none":"transparent",stroke:"transparent",
        "stroke-width":wall?15:1,"vector-effect":"non-scaling-stroke",cursor:"pointer"});
      const tip=svg("title",{});tip.textContent=label(f)+" · "+area(f.areaM2);hit.append(tip);
      hit.onclick=()=>{list.selectedIndex=choices.indexOf(f);inspect(f)};
      plan.append(hit);
    }
    inspect(choices[0]);
  }
  level.onchange=filter.onchange=draw;
  draw();
}

function mount({anchor,send,readProposal,signal,designs,commitFacade,readHousing}){
  const button=document.createElement("button"),modal=document.createElement("dialog");
  button.type="button";button.hidden=true;button.className="vf-launch";
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="17" height="17" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h9M15 9h3M15 12h3M15 15h3"/></svg>';
  modal.className="vp-facade-view";modal.dataset.editorUiInteractive="true";
  modal.setAttribute("aria-label","Fassadenflächen");
  modal.innerHTML=`<div class="vf-top"><div><small>05 · Automatic Facade</small><h2>Fassadenflächen</h2></div>
    <button type="button" aria-label="Fassadenansicht schließen">×</button></div><div class="vf-main"></div>`;
  anchor.append(button);document.body.append(modal);
  const target=modal.querySelector(".vf-main"),preview=createPreview(send);
  let generation=0,dispose;
  function clear(){
    dispose?.();dispose=null;
    modal.classList.remove("vf-wide");
    modal.querySelector("h2").textContent="Fassadenflächen";
    generation++;preview.cancel();target.replaceChildren();if(modal.open)modal.close();
  }
  modal.querySelector("button").onclick=()=>{if(!target.inert)clear()};
  modal.addEventListener("cancel",e=>{e.preventDefault();if(!target.inert)clear()});
  const shortcuts=(anchor.closest('[data-pane="facades"]')||anchor.parentElement).querySelectorAll("[data-panel-choice],[data-profile-choice]");
  for(const entry of shortcuts){
    entry.disabled=true;
    entry.title="Im Fassadenvergleich öffnen";
    entry.onclick=()=>open(entry.dataset.panelChoice?{panel:entry.dataset.panelChoice}:{profile:entry.dataset.profileChoice});
  }
  button.onclick=()=>open();
  async function open(preselect){
    const token=++generation;
    modal.showModal();
    target.textContent="Konturen und Kontaktflächen werden berechnet …";
    try{
      const proposal=readProposal();
      const tower=proposal.query.kind==="tower",arena=proposal.query.kind==="stadium";
      const curves=["university","culture"].includes(proposal.query.kind);
      const special=proposal.query.kind==="conservatory";
      if(!proposal.programme&&(special||curves||arena||tower||proposal.query.kind==="hall")){
        const study=document.createElement("div");
        study.className="vf-comparison";target.replaceChildren(study);
        modal.classList.add("vf-wide");
        modal.querySelector("h2").textContent=special?"Sonderlösungen":curves?"Kurven und Staffelung":arena?"Stadionhülle":tower?"Hochhausfassaden":"Hallen und Technik";
        const view=special?root.VPFacadeSpecialView:curves?root.VPFacadeCurveView:arena?root.VPFacadeShellView:tower?root.VPFacadeTowerView:root.VPFacadeHallView;
        dispose=view.mount(study,{proposal,send,token,open:id=>designs.open(proposal,id,commitFacade)});
        return;
      }
      const data=fromProposal(proposal,token,"preview-"+token);
      if(new TextEncoder().encode(JSON.stringify(data)).length>98304)
        throw Error("Zu viele Konturen für die Vorschau. Bitte einen kleineren Entwurf wählen.");
      const result=await preview.analyze(data);
      if(!result||generation!==token)return;
      if(proposal.programme){
        // Inspect exactly the walls being inserted. The same opening inventory
        // as the facade comparison supplies net areas, including level overrides.
        const analysis=document.createElement("div"),note=document.createElement("div");
        note.className="vf-note";
        const buildings=document.createElement("select"),info=document.createElement("span");
        buildings.setAttribute("aria-label","Gebäude für Öffnungsabzug");
        buildings.replaceChildren(...proposal.programme.map((body,i)=>new Option(body.label,i)));
        note.append(buildings," ",info);target.replaceChildren(note,analysis);
        render(analysis,result);
        let job;
        dispose=()=>job?.abort();
        buildings.onchange=async()=>{
          job?.abort();
          const current=job=new AbortController(),i=+buildings.value,id="B"+(i+1);
          info.textContent="Öffnungen werden geprüft …";
          try{
            const {query}=root.VPFacadeHousing.request(proposal.programme[i],id,proposal,data);
            const response=await send(query,current.signal);
            if(current.signal.aborted||token!==generation)return;
            const v=response.inventory;
            if(response.operation!=="residential"||response.buildingId!==id||response.runId!==query.runId||
               response.baseRevision!==query.baseRevision||!Number.isFinite(v?.wallM2))throw Error("Fassadenantwort prüfen.");
            info.textContent=v.windows+" Fenster · "+v.doors+(v.doors===1?" Außentür":" Außentüren")+
              " · "+area(v.wallM2)+" Wandfläche netto";
          }catch(error){if(!current.signal.aborted)info.textContent=error.message}
        };
        buildings.onchange();
        return;
      }
      const compare=root.VPFacadeComparison;
      const housing=readHousing&&root.VPFacadeHousingView&&["house","complex"].includes(proposal.query.kind);
      const enabled=housing||compare&&["office","school"].includes(proposal.query.kind);
      const analysis=document.createElement("div"),study=document.createElement("div");
      study.className="vf-comparison";study.hidden=true;
      target.replaceChildren(analysis,study);
      function back(){
        dispose?.();dispose=null;study.replaceChildren();study.hidden=true;
        modal.classList.remove("vf-wide");
        modal.querySelector("h2").textContent="Fassadenflächen";
        analysis.hidden=false;
      }
      render(analysis,result,enabled?face=>{
        const owner=face?.partIds[0]||result.parts[0].id;
        const buildingId=result.parts.find(p=>p.id===owner).buildingId;
        const focus=face&&["exterior","courtyard"].includes(face.kind)&&!face.unresolved&&!face.locked?face.id:null;
        analysis.hidden=true;study.hidden=false;modal.classList.add("vf-wide");
        modal.querySelector("h2").textContent="Fassadenvergleich";
        try{
          const session=designs?.open(proposal,buildingId,commitFacade);
          if(housing){
            modal.querySelector("h2").textContent="Wohnbau und Sanierung";
            dispose=root.VPFacadeHousingView.mount(study,{data,buildingId,proposal,focus,send,back,session,readHousing});
            return;
          }
          const frame=compare.snapshot(proposal,data,buildingId);
          dispose=compare.mount(study,frame,data,send,back,focus,session,preselect);
          preselect=null;
        }catch(error){
          const go=document.createElement("button");
          go.textContent="← Flächen";go.onclick=back;
          study.replaceChildren(go,document.createTextNode(" "+error.message));
        }
      }:null);
      if(preselect)analysis.querySelector(".vf-compare")?.click();
    }catch(error){if(generation===token)target.textContent=error.message}
  }
  signal.addEventListener("abort",()=>{clear();modal.remove();button.remove()},{once:true});
  return {update(kind){
    clear();
    for(const entry of shortcuts)entry.disabled=!["office","school"].includes(kind);
    button.title=kind==="conservatory"?"Sonderlösungen vergleichen":
      kind==="university"?"Hoffassaden vergleichen":kind==="culture"?"Foyerfassaden vergleichen":
      kind==="stadium"?"Stadionhüllen vergleichen":kind==="tower"?"Hochhausfassaden vergleichen":
      kind==="hall"?"Hallenfassaden vergleichen":kind==="office"?"Büro und Parkhaus vergleichen":"Fassadendetails";
    button.setAttribute("aria-label",button.title);
    button.hidden=!["office","school","house","complex","hall","tower","stadium","culture","university","conservatory","programme"].includes(kind);
  },active:()=>modal.open};
}

const api={fromMeasurement,fromProposal,read,createPreview,render,mount};
if(typeof module==="object"&&module.exports)module.exports=api;
else root.VPFacade=api;
})(globalThis);
