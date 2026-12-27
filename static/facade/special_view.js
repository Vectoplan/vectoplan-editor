(function(root){
"use strict";
const S=root.VPFacadeSpecial,E=root.VPFacadeExamples;
const fmt=(n,d=2)=>Number(n.toFixed(d)).toLocaleString("de-DE",{maximumFractionDigits:d});
const shades={clear:"Klar",light:"Teilbedruckt",dense:"Dicht bedruckt",open:"Frei"};
function options(node,items){node.replaceChildren(...items.map(([v,t])=>new Option(t,v)))}
function draw(svg,plan,angle,selected,choose,roof){
  svg.replaceChildren();
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const rotate=([x,y,z])=>[x*cos-z*sin,y,x*sin+z*cos];
  const project=p=>{const [x,y,z]=rotate(p);return [x,-.84*y-.54*z]};
  const pts=plan.list.flatMap(c=>c.points.map(project));
  for(const {q} of roof)pts.push(...q.map(project));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  const scale=Math.min(582/w,270/h);
  const xy=p=>{const [a,b]=project(p);return [310+(a-x-w/2)*scale,153+(b-y-h/2)*scale]};
  const shape=(name,attrs,parent=svg)=>{
    const node=document.createElementNS(svg.namespaceURI,name);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    parent.append(node);return node;
  };
  const path=ps=>ps.map(p=>xy(p).map(v=>v.toFixed(2)).join(",")).join(" ");
  if(roof.length){
    const ref=shape("g",{"data-reference":"roof",stroke:"#8096a6","stroke-width":.6,fill:"#dfe9ee"});
    for(const {q} of roof)shape("polygon",{points:path(q)},ref);
  }
  const depth=cell=>{const [,b,c]=rotate(cell.points[4]);return .54*b-.84*c};
  const cells=plan.list.slice().sort((a,b)=>depth(a)-depth(b));
  for(const cell of cells){
    const active=cell.key===selected,open=cell.finish==="open",bad=cell.blocked;
    const g=shape("g",{"data-cell":cell.key});
    const p=cell.points,q=S.pane(p,plan.s?.shape),edge=[p[0],p[1],p[2],p[5],p[8],p[7],p[6],p[3]];
    const curved=!plan.s||plan.s.shape==="formed";
    const fill=cell.color||(cell.finish==="dense"?"#4a748d":cell.finish==="light"?"#95bdc9":S.products[plan.id].color);
    const color=bad?"#b53322":active?"#c25016":"#405f73";
    const label=shape("title",{},g);
    label.textContent=cell.key+" · "+(open?"Frei":cell.role||S.products[plan.id].title);
    shape("polygon",{points:path(curved?edge:q),fill:open?"#fff":bad?"#f5c2ad":fill,stroke:color,
      "stroke-width":active?2.5:bad?1.6:.8,"stroke-dasharray":open?"4,3":"none"},g);
    if(!open&&curved){
      shape("polygon",{points:path([p[1],p[5],p[4],p[3]]),fill:"white",opacity:.18},g);
    }
    if(!open&&plan.s?.shape==="tri")shape("polyline",{points:path([q[0],q[2]]),stroke:color},g);
    if(!open&&plan.id==="point")for(const a of q){
      const [cx,cy]=xy(a.map((x,i)=>.85*x+.15*p[4][i]));
      shape("circle",{cx,cy,r:1.9,fill:"#193746"},g);
    }
    if(!open&&plan.id==="cable")for(const a of q){
      const [cx,cy]=xy(a);shape("circle",{cx,cy,r:2.6,fill:"#1e4254"},g);
    }
    g.onclick=()=>choose(cell.key);
  }
  for(const l of plan.lines||[])shape("polyline",{points:path(l),stroke:"#3c5264","stroke-width":2,"stroke-dasharray":"5,3"});
}
function mount(host,{proposal,open,send}){
  host.innerHTML=`<div class="vs-special">
    <div class="vs-bar"><select aria-label="Gebäude auswählen"></select>
      <select aria-label="Prüfmodell" name="example"></select>
      <span role="status"></span>
      <button type="button" data-fresh hidden>Neu zuordnen</button>
      <button type="button" data-apply disabled>Sonderhaut übernehmen</button></div>
    <div class="vs-product"></div>
    <div class="vs-main" hidden>
      <div>
        <div class="vs-picture">
          <div class="vs-head"><b></b><button type="button" data-context hidden aria-pressed="false">Lage am Dach</button><button type="button" data-rotate>Ansicht drehen ↻</button></div>
          <svg viewBox="0 0 620 310" aria-label="Geometrie der Sonderhaut"></svg>
          <div class="vs-focus"><select name="cell" aria-label="Feld auswählen"></select><span></span></div>
        </div>
        <div class="vs-metrics"></div>
      </div>
      <div class="vs-side">
        <h3></h3><div class="vs-detail"></div><a target="_blank" rel="noopener noreferrer">Hersteller und Referenz ↗</a>
        <div class="vs-config">
          <div class="vs-grid">
            <label>Ausführung<select name="shape"><option value="flat">Ebene Scheibe</option><option value="tri">Zwei Dreiecke</option><option value="formed">Geformt</option></select></label>
            <label>Grenze · mm<input name="tolerance" type="number" min="1" max="150"></label>
            <label><span>Stichhöhe · mm</span><input name="height" type="number" min="0" max="1200"></label>
            <label>Gewähltes Feld<select name="finish"></select></label>
          </div>
          <div class="vs-file">
            <label>Geometrie<select name="source"></select></label>
            <button type="button" data-import>JSON laden</button>
            <input hidden type="file" accept=".json,application/json">
          </div>
          <small class="vs-source"></small>
        </div>
        <div class="vs-legend"></div>
        <div class="vs-check"></div>
        <small class="vs-limit">Abweichungen an 25 Punkten je Feld. Keine statische Prüfung oder Fertigungsfreigabe.</small>
      </div>
    </div></div>`;
  const q=sel=>host.querySelector(sel),building=q(".vs-bar select"),status=q("[role=status]"),
    apply=q("[data-apply]"),fresh=q("[data-fresh]"),file=q("input[type=file]"),
    cards=q(".vs-product"),body=q(".vs-main"),svg=q("svg"),context=q("[data-context]");
  const controls=Object.fromEntries([...host.querySelectorAll("[name]")].map(e=>[e.name,e]));
  const {example,cell,source,finish,height,tolerance,shape}=controls;
  let value,session,plan,angle=.45,version=0,dead=false,showRoof=false;
  const demo=()=>example.value!=="project";
  const active=()=>value.scene[value.active];
  function statusText(text,error=false){status.textContent=text;status.dataset.error=error}
  function select(key){
    const entry=plan.list.find(c=>c.key===key)||plan.list[0],m=entry.metrics;
    cell.value=entry.key;
    q(".vs-focus span").textContent=entry.fixed?"Öffnung aus Fachplanung · gesperrt":
      (entry.role?entry.role+" · ":"")+fmt(m.area)+" m² · Ebene "+fmt(m.planar)+" mm · Dreiecke "+fmt(m.split)+" mm";
    if(!demo()){
      const foil=value.active==="foil";
      options(finish,Object.entries(foil?shades:{clear:"Belegt",open:"Frei"}));
      finish.value=entry.finish;finish.disabled=entry.fixed;
    }
    const reference=showRoof&&!demo()&&active().useImport;
    context.hidden=demo()||!active().useImport;
    context.textContent=reference?"Nur Import":"Lage am Dach";
    context.setAttribute("aria-pressed",String(reference));
    draw(svg,plan,angle,entry.key,select,reference?value.scene.frame.roof:[]);
  }
  function show(save=false){
    const sample=demo(),focus=cell.value;
    body.hidden=false;
    cards.hidden=q(".vs-config").hidden=q(".vs-side a").hidden=apply.hidden=sample;
    const legend=q(".vs-legend");legend.replaceChildren();
    let extra=[];
    if(sample){
      plan=E.build(+example.value);
      q(".vs-head b").textContent=(plan.images.includes("–")?"Bilder ":"Bild ")+plan.images+" · vereinfachte Geometrie";
      q("h3").textContent=plan.title;q(".vs-detail").textContent=plan.note;
      for(const [name,count] of Object.entries(plan.stats.roles)){
        const chip=document.createElement("span");chip.textContent=name+" · "+count;
        chip.style.borderColor=plan.list.find(c=>c.role===name).color;legend.append(chip);
      }
      statusText("Prüfmodell · Projekt bleibt unverändert.");
    }else{
      const id=value.active,v=active(),prod=S.products[id],imported=v.useImport,doc=v.imported?.doc;
      plan=S.model(value.scene,id);
      const {s,stats:m}=plan,rigid=["point","cable"].includes(id);
      for(const b of cards.children)b.setAttribute("aria-pressed",b.dataset.special===id);
      q(".vs-head b").textContent=imported?doc.name:prod.code+" · "+prod.title+" am Dachraster";
      q("h3").textContent=prod.name;q(".vs-detail").textContent=imported&&id==="foil"?
        "Importierte Einzelfläche. Zweite Folie, Luftkammer und Randanschlüsse sind in der Datei nicht definiert.":prod.note;
      q(".vs-side a").href=prod.url;
      shape.parentElement.hidden=tolerance.parentElement.hidden=!rigid;
      tolerance.disabled=s.shape==="formed";height.parentElement.hidden=imported;
      height.min=id==="foil"||id==="screen"?"1":"0";
      height.previousElementSibling.textContent=id==="screen"?"Abstand · mm":"Stichhöhe · mm";
      for(const input of [shape,tolerance,height])input.value=s[input.name];
      options(source,[["native","Tragwerk"],...(doc?[["import","Fachplanung"]]:[])]);
      source.disabled=!doc;source.value=imported?"import":"native";
      q(".vs-source").textContent=imported?doc.name+" · "+doc.revision+" · lokale mm · Lage und Freigabe prüfen. Grau zeigt das Bezugsraster in der Dachansicht.":
        "Lokale XYZ-Punkte · mm · Rolle "+(id==="screen"?"screen":"roof")+" · bis 96 KiB";
      extra=[[s.shape==="formed"?"Bezugsfläche":s.shape==="tri"?"Dreiecksfläche":"Scheibenfläche",m.area,"m²"],
        [id==="point"?"Punkthalter":id==="cable"?"Seilachsen":id==="foil"&&!imported?"Kammern":"Randachsen",
          id==="point"?(s.shape==="tri"?6:4)*m.covered:id==="foil"&&!imported?m.covered:m.edge,
          id==="point"||id==="foil"&&!imported?"St.":"m"]];
      if(save){session.cache(structuredClone(value));statusText("Änderung zum Speichern übernehmen.")}
      else statusText("Tragwerk und Sonderhaut sind getrennt.");
    }
    const m=plan.stats;
    const measures=[["Belegt",plan.list.length-m.open,"Felder"],["Frei",m.open,"Felder"],
      ["Abstand zur Ebene",m.planar,"mm"],["Abstand zu Dreiecken",m.split,"mm"],...extra];
    if(sample)measures.push(["Summe der Flächen",m.area,"m²"],["Zonen",new Set(plan.list.map(c=>c.zone)).size,"St."]);
    q(".vs-metrics").replaceChildren(...measures.map(([title,n,unit])=>{
      const el=document.createElement("div"),v=document.createElement("b");el.textContent=title;
      v.textContent=fmt(n)+" "+(n===1&&unit==="Felder"?"Feld":unit);el.append(v);return el;
    }));
    const hint=q(".vs-check");
    hint.dataset.blocked=!!plan.blocked;
    hint.textContent=sample?"Eigene Modellgeometrie. Maße und Flächen gelten nur für diese Probe.":
      plan.blocked?m.blocked?(m.blocked===1?"1 Feld überschreitet":m.blocked+" Felder überschreiten")+" die Grenze. Teilung oder Form prüfen.":"Mindestens ein Feld belegen.":
      active().useImport?"Importierte Einzelfläche. Keine automatische Anpassung an das Tragwerk.":
      value.active==="screen"?"Die zweite Haut bleibt vom Glasdach getrennt.":"Feld im Modell wählen und die Belegung ändern.";
    apply.disabled=sample||!!plan.blocked;
    options(cell,plan.list.map(c=>[c.key,c.key+(c.blocked?" · prüfen":c.finish==="open"?" · frei":"")]));
    select(focus);
  }
  function update(key,next){
    const s=S.config(active());if(s[key]===next)return;
    const old=s[key];s[key]=next;
    try{show(true)}catch(error){s[key]=old;show();statusText(error.message,true)}
  }
  options(example,[["project","Am Gebäude"],...E.cases.map(([images,title],i)=>[i,images+" · "+title])]);
  example.onchange=()=>{version++;show()};
  for(const id of S.ids){
    const b=document.createElement("button"),info=document.createElement("small"),p=S.products[id];
    b.type="button";b.dataset.special=id;b.textContent=p.code+" · "+p.title;info.textContent=p.name;b.append(info);
    b.onclick=()=>{version++;value.active=id;show(true)};cards.append(b);
  }
  q("[data-rotate]").onclick=()=>{angle+=Math.PI/2;select(cell.value)};
  context.onclick=()=>{showRoof=!showRoof;select(cell.value)};
  cell.onchange=()=>select(cell.value);
  finish.onchange=()=>{
    const edits={...plan.s.edits};
    if(finish.value==="clear")delete edits[cell.value];else edits[cell.value]=finish.value;
    update("edits",edits);
  };
  shape.onchange=()=>update("shape",shape.value);
  for(const field of [height,tolerance]){
    field.onchange=()=>{
      if(field.value===""||!field.validity.valid){
        field.value=plan.s[field.name];statusText("Ganze Zahl von "+field.min+" bis "+field.max+" eingeben.",true);
      }else update(field.name,+field.value);
    };
  }
  source.onchange=()=>{version++;active().useImport=source.value==="import";show(true)};
  q("[data-import]").onclick=()=>file.click();
  file.onchange=async()=>{
    const doc=file.files[0];file.value="";if(!doc)return;
    const current=++version;
    try{
      if(doc.size>98304)throw Error("Datei auf 96 KiB begrenzen.");
      const text=await doc.text();
      if(dead||version!==current)return;
      const data=S.parse(text,value.active);
      const next=S.withFile(value,data);
      value=next;show(true);statusText("Import im Entwurf. Quelle, Lage und Revision vor Übernahme prüfen.");
    }catch(error){if(!dead&&version===current)statusText(error.message,true)}
  };
  function load(){
    version++;showRoof=false;example.value="project";body.hidden=cards.hidden=true;apply.hidden=false;apply.disabled=true;
    fresh.hidden=true;example.disabled=true;
    try{
      session=open(building.value);
      const current=S.snapshot(proposal,building.selectedIndex),saved=session.initial;
      function start(v){
        value=v;fresh.hidden=true;example.disabled=false;show();
      }
      if(saved&&(saved.basis!==current.basis||JSON.stringify(saved.scene.frame)!==JSON.stringify(current.scene.frame))){
        statusText("Raster geändert. Neue Zuordnung vor Übernahme prüfen.",true);
        fresh.hidden=false;fresh.onclick=()=>start(current);return;
      }
      start(saved||current);
    }catch(error){statusText(error.message,true)}
  }
  root.VPFacadeInventory?.attach(apply,()=>value,send,id=>{version++;value.active=id;show(true)});
  apply.onclick=async()=>{
    version++;host.parentElement.inert=true;
    try{
      S.validate(value,ok=>{if(!ok)throw Error("Sonderfläche prüfen.")});
      statusText(await session.apply(structuredClone(value)));
    }catch(error){statusText(error.message,true)}
    finally{host.parentElement.inert=false}
  };
  options(building,proposal.variant.buildings.map((_,i)=>["B"+(i+1),"Wintergarten B"+(i+1)]));
  building.onchange=load;load();
  return ()=>{dead=true;version++};
}
root.VPFacadeSpecialView={mount};
})(globalThis);
