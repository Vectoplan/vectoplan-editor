// 05.6 · Shared CAD / Editor residential comparison.
(function(root){
"use strict";
const fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const area=n=>fmt(n)+" m²";
const mm=n=>fmt(n)+" mm";
const housing=root.VPFacadeHousing;
function node(tag,text,parent){
  const el=document.createElement(tag);
  el.textContent=text;parent.append(el);return el;
}
function elevation(svg,faces,p,extra){
  const ns="http://www.w3.org/2000/svg";
  function add(tag,attrs,parent=svg){
    const el=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    parent.append(el);return el;
  }
  const rect=(x,y,width,height,fill,parent)=>add("rect",{x,y,width,height,fill},parent);
  svg.replaceChildren();
  const depth=p.depthMm,top=Math.max(...faces.map(f=>f.base[1]+f.height));
  const low=Math.min(...faces.map(f=>f.base[1])),w=faces[0].width;
  const gap=Math.max(w,top-low)*.04;
  svg.setAttribute("viewBox",[-gap-depth,-gap,w+gap*2+depth*2,top-low+gap*2].join(" "));
  let paint=p.swatch;
  if(p.pattern!=="plain"){
    const bond=p.pattern==="bond",[a,b]=bond?[250,1000/12]:p.moduleMm;
    const pattern=add("pattern",{id:"vh-module",patternUnits:"userSpaceOnUse",width:a,height:b*(bond?2:1)},add("defs",{}));
    rect(0,0,a,b*(bond?2:1),bond?"#ebd3be":"#54473f",pattern);
    rect(0,0,a-10,b-10,paint,pattern);
    if(bond){
      rect(-a/2,b,a-10,b-10,paint,pattern);rect(a/2,b,a-10,b-10,paint,pattern);
    }
    paint="url(#vh-module)";
  }
  for(const f of faces){
    const y=top-f.base[1],left=f.ends[0]?depth:0,right=f.ends[1]?depth:0;
    rect(-left,y-f.height,w+left+right,f.height,paint);
    for(const op of f.openings){
      const [x,b,width,height]=op.rectMm,t=y-b-height;
      const door=op.kind==="door",border=Math.min(65,width/4,height/4);
      rect(x,t,width,height,op.kind==="void"?"#f4f8fa":"#354e5e");
      if(op.kind!=="void"){
        rect(x+border,t+border,width-border*2,height-border*2,door?"#547589":"#b3d5e0");
        if(width>1400)rect(x+width/2-22,t,44,height,"#354e5e");
      }
      if(op.hasSill)rect(x-40,y-b,width+80,60,extra?"#00746f":"#658397");
    }
  }
}
function mount(host,{data,buildingId,proposal,focus,send,back,session,readHousing}){
  const abort=new AbortController(),{signal}=abort;
  const saved=session?.initial;
  let source,query,find,result,active=saved?.active||"classic",selected=focus||saved?.focus;
  const insulation={...saved?.insulation};
  host.innerHTML=`<section class="vh-home">
    <div class="vh-head"><button type="button" data-back>← Flächen</button><b></b>
      <span role="status">Wohnbauplan wird gelesen …</span>
      <button type="button" data-apply disabled>Wohnfassaden übernehmen</button></div>
    <div class="vh-body" hidden>
      <div class="vh-context"></div>
      <div class="vh-grid">
        <div><div class="vh-options" aria-label="Fassadensysteme"></div>
          <div class="vh-label"><b>Ansicht</b><select aria-label="Wohnfassade anzeigen"></select></div>
          <svg role="img" aria-label="Ansicht mit den übernommenen Öffnungen"></svg>
          <small class="vh-legend"></small>
        </div>
        <div class="vh-panel">
          <h3></h3><div class="vh-sources"></div>
          <form><label>Dämmung · mm<input name="insulation" type="number" min="20" max="400" required></label>
            <label>Bestand¹ · mm<input name="available" type="number" min="0" max="1000" required></label>
            <label>Überstand · mm<input name="projection" type="number" min="0" max="300" required></label>
            <button type="submit">Berechnen</button></form>
          <div class="vh-stats"></div>
          <div class="vh-section"></div>
          <table><thead><tr><th>Von innen nach außen</th><th>Dicke</th><th>Fläche</th></tr></thead><tbody></tbody></table>
          <small>* Produktdicke laut Hersteller. Übrige Zusatzdicken sind Entwurfsannahmen.</small>
          <p class="vh-sill"></p><small>¹ Vorhandener Überstand der Fensterbank ab Außenkante der Wand. Der Zielüberstand gilt ab neuer Oberfläche.</small>
          <p class="vh-note"></p>
        </div>
      </div>
    </div></section>`;
  const q=s=>host.querySelector(s),form=q("form"),status=q("[role=status]"),apply=q("[data-apply]"),side=q("select");
  q("[data-back]").onclick=back;
  q(".vh-head b").textContent=buildingId+" · Wohnbau";
  form.elements.available.value=saved?.availableMm??80;
  form.elements.projection.value=saved?.projectionMm??40;
  const record=()=>housing.record(result,source,active,selected);
  function draw(){
    const variant=result.variants.find(v=>v.id===active);
    const {product:p,amounts:a}=variant,stock=result.inventory;
    const faces=result.faces.filter(f=>f.id===selected);
    const base=faces[0].base;
    const same=result.faces.filter(f=>base.every((n,i)=>i===1||n===f.base[i])&&f.width===faces[0].width);
    side.value=selected;
    elevation(q("svg"),same,p,a.sillExtensionMm);
    q(".vh-legend").textContent=mm(faces[0].width)+" Wandbreite · "+same.length+" Ebenen · Öffnungen schematisch"+
      (a.changedSills?" · Grün markiert verlängerte Fensterbänke":"");
    for(const b of q(".vh-options").children)b.setAttribute("aria-pressed",String(b.dataset.finish===active));
    q("h3").textContent=p.code+" · "+p.title;
    const refs=q(".vh-sources");refs.replaceChildren();
    for(const s of p.sources){
      const link=node("a",s.name,refs);
      link.href=s.url;link.target="_blank";link.rel="noopener noreferrer";
    }
    if(!p.sources.length)refs.textContent=p.name;
    form.hidden=active==="existing";
    form.elements.insulation.disabled=p.insulationMm==null;
    form.elements.insulation.value=p.insulationMm??"";
    const stats=q(".vh-stats");stats.replaceChildren();
    for(const [label,value] of [["Aufbau",mm(p.depthMm)],["Neue Außenfläche",area(a.addedM2)],
      a.pieceEstimate?["Ca. Stück",fmt(a.pieceEstimate)]:["Laibung zusätzlich",mm(a.revealDepthMm)]]){
      const box=node("div","",stats);node("small",label,box);node("b",value,box);
    }
    const section=q(".vh-section"),table=q("tbody");
    section.replaceChildren();table.replaceChildren();
    const rows=[{name:"Wand · vorhanden",mm:stock.wallMm,color:"#99a8b0"},...p.layers];
    rows.forEach((s,i)=>{
      const strip=node("span","",section);
      strip.style.background=s.color;strip.style.flexGrow=s.mm;strip.title=s.name+" · "+mm(s.mm);
      const tr=node("tr","",table);
      tr.style.setProperty("--layer",s.color);
      node("td",s.name,tr);node("td",mm(s.mm)+(s.source?" *":""),tr);
      node("td",area(i?a.additions[i-1].areaM2:stock.wallM2),tr);
    });
    q(".vh-sill").textContent=a.changedSills?
      a.changedSills+" Fensterbänke um "+mm(a.sillExtensionMm)+" verlängern · "+area(a.sillStripM2)+" zusätzliche Fläche.":
      "Keine Verlängerung der "+stock.sillCount+" Fensterbänke.";
    q(".vh-note").textContent="Entwurfsstand · "+(p.depthMm?stock.hostReview+" ":"")+p.review+
      (p.depthMm?" Systemverträglichkeit ungeprüft.":"");
    apply.disabled=false;
    session?.cache(record());
  }
  function show(){
    const stock=result.inventory;
    q(".vh-context").textContent=(find?"Bestandsplan":"Wohnvorlage")+" · "+stock.host+" "+stock.hostTitle+" · "+area(stock.wallM2)+
      " Nettowand · "+stock.windows+" Fenster · "+stock.doors+(stock.doors===1?" Tür":" Türen")+
      (stock.voids?" · "+stock.voids+(stock.voids===1?" freie Öffnung":" freie Öffnungen"):"")+" · für alle Varianten gemeinsam";
    const choices=q(".vh-options");choices.replaceChildren();
    for(const {product:p,id} of result.variants){
      const button=node("button","",choices);button.type="button";button.dataset.finish=id;
      button.style.setProperty("--finish",p.swatch);
      node("b",p.title,button);node("small",p.name+" · "+mm(p.depthMm),button);
      button.onclick=()=>{
        if(apply.disabled){if(form.reportValidity())recalculate(id);return}
        active=id;draw();status.textContent="Auswahl vorgemerkt.";
      };
    }
    side.replaceChildren();
    const selectedFace=result.faces.find(f=>f.id===selected);
    const fronts=new Map();
    for(const f of result.faces){
      const [x,,z,nx,nz]=f.base,key=[x,z,nx,nz,f.width].join();
      if(!fronts.has(key)){
        const orientation=["Nord","Nordost","Ost","Südost","Süd","Südwest","West","Nordwest"][
          (Math.round(Math.atan2(nx,nz)*4/Math.PI)+8)%8];
        fronts.set(key,f.id);side.add(new Option(orientation+" · "+fmt(f.width/1000)+" m",f.id));
      }
      if(f===selectedFace)selected=fronts.get(key);
    }
    if(!selectedFace)selected=side.value;
    if(!housing.ids.includes(active))active="classic";
    side.onchange=()=>{selected=side.value;draw()};
    draw();q(".vh-body").hidden=false;
  }
  async function calculate(nextActive=active){
    q(".vh-body").inert=true;apply.disabled=true;
    status.textContent="Aufbauten werden berechnet …";
    try{
      const payload={...query,residential:{...query.residential,insulation,
        availableMm:form.elements.available.valueAsNumber,projectionMm:form.elements.projection.valueAsNumber}};
      const next=await send(payload,signal);
      if(signal.aborted)return;
      if(next.operation!=="residential"||next.runId!==query.runId||next.baseRevision!==query.baseRevision||
        next.buildingId!==buildingId||next.variants.length!==housing.ids.length||
        !next.variants.every((v,i)=>v.id===housing.ids[i]))throw Error("Antwort passt nicht zum Wohnbauplan.");
      active=nextActive;result=next;show();
      status.textContent=saved&&saved.basis!==result.designBasis?"Wand oder Öffnungen geändert. Aufbau prüfen.":
        "Alle Mengen gelten für das Gebäude.";
    }catch(error){if(!signal.aborted)status.textContent=error.message}
    finally{if(!signal.aborted)q(".vh-body").inert=false}
  }
  form.oninput=()=>{
    apply.disabled=true;side.disabled=true;
    status.textContent="Geänderte Maße bitte berechnen.";
  };
  function recalculate(id){
    if(!form.elements.insulation.disabled)insulation[active]=form.elements.insulation.valueAsNumber;
    calculate(id).then(()=>{side.disabled=apply.disabled});
  }
  form.onsubmit=e=>{e.preventDefault();recalculate(active)};
  root.VPFacadeInventory?.attach(apply,record,send,id=>{active=id;draw();status.textContent="Auswahl vorgemerkt."});
  apply.onclick=async()=>{
    host.parentElement.inert=true;
    try{
      const value=record();
      if(find&&!housing.matches(value,find()))throw Error("Wohnbauplan geändert. Vergleich erneut öffnen.");
      status.textContent=await session.apply(value);
    }catch(error){status.textContent=error.message}
    finally{if(!signal.aborted)host.parentElement.inert=false}
  };
  (async()=>{
    try{
      const home=await readHousing(proposal,buildingId,signal);
      if(signal.aborted)return;
      find=home.find;
      ({source,query}=housing.request(home.body,buildingId,proposal,data));
      await calculate();
    }catch(error){if(!signal.aborted)status.textContent=error.message}
  })();
  return ()=>abort.abort();
}
root.VPFacadeHousingView={mount};
})(globalThis);
