// Both hosts provide their actual revision and their existing authorized save command.
(function(root) {
"use strict";
const area = n => n.toLocaleString("de-DE",{maximumFractionDigits:3})+" m²";
const count = (n,one,many) => n+" "+(n===1?one:many);
const uses = {house:"Haus",complex:"Wohnen",office:"Büro",hall:"Halle",school:"Schule",
  culture:"Kultur",university:"Hochschule",industrial:"Industrie"};
const findings = {DIVISION_CUTS_PART:"Teilung schneidet Bauteil",RAMP_CLEARANCE:"Lichte Höhe der Rampe",
  RAMP_MANOEUVRE:"Rangiernachweis an der Rampe",BUILDINGS_OVERLAP:"Gebäude überlagern sich"};
const sources = {existing:"Bestand",manual:"manuell",generated:"generiert"};
const key = value => JSON.stringify(value,(_,v)=>v && typeof v==="object" && !Array.isArray(v)
  ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v);

function template(baseRevision) {
  return {schema:"vp-district/1",operation:"generate",runId:"study-"+Date.now(),baseRevision,
    frame:{id:"local-1",unit:"mm",up:"Y",northXZ:[0,1]},
    site:{id:"s1",outer:[[0,0],[60000,0],[60000,50000],[0,50000]],holes:[],
      buildable:[{outer:[[5000,12000],[55000,12000],[55000,45000],[5000,45000]],holes:[]}],
      access:[{id:"a1",from:[8000,0],to:[11500,0],yMm:0,source:"drawn",locked:true}]},
    subdivision:{mode:"optimize",maxLots:2},
    program:[{id:"use1",use:"office",storeys:[4,4],targetFloorAreaM2:2928}],
    search:{seed:42,maxCandidates:300,maxVariants:3,families:["bar","L","court"]},
    rules:{mode:"study",municipalityStatus:"unknown"},
    parking:{target:25,allowUnderground:true,maxBasements:1}};
}

function asCheck(q,model) {
  const {schema,runId,baseRevision,frame,site,rules}=q;
  const {target,studyRates}=q.parking;
  return {schema,runId,baseRevision,frame,site,rules,operation:"check",model,
    parking:studyRates?{target,studyRates}:{target}};
}

function validateRefs(q,v) {
  const parts=q.model.buildings.flatMap(b=>b.parts.map(({id,source,locked,levelIds})=>
    ({id,source,locked,levelIds,buildingId:b.id,use:b.use})));
  const ids=new Map(parts.map(p=>[p.id,p]));
  const contacts=v.envelope?.contacts;
  if(key(v.parts)!==key(parts)||ids.size!==parts.length||!Array.isArray(contacts)||
     !contacts.every(f=>f.kind==="contact"&&f.partIds.length>=2&&f.partIds.every(id=>ids.get(id)?.levelIds.includes(f.levelId)))||
     !Number.isFinite(v.envelope.totals?.contactM2))
    throw Error("Teil- oder Kontaktbezüge unvollständig.");
  return v;
}

// Draw in the supplied local X/Z frame. This inspection has no scene or picking authority.
function floorView(node,q,v) {
  const sections=v.geometry.sections,model=q.model??v.model;
  const levels=document.createElement("select"),ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  levels.setAttribute("aria-label","Geprüftes Geschoss");
  for(const s of sections)levels.add(new Option(s.levelId+" · "+area(s.areaM2),s.levelId));
  const x=q.site.outer.map(p=>p[0]),z=q.site.outer.map(p=>p[1]);
  const w=Math.max(...x)-Math.min(...x),h=Math.max(...z)-Math.min(...z),pad=Math.max(w,h)/20;
  svg.setAttribute("viewBox",[Math.min(...x)-pad,Math.min(...z)-pad,w+2*pad,h+2*pad].join(" "));
  svg.setAttribute("role","img");
  function draw(label,shape,fill,stroke){
    const path=document.createElementNS(ns,"path"),title=document.createElementNS(ns,"title");
    path.setAttribute("d",[shape.outer,...shape.holes].map(ring=>"M"+ring.join(" L")+"Z").join(" "));
    path.setAttribute("fill-rule","evenodd");
    path.setAttribute("fill",fill);path.setAttribute("stroke",stroke);
    path.setAttribute("stroke-width","1.5");path.setAttribute("vector-effect","non-scaling-stroke");
    title.textContent=label;path.append(title);svg.append(path);
  }
  levels.onchange=()=>{
    svg.replaceChildren();
    svg.setAttribute("aria-label","Grundstück und Baukörper · "+levels.value);
    draw(q.site.id,q.site,"#edf3ef","#627f70");
    for(const b of model.buildings)for(const p of b.parts)if(p.levelIds.includes(levels.value))
      draw(b.id+" · "+p.id+(p.locked?" · gesperrt":""),p.footprint,p.locked?"#ffcf80":"#a8c9ea",p.locked?"#954800":"#164e82");
  };
  const conflict=v.checks.find(c=>c.status==="failed"&&c.levelIds?.length);
  if(conflict)levels.value=conflict.levelIds[0];
  levels.onchange();node.append(levels,svg);
}

function report(node,q,v) {
  node.replaceChildren();
  function line(text,style="") {
    const p=document.createElement("p");p.textContent=text;p.className=style;node.append(p);
  }
  const g=v.geometry,t=v.envelope.totals;
  line(v.id+" · "+q.runId+" · "+q.frame.id+" · Basis "+q.baseRevision,"vp-d-meta");
  line(area(g.totalFloorAreaM2)+" Geschossfläche · "+area(t.contactM2)+" Kontakt","vp-d-total");
  floorView(node,q,v);
  line("Boden "+area(g.groundContactM2)+" · Projektion "+area(g.projectionM2)+
    " · UG "+area(g.undergroundProjectionM2)+" · Überlappung "+area(g.overlapM2)+
    " · gemeinsam "+area(g.combinedProjectionM2));
  line("Außen "+area(t.exteriorM2)+" · Untersicht "+area(t.soffitM2)+" · Dach "+area(t.roofM2)+
    " · ungeklärt "+area(t.unresolvedM2));
  for(const s of g.sections)line(s.levelId+" · "+area(s.areaM2)+" · "+s.partIds.join(", "));
  for(const p of v.parts)line([p.buildingId,p.id,uses[p.use]??p.use,p.levelIds.join(", "),sources[p.source]??p.source,
    p.locked?"gesperrt":"frei"].join(" · "),p.locked?"vp-d-lock":"");
  for(const f of v.envelope.contacts)line("Kontakt "+f.levelId+" · "+f.partIds.join(" ↔ ")+
    " · "+area(f.areaM2)+(f.locked?" · gesperrt":""));
  line("Stellplätze · Ziel "+v.parking.target+" · UG platziert "+v.parking.placedUnderground+
    " · Bedarf "+(v.parking.required??"offen")+" · Nachweis "+(v.parking.verificationStatus==="open"?"offen":"Studie"));
  for(const c of v.checks) {
    const state={failed:"Konflikt",open:"Offen",passed:"Erfüllt",notApplicable:"Entfällt"}[c.status];
    line([state,findings[c.code],c.code,c.objectId,c.otherId,c.divisionId,c.levelId,c.levelIds?.join(", "),c.garageId,c.accessId,
      c.locked?"gesperrt":"",c.stationMm!=null?"Station "+c.stationMm+" mm":"",
      c.actualMm!=null?"Ist "+c.actualMm+" mm":"",c.requiredMm!=null?"Soll "+c.requiredMm+" mm":""]
      .filter(Boolean).join(" · "),"vp-d-"+c.status);
  }
}

function mount(host,opt,signal) {
  if(!host||!opt.planUrl)return;
  const button=document.createElement("button");
  button.type="button";button.className="vp-d-open";button.textContent="District · Quartier prüfen";
  host.prepend(button);
  button.onclick=()=>{
    const dlg=document.createElement("dialog");
    dlg.className="vp-d-dialog";dlg.dataset.editorUiInteractive="true";
    dlg.innerHTML=`
      <header><strong>District · Quartiersstudie</strong><button type="button" data-close>Schließen</button></header>
      <p data-base></p>
      <div class="vp-d-actions"><button data-load>Gespeicherte Studie</button><button data-new>Beispiel für kleine Suche</button></div>
      <label>vp-district/1 · JSON in Millimetern<textarea spellcheck="false" rows="6"></textarea></label>
      <div class="vp-d-actions"><button data-check>Prüfen</button><button data-search>Varianten suchen</button></div>
      <p role="status"></p><div data-choices class="vp-d-actions"></div>
      <div data-summary></div>
      <footer hidden><button data-undo>Zurück</button><button data-redo>Wiederholen</button>
        <button data-apply>Auswahl als Studie speichern</button></footer>`;
    document.body.append(dlg);
    const el=s=>dlg.querySelector(s), input=el("textarea"), status=el("[role=status]");
    const revision=()=>opt.districtRevision?.(), base=revision(), saved=opt.districtStudy?.();
    const writable=()=>Number.isSafeInteger(base)&&revision()===base&&!opt.locked?.()&&
      (opt.districtWritable?.()??true)&&!!opt.applyDistrict;
    const valid=()=>dlg.open&&revision()===base;
    let active,results,q,history=[],index=-1,saving=false;
    const dispose=()=>{active?.abort();dlg.remove()};
    const close=()=>dlg.close();
    dlg.addEventListener("close",()=>{signal.removeEventListener("abort",close);dispose()},{once:true});
    signal.addEventListener("abort",close,{once:true});
    el("[data-close]").onclick=close;
    dlg.oncancel=e=>{if(saving)e.preventDefault()};
    dlg.onkeydown=e=>e.stopPropagation();
    el("[data-base]").textContent="Projektstand "+(base??"nicht synchronisiert")+
      " · Prüfung und Suche sind schreibfrei. Speichern ersetzt die aktive Studie. Keine Übernahme ins LV.";
    function reset(){
      active?.abort();active=null;history=[];index=-1;results=null;
      el("[data-choices]").replaceChildren();el("[data-summary]").replaceChildren();
      el("footer").hidden=true;status.textContent="";
    }
    function fill(value){reset();input.value=JSON.stringify(value,null,2)}
    input.oninput=reset;
    el("[data-new]").onclick=()=>fill(template(base??0));
    el("[data-load]").disabled=!saved;
    el("[data-load]").onclick=()=>{fill(saved);run("check")};
    const current=()=>results?.[history[index]];
    function select(){
      const v=current();
      el("[data-summary]").replaceChildren();
      if(v)report(el("[data-summary]"),q,v);
      el("[data-undo]").disabled=index<0;
      el("[data-redo]").disabled=index===history.length-1;
      el("[data-apply]").disabled=!v||!writable()||q.baseRevision!==base;
      for(const [i,b] of [...el("[data-choices]").children].entries())
        b.setAttribute("aria-pressed",String(i===history[index]));
    }
    async function send(raw,controller){
      const res=await fetch(opt.planUrl,{method:"POST",headers:{"Content-Type":"application/json"},
        signal:controller.signal,body:raw,cache:"no-store"});
      const data=await res.json();
      if(!valid()||active!==controller)throw Error("Projektstand geändert. Dialog neu öffnen.");
      if(!res.ok||!data.ok)throw Error(data.message||"Berechnung fehlgeschlagen.");
      return data;
    }
    async function check(request,raw,controller){
      const preview=root.VPDistrictPreview.createPreview(()=>send(raw,controller),()=>request.baseRevision);
      return validateRefs(request,await preview.check(request));
    }
    async function run(op){
      if(saving)return;
      reset();
      const controller=active=new AbortController();
      status.textContent="Berechnung läuft …";
      try{
        const raw=input.value;
        q=JSON.parse(raw);
        if(q.operation!==op)throw Error("Für diese Aktion muss operation „"+op+"“ sein.");
        if(op==="check"){
          const v=await check(q,raw,controller);
          report(el("[data-summary]"),q,v);
          const failed=v.checks.filter(c=>c.status==="failed").length,open=v.checks.filter(c=>c.status==="open").length;
          status.textContent="Berechnet · "+count(failed,"Konflikt","Konflikte")+" · "+
            count(open,"offene Prüfung","offene Prüfungen")+(q.baseRevision!==base?" · andere Basisrevision":"");
          return;
        }
        const data=root.VPDistrictPreview.readSearch(q,await send(raw,controller));
        results=data.variants.map(v=>validateRefs(asCheck(q,v.model),v));
        status.textContent=count(results.length,"Variante","Varianten")+" · "+count(data.search.tested,"Kandidat","Kandidaten")+
          (data.search.status==="budget"?" · Suchbudget erreicht":"")+
          (q.baseRevision!==base?" · andere Basisrevision, nur Ansicht":"");
        results.forEach((v,i)=>{
          const b=document.createElement("button");b.type="button";
          b.textContent=(i+1)+" · "+v.family+" · "+area(v.geometry.totalFloorAreaM2);
          b.onclick=()=>{history.splice(++index,Infinity,i);select()};
          el("[data-choices]").append(b);
        });
        el("footer").hidden=!results.length;select();
      }catch(e){if(active===controller)status.textContent=e.message}
    }
    el("[data-check]").onclick=()=>run("check");
    el("[data-search]").onclick=()=>run("generate");
    el("[data-undo]").onclick=()=>{index--;select()};
    el("[data-redo]").onclick=()=>{index++;select()};
    el("[data-apply]").onclick=async()=>{
      const v=current();
      if(!v||saving)return;
      saving=true;
      for(const b of dlg.querySelectorAll("button,textarea"))b.disabled=true;
      try{
        if(!writable()||q.baseRevision!==base)throw Error("Stand oder Rechte geändert. Neu öffnen.");
        if(saved?.model.buildings.some(b=>b.parts.some(p=>p.locked)))throw Error("Gespeicherte Teile sind gesperrt.");
        const study=asCheck(q,v.model);
        status.textContent="Auswahl wird nachgemessen …";
        const measured=await check(study,JSON.stringify(study),active);
        if(!writable()||!valid()||Object.keys(measured).some(k=>key(measured[k])!==key(v[k])))
          throw Error("Nachmessung oder Projektstand weicht ab. Neu prüfen.");
        await opt.applyDistrict(structuredClone(study),base);
        close();
      }catch(e){
        status.textContent=e.message;
        el("[data-close]").disabled=false;
      }finally{saving=false}
    };
    dlg.showModal();
    if(saved){fill(saved);run("check")}
  };
}
root.VPDistrictDialog={mount};
})(globalThis);
