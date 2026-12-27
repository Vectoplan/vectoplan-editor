// 05.2 · Generate one open frame, retain it across both alternatives and all trials.
(function(root){
"use strict";
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const num=n=>fmt.format(n);
const area=n=>num(n)+" m²";
const mm=n=>num(n)+" mm";
const m=n=>num(n/1000)+" m";
const pct=(x,total)=>num(100*x/total)+" %";
function footprint(vertices){
  const y=Math.min(...vertices.map(p=>p[1]));
  const ring=vertices.filter(p=>Math.abs(p[1]-y)<.01).map(([x,,z])=>[Math.round(x),Math.round(z)]);
  if(ring.length!==4)throw Error("Für den Vergleich sind ebene, rechteckige Auflager erforderlich.");
  const center=[0,1].map(k=>ring.reduce((a,p)=>a+p[k],0)/ring.length);
  const angle=([x,z])=>Math.atan2(z-center[1],x-center[0]);
  ring.sort((a,b)=>angle(a)-angle(b));
  return {outer:ring,holes:[]};
}

function snapshot(proposal,request,buildingId){
  const {query,recipe,variant,originXZ=[0,0]}=proposal;
  const row=variant.buildings.find((_,i)=>"B"+(i+1)===buildingId);
  if(!row||!["office","school"].includes(query.kind))throw Error("Büro oder Schule auswählen.");
  const options={...recipe,...row,kind:query.kind,count:variant.metrics.floors,rise:query.rise,
    stage:"technical",params:{...recipe.params,facade:false}};
  const {parts}=root.VPRecipes.build(options);
  const planes=[],obstacles=[],meshes=[];
  for(const {key,body} of parts){
    const {role,mesh_mm:mesh,preview_base_mm:base}=body;
    const vertices=mesh.vertices.map(([x,y,z])=>[x-originXZ[0],y+base,z-originXZ[1]]);
    meshes.push({key,role,vertices,faces:mesh.faces});
    if(role==="slab"||role==="roof"){
      const levels=[...new Set(vertices.map(p=>Math.round(p[1])))].sort((a,b)=>a-b);
      if(levels.length!==2)throw Error("Für den Vergleich sind horizontale Platten erforderlich.");
      const [bottom,top]=levels;
      planes.push({id:key,role,yMm:role==="roof"?top:bottom,thicknessMm:top-bottom,footprint:footprint(vertices)});
    }else if((role==="column"||role==="wall")&&base<2300)obstacles.push(footprint(vertices));
  }
  const revision=request.baseRevision;
  const structure={id:"recipe-"+buildingId+"-"+revision,source:"recipe",revision,formRevision:revision,planes,obstacles};
  return {buildingId,structure,meshes,parts,recipe:options};
}

function payload(request,frame,options,runId){
  return {...request,operation:"compare",runId,
    revisions:{form:request.baseRevision,structure:frame.structure.revision},
    comparison:{...options,buildingId:frame.buildingId,structure:frame.structure}};
}

function read(request,result,expectedHash){
  const c=request.comparison;
  if(!result?.ok || result.schema!==request.schema || result.operation!=="compare" ||
     result.runId!==request.runId || result.baseRevision!==request.baseRevision ||
     result.revisions?.structure!==c.structure.revision || result.revisions.form!==c.structure.formRevision ||
     result.buildingId!==c.buildingId || result.structureId!==c.structure.id ||
     !result.structureHash || (expectedHash && result.structureHash!==expectedHash) ||
     !result.faces?.length || result.variants?.length!==2 ||
     !result.variants.every((v,i)=>v.id==="AB"[i]&&v.zones.length===result.faces.length&&
       v.zones.every((z,j)=>z.faceId===result.faces[j].id&&z.fields&&z.anchors)))
    throw Error("Fassaden und Tragwerk haben unterschiedliche Stände.");
  for(const pin of c.fixedWindows||[]){
    const index=result.faces.findIndex(f=>f.id===pin.faceId);
    if(index<0||!result.variants.every(v=>v.zones[index].fields.some(f=>f.kind==="F04"&&f.locked&&
        f.rectMm.every((value,k)=>Math.abs(value-pin.rectMm[k])<.00001))))
      throw Error("Ein fixiertes Fenster hat seine Lage verloren.");
  }
  for(const v of result.variants){
    const config=c.systems?.[v.id];
    if(!config)continue;
    if(config.pitchMm!==v.pitchMm||v.amounts.manualFields!==config.edits.length||
       !config.edits.every(e=>v.zones.find(z=>z.faceId===e.faceId)?.fields.some(f=>f.manual&&f.kind===e.kind&&
        f.rectMm.every((value,k)=>Math.abs(value-e.rectMm[k])<.00001))))
      throw Error("Bearbeitung von Variante "+v.id+" ist unvollständig.");
  }
  if(c.detailAtMm!=null){
    const d=result.detail;
    if(!d||d.faceId!==c.faceId||d.spanMm[0]!==d.axesMm[d.bay]||d.spanMm[1]!==d.axesMm[d.bay+1]||
        c.detailAtMm<d.spanMm[0]||c.detailAtMm>d.spanMm[1]||d.variants?.length!==2||
        !d.variants.every((v,i)=>{
          const axes=result.variants[i].zones.find(z=>z.faceId===c.faceId)?.axesMm;
          return v.id==="AB"[i]&&v.parts&&v.layers&&v.anchors&&axes&&
            v.spanMm[0]===axes[v.bay]&&v.spanMm[1]===axes[v.bay+1]&&
            v.spanMm[0]<=d.spanMm[0]&&v.spanMm[1]>=d.spanMm[1];
        })||
        d.sections?.length!==6||!d.sections.every(s=>s.checks?.length===2&&s.plates)||
        d.requirements?.schema!=="vp-facade-support/1"||d.requirements.structureHash!==result.structureHash||
        d.requirements.faceId!==c.faceId||d.requirements.trial!==(c.trial||"base")||
        !d.variants.every(v=>v.connections?.supports?.length===v.anchors.length&&
           v.connections.loads?.productRevision===result.variants[v.id==="A"?0:1].reference.revision))
      throw Error("Der Aufbau passt nicht zum angeforderten Achsfeld.");
  }
  return result;
}

function elevation(host,z,v,entry,pick){
  const W=z.widthMm,H=z.heightMm,pad=Math.max(90,W*.012);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox",[-pad,-pad,W+2*pad,H+2*pad].join(" "));
  svg.setAttribute("aria-label","Ansicht von außen");
  function add(name,props,title){
    const item=document.createElementNS(svg.namespaceURI,name);
    for(const [k,value] of Object.entries(props))item.setAttribute(k,value);
    if(title){
      const t=document.createElementNS(svg.namespaceURI,"title");
      t.textContent=title;item.append(t);
    }
    svg.append(item);
    return item;
  }
  const rect=([x,y,w,h],fill,label)=>add("rect",{x,y:H-y-h,width:w,height:h,fill,
    stroke:"#243a4b","stroke-width":10},label+" · "+mm(w)+" × "+mm(h));
  rect([0,0,W,H],v.product.timber?"#805439":"#263c4f","Bezugsfläche");
  for(const p of z.panelsMm||[])rect(p,v.product.swatch,"Tafel");
  const badGlazing=new Set(z.issues.filter(e=>e.code==="INFILL_DEPTH").map(e=>e.xMm));
  for(const f of z.fields){
    const [x,y,w,h]=f.rectMm;
    if(f.kind==="F08"){
      rect(f.rectMm,"#f7fafb","Freifeld");
      add("path",{d:`M${x} ${H-y-h}l${w} ${h}m0 ${-h}l${-w} ${h}`,stroke:"#963922","stroke-width":22});
      continue;
    }
    if(v.id==="A"&&f.kind==="F01")continue;
    const half=(v.product.sightMm||100)/2;
    const portal=v.id==="B"&&entry?.rectMm;
    const over=portal&&x===portal[0];
    const left=over?0:(x===0||portal&&x===portal[0]+portal[2])?2*half:half;
    const right=over?0:(Math.abs(x+w-W)<.01||portal&&Math.abs(x+w-portal[0])<.01)?2*half:half;
    const bot=y===0||over?2*half:half,top=Math.abs(y+h-H)<.01?2*half:half;
    if(w<=left+right||h<=bot+top)continue;
    rect([x+left,y+bot,w-left-right,h-bot-top],
      {F01:"#536f84",F02:"#acd8e7",F04:"#4d9d9a"}[f.kind],f.kind+" · Ansicht");
    if(f.kind==="F04")add("path",{d:`M${x+half} ${H-y-half}l${w/2-half} ${2*half-h}l${w/2-half} ${h-2*half}`,
      stroke:"#f7ffff",fill:"none","stroke-width":24});
    if(f.locked||f.kind==="F02"&&badGlazing.has(x))
      add("rect",{x,y:H-y-h,width:w,height:h,fill:"none",stroke:f.locked?"#ffcd42":"#d31d42",
        "stroke-width":Math.min(90,w*.12)},f.locked?"Fixierter Öffnungsflügel":"Glasdicke prüfen");
  }
  if(entry)rect(entry.rectMm,"#efab4b","Fixierter Eingang");
  for(const problem of z.issues.filter(e=>e.code==="MISSING_REVEAL")){
    const [x,y,u,t]=problem.lineMm;
    add("line",{x1:x,y1:H-y,x2:u,y2:H-t,stroke:"#d31d42","stroke-width":Math.min(140,pad)},
      "K04 · Leibungsabschluss fehlt");
  }
  for(const a of z.anchors){
    const bad=z.issues.some(e=>e.end===a.end&&e.xMm===a.xMm);
    add("circle",{cx:a.xMm,cy:a.end==="head"?0:H,r:Math.min(pad*.7,bad?170:55),
      fill:bad?"#d31d42":"#355368",stroke:"white","stroke-width":12},
      (a.supportId||"Auflager fehlt")+" · "+mm(a.reachMm));
  }
  for(const f of z.fields){
    const [x,y,w,h]=f.rectMm;
    if(y!==z.bandsMm[0]||w<500||H<1800)continue;
    if(f.manual)add("rect",{x,y:H-y-h,width:w,height:h,fill:"none",stroke:"#8047b1","stroke-width":2.5,
      "vector-effect":"non-scaling-stroke"});
    if(pick){
      const hit=add("rect",{x,y:H-y-h,width:w,height:h,fill:"transparent",cursor:"pointer",
        "data-field-x":x},(f.manual?"Manuell · ":"")+f.kind+" · "+mm(w)+" × "+mm(h)+" · Bearbeiten");
      hit.onclick=()=>pick(x);
    }
  }
  host.replaceChildren(svg);
}

function showDetails(host,response,v,index){
  const z=v.zones[index],p=v.product,a=v.amounts,entry=response.entry;
  const rows=v.id==="A"?[
    ["Ausfachung",area(a.wallM2)],["Fenstergruppen",num(a.openings)],["Tafelzuschnitte",num(a.panels)],
    ["Tafeln nach Fugenabzug",area(a.panelM2)],["Tafelmasse",num(a.panelKg)+" kg"],
    ["Leibung und Sturz",num(a.revealsM)+" m"],
    ["Tafelbedarf geschätzt",v.stock.complete?num(v.stock.count)+" Stück":"unvollständig"],
    ["Rest inkl. Sägeschnitt",v.stock.complete?area(v.stock.offcutM2):"–"]
  ]:[
    ["Pfosten je Abschnitt",num(a.mullions)+" · "+num(a.mullionM)+" m"],
    ["Innere Riegel und Stürze",num(a.transoms)+" · "+num(a.transomM)+" m"],
    ["Davon zwischen Pfosten",num(a.clearTransomM)+" m"],
    ["Opake Felder",num(a.opaqueFields)],["Transparente Felder nach Profilabzug",area(a.visibleInfillM2)]
  ];
  rows.unshift(["Belegte Fläche inkl. Eingang",area(a.grossM2)]);
  if(a.freeM2)rows.push(["Bewusst frei",area(a.freeM2)]);
  rows.push(["Festfelder / Öffnungsflügel",a.fixed+" / "+a.operable],["Öffenbare Feldfläche",area(a.openableM2)],
            ["Opake Feldfläche",area(a.opaqueM2)],["Auflagerprüfpunkte",num(a.anchorChecks)]);
  const links=v.id==="A"?[response.wall,p,v.window]:[p,v.window];
  const info=v.id==="A"?p.widthMm+" × "+p.heightsMm.join(" oder ")+" mm · "+p.thicknessMm+
    " mm · "+num(p.kgM2)+" kg/m²":p.timber?"Holzprofile · Systembreite "+p.sightMm+" mm":
    "Profilansicht "+p.sightMm+" mm";
  const issueText=e=>{
    const loc=" · "+m(e.xMm)+(e.end==="head"?" oben":e.end==="foot"?" unten":"");
    switch(e.code){
      case "CLEARANCE":return "Durchgang "+mm(entry.clearMm)+" · "+mm(e.errorMm)+" fehlen";
      case "REACH":return e.supportId+" · "+mm(e.reachMm)+" Ausladung, "+mm(e.errorMm)+" außerhalb des Entwurfsbereichs"+loc;
      case "MISSING_SUPPORT":return "Auflager fehlt"+loc;
      case "MISSING_REVEAL":return "K04 · Leibungsabschluss fehlt"+loc;
      case "BLOCKED_JOINT":return "K07 · Bewegungsfuge blockiert · "+mm(e.errorMm)+" fehlen"+loc;
      case "OPEN_EDGE":return "Freifeld · Randabschluss prüfen"+loc;
      case "LIMIT":return "Außengrenze um "+mm(e.errorMm)+" überschritten";
      case "PROFILE_TOO_WIDE":return "Profil zu breit"+loc;
      case "INFILL_DEPTH":return "Festglas "+mm(v.fixedGlassMm)+" · "+mm(e.errorMm)+" außerhalb des Einbaubereichs"+loc;
      default:return "Tafel kleiner als Fuge"+loc;
    }
  };
  host.innerHTML=`
    <div class="fc-chips"></div><div class="fc-issues" role="status"></div>
    <div class="fc-refs"><b>Herstellerbezug</b><div></div><p></p></div>
    <details open><summary>Bauteile · gesamtes Gebäude</summary><dl></dl></details>
    <details><summary>Formate · gewählte Fläche</summary><div class="fc-sizes"></div></details>
    <details><summary>Aufbau und Annahmen</summary><ol></ol><p></p></details>
    <details><summary>Auflager · gewählte Fläche</summary><div class="fc-anchors"></div></details>`;
  const el=s=>host.querySelector(s);
  el(".fc-chips").textContent=v.codes.join(" + ");
  const issues=el(".fc-issues");
  const addIssue=text=>{const line=document.createElement("div");line.textContent=text;issues.append(line)};
  if(!entry)addIssue("Kein freier Eingang mit 3,40 × 2,30 m gefunden.");
  if(response.excluded.length)addIssue(response.excluded.length+" gesperrte oder ungeklärte Flächen ausgelassen.");
  if(v.issueCount)addIssue(v.issueCount+" Konflikt"+(v.issueCount===1?"":"e")+" im Gebäude");
  for(const error of z.issues.slice(0,5))addIssue(issueText(error));
  if(z.issues.length>5)addIssue("Weitere Konflikte auf dieser Fläche · "+(z.issues.length-5));
  for(const ref of links){
    const link=document.createElement(ref.url?"a":"span");
    link.textContent=ref.name;
    if(ref.url){
      link.href=ref.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent+=" ↗";
    }
    el(".fc-refs div").append(link);
  }
  el(".fc-refs p").textContent=(p.neutral?"Entwurfsannahmen · ":"")+info+" · Fensterkandidat mit "+v.window.depthMm+" mm Bautiefe"+
    (p.infillRangeMm?" · Einbaustärke "+p.infillRangeMm.join("–")+" mm für die Fassade":"");
  if(v.reference)el(".fc-refs p").textContent+=" · Datenstand "+v.reference.revision.slice(0,8)+
    (p.neutral?"":" · Kombination und Bezug ungeprüft");
  for(const [label,value] of rows){
    const dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=label;dd.textContent=value;el("dl").append(dt,dd);
  }
  if(v.stock){
    const note=document.createElement("p");
    note.textContent=v.stock.formats.map(t=>t.count+" × "+t.widthMm+" × "+mm(t.heightMm)).join(" · ")+
      " · Streifenweise Aufteilung mit "+mm(v.stock.kerfMm)+" Schnittfuge, ohne Drehung oder Besäumung.";
    el("dl").after(note);
  }
  const grouped=new Map();
  function size(label,w,h){
    const key=label+" · "+num(w)+" × "+mm(h);
    grouped.set(key,(grouped.get(key)||0)+1);
  }
  for(const [,,w,h] of z.panelsMm||[])size("Tafel",w,h);
  for(const [,,w,h] of z.openingsMm||[])size("Wandöffnung",w,h);
  for(const {kind,rectMm:[,,w,h]} of z.fields){
    if(kind!=="F01"||v.id==="B")size(kind+" Feld",w,h);
  }
  for(const [label,n] of grouped){
    const item=document.createElement("div");
    item.textContent=n+" × "+label;el(".fc-sizes").append(item);
  }
  for(const layer of v.layers){
    const li=document.createElement("li");li.textContent=layer;el("ol").append(li);
  }
  el("details p").textContent="Studienwerte für die Ausladung "+v.reachMm.join("–")+" mm. "+
    (v.id==="A"?"Fuge "+response.jointMm+" mm. Die Tafelmasse gilt für die Zuschnitte. ":
      "Profilabzug ohne Einsatzrahmen. ")+
    "Achslängen je Abschnitt. Anschluss, Öffnungsmaße und Systemkombination projektbezogen prüfen.";
  for(const a of z.anchors){
    const line=document.createElement("div");
    line.textContent=m(a.xMm)+(a.end==="head"?" oben":" unten")+" · "+(a.supportId||"fehlt")+" · "+mm(a.reachMm);
    el(".fc-anchors").append(line);
  }
}

function drawPair(container,data,index,meshes,angle,choose){
  for(const variant of data.variants){
    const card=document.createElement("article");
    const z=variant.zones[index],a=z.amounts,product=variant.product;
    card.innerHTML=`<header><b></b><a target="_blank" rel="noopener noreferrer"></a></header>
      <canvas width="1040" height="476"></canvas>
      <div class="fc-elevation"></div><div class="fc-figures"></div>
      <div class="fc-parts"></div><div class="fc-issues"></div>`;
    const get=s=>card.querySelector(s);
    get("b").textContent=variant.id+" · "+variant.name;
    get("a").textContent=product.name+(product.url?" ↗":" · Annahme");
    if(product.url)get("a").href=product.url;
    get("canvas").setAttribute("aria-label","Gebäude mit "+variant.name);
    root.VPFacadeScene.draw(get("canvas"),meshes,angle,data,variant,choose);
    elevation(get(".fc-elevation"),z,variant,data.entry?.faceId===z.faceId?data.entry:null);
    for(const [label,value] of [["Transparent",area(a.glazedM2)],["Opak",area(a.opaqueM2)],
      ["Öffenbar",area(a.openableM2)],["Prüfpunkte",num(a.anchorChecks)]]){
      const item=document.createElement("div"),figure=document.createElement("b");
      figure.textContent=value;item.append(label,figure);get(".fc-figures").append(item);
    }
    get(".fc-parts").textContent=variant.id==="A"?
      a.openings+" Fenstergruppen · "+a.panels+" Zuschnitte · "+num(a.panelKg)+" kg Tafeln":
      a.mullions+" Pfosten · "+a.transoms+" Riegel · "+area(a.visibleInfillM2)+" nach Profilabzug";
    if(variant.issueCount){
      const here=z.issues.length;
      get(".fc-issues").textContent=variant.issueCount+
        (variant.issueCount===1?" Konflikt":" Konflikte")+" im Gebäude · "+here+" im Abschnitt";
    }
    container.append(card);
  }
}

function mount(host,frame,request,send,back,focus,session,preselect){
  host.innerHTML=`
    <div class="fc-line"><button data-back>← Flächen</button><b></b>
      <button data-fc-load>Neu berechnen</button><button data-fc-undo disabled>Rückgängig</button>
      <button data-fc-redo disabled>Wiederholen</button><button data-fc-apply disabled>Beide übernehmen</button></div>
    <div class="fx-link" hidden><button type="button" data-shells>Außenschalen · Büro und Parkhaus</button>
      <button type="button" data-functions>Aktive Systeme · PV, Grün und Medien</button>
      <button type="button" data-balance>Bilanz A · B · C</button><small></small></div>
    <label class="fc-project">In der 3D-Hauptszene
      <select name="displaySystem" aria-label="Fassade in der 3D-Hauptszene">
        <option value="A">A · Lochfassade</option><option value="B">B · Pfosten-Riegel</option>
      </select><small>Mit offenem Tragwerk erstellen · später direkt am Modell wechseln</small></label>
    <div class="fc-controls">
      <label>A · Faserzement<select name="panel"><option value="tectiva">EQUITONE [tectiva]</option></select></label>
      <label>B · Pfosten-Riegel<select name="profile"><option value="fws50">Schüco FWS 50</option></select></label>
      <label hidden>B · Festglas in mm<select name="glass"><option>32</option><option selected>48</option><option>64</option><option>70</option></select></label>
      <label>A · Raster mm<select name="pitch"><option>1200</option><option selected>1500</option><option>1800</option></select></label>
      <label>B · Raster mm<select name="pitchB"><option>1200</option><option selected>1500</option><option>1800</option></select></label>
      <label>Prüffall<select name="trial"><option value="base">Ausgangslage</option><option value="shift">Auflager 100 mm zurück</option><option value="missing">Auflager fehlt</option><option value="portal">Leibung je 120 mm</option><option value="reveal">Leibung fehlt</option><option value="blocked">Fuge blockiert</option></select></label>
    </div>
    <output class="fc-status"></output>
    <div class="fc-content" hidden>
      <div class="fx-shells" hidden></div>
      <div class="fc-tabs"><button data-view="frame">Tragwerk</button>
        <button data-view="A"><b>A · Lochfassade</b><span></span></button>
        <button data-view="B"><b>B · Pfosten-Riegel</b><span></span></button>
        <button data-view="both">A + B vergleichen</button>
        <button data-view="detail">3D-Aufbau</button></div>
      <div class="fc-jump" hidden></div>
      <div class="fc-assembly" hidden></div>
      <div class="fc-grid"><div class="fc-left">
        <div class="fc-scene"><canvas width="1440" height="660" aria-label="Räumliche Fassadenansicht"></canvas>
          <div><button aria-label="Nach links drehen" data-left>↶</button><button aria-label="Nach rechts drehen" data-right>↷</button></div></div>
        <div class="fc-pair" hidden></div>
        <div class="fc-line fc-pair-nav" hidden><span></span>
          <button data-turn-left aria-label="Beide nach links drehen">↶</button>
          <button data-turn-right aria-label="Beide nach rechts drehen">↷</button></div>
        <div class="fc-entry"></div>
        <div class="fc-line"><select aria-label="Fassadenabschnitt"></select><button data-focus>Zur Fläche</button><button data-issue>Zum Konflikt</button></div>
        <div class="fc-elevation fc-single"></div>
        <div class="fc-line fc-window" hidden><select aria-label="Öffnungsflügel im Abschnitt"></select>
          <button data-pin>Flügel fixieren</button><button data-unpin>Alle lösen</button></div>
        <div class="fc-foot"></div>
      </div><aside class="fc-side"><div class="fc-edit" hidden>
        <b></b><small></small>
        <select aria-label="Feld im mittleren Fassadenband"></select>
        <div><button data-kind="F01">Geschlossen</button><button data-kind="F02">Festverglasung</button>
          <button data-kind="F04">Öffnungsflügel</button><button data-kind="F08">Freifeld</button></div>
        <button data-kind="auto">Automatik wiederherstellen</button>
      </div><div class="fc-details"></div></aside></div>
    </div>
    <div class="vf-note">Violett = manuell · Gelb = gemeinsam fixiert · Montagebezug 360 mm angenommen · Befestigung und Produktkombination ungeprüft. Beide Entwürfe mit „Beide übernehmen“ ins Quartier übernehmen.</div>`;
  const el=s=>host.querySelector(s),select=el(".fc-line select");
  const panel=el('[name="panel"]'),profile=el('[name="profile"]'),pitch=el('[name="pitch"]'),trial=el('[name="trial"]');
  const glass=el('[name="glass"]'),sash=el(".fc-window select"),pin=el("[data-pin]");
  const undo=el("[data-fc-undo]"),status=el(".fc-status"),content=el(".fc-content");
  const pitchB=el('[name="pitchB"]'),redo=el("[data-fc-redo]"),apply=el("[data-fc-apply]");
  const history=[],future=[],editing=root.VPFacadeEdits,positions=new Map();
  const display=el('[name="displaySystem"]');
  const shellButton=el("[data-shells]"),shellHost=el(".fx-shells"),S=root.VPFacadeShells;
  const office=!!session&&frame.recipe.kind==="office"&&!!S;
  const functionButton=el("[data-functions]"),F=root.VPFacadeActive;
  const activeSystems=!!session&&!!F&&["office","school"].includes(frame.recipe.kind);
  const balanceButton=el("[data-balance]"),balance=root.VPFacadeBalance?.create();
  let balanceOpen=false,lastQuery;
  balanceButton.hidden=!activeSystems||!balance;
  let functions=null,functionOpen=false,fieldKey=null;
  shellButton.hidden=!office;functionButton.hidden=!activeSystems;
  let layers=null,shellOpen=false;
  display.parentElement.hidden=!session;
  apply.hidden=!session;
  let active="A",index=0,angle,seq=0,current,controller,accepted,pins=[];
  let detailAtMm=0,mode="open",edits={A:[],B:[]},restoring=false,detached=false;
  function faceAngle(face){
    return Math.atan2(face.normal[0],face.normal[2])-.58;
  }
  const values=()=>({panel:panel.value,profile:profile.value,pitch:pitch.value,trial:trial.value,
    glass:glass.value,pitchB:pitchB.value,active,display:display.value,focus,pins,edits,detailAtMm,mode,layers,functions});
  const restore=s=>{
    panel.value=s.panel;profile.value=s.profile;pitch.value=s.pitch;trial.value=s.trial;
    glass.value=s.glass;active=s.active;focus=s.focus;pins=s.pins;detailAtMm=s.detailAtMm;mode=s.mode;
    pitchB.value=s.pitchB;edits=s.edits;display.value=s.display||"A";
    layers=s.layers||s.scene?.layers||null;
    functions=s.functions||s.scene?.functions||null;
    if(functions)F.validate(functions,ok=>{if(!ok)throw Error("Aktive Systeme prüfen.")});
  };
  function actions(){
    balanceButton.disabled=!accepted||detached;
    balanceButton.title=layers&&!F.available(layers)?"Außenschalen auf demselben Gebäude vergleichen":"";
    undo.disabled=!history.length;redo.disabled=!future.length;
    apply.disabled=!accepted||detached;
    el(".fx-link").hidden=!(office||activeSystems)||content.hidden||detached;
    if(office||activeSystems){
      const id=functions?.[display.value].selected;
      const fn=id&&id!=="off"?F.catalog[id].title:"";
      const paused=fn&&!F.available(layers);
      el(".fx-link small").textContent=paused?"Aktive Systeme pausiert · "+S.catalog[S.id(layers)].name:
        fn?fn+(functionOpen?"":" · Grundmengen vor Austausch"):layers?
          (layers.mode==="park"?"Parkhausstudie · ":"Büro · ")+S.catalog[S.id(layers)].name:"";
      display.parentElement.hidden=!!layers&&!S.isPrimary(layers);
      apply.textContent=layers||functions?"Fassaden übernehmen":"Beide übernehmen";
    }
  }
  function accept(){
    accepted=values();
    if(!detached)session?.cache({...editing.record(accepted,current),layers,functions});
    actions();
  }
  function remember(){
    if(accepted){history.push(accepted);if(history.length>25)history.shift()}
    future.length=0;actions();
  }
  function choose(i){
    if(i===index)return;
    focus=current.faces[i].id;
    if(["shift","missing","blocked","reveal"].includes(trial.value)){trial.value="base";reload();return}
    index=i;draw();accept();
  }
  function connectionLinks(data){
    const links=el(".fc-jump");
    links.replaceChildren();
    const labels={MISSING_SUPPORT:"Auflager fehlt",REACH:"Ausladung prüfen",
      MISSING_REVEAL:"Leibungsabschluss fehlt",BLOCKED_JOINT:"Bewegungsfuge blockiert"};
    for(const variant of data.variants){
      const zone=variant.zones[index];
      const issues=zone.issues.filter(e=>labels[e.code]);
      const code={missing:"MISSING_SUPPORT",shift:"REACH",blocked:"BLOCKED_JOINT",reveal:"MISSING_REVEAL"}[data.trial];
      const currentBay=active==="detail"&&mode==="connections"?
        data.detail.variants.find(v=>v.id===variant.id):null;
      const visible=e=>currentBay&&e.xMm>=currentBay.spanMm[0]&&
        (e.xMm<currentBay.spanMm[1]||(e.end&&e.xMm===currentBay.spanMm[1]));
      const issue=issues.find(e=>e.code===code)||issues.find(e=>!visible(e))||issues[0];
      if(!issue)continue;
      const x=issue.xMm,door=data.entry?.faceId===zone.faceId&&data.entry.rectMm;
      // Enter the jamb from the adjacent bay and a missing closure from the opening side.
      const before=issue.side==="right"||x===zone.widthMm||(door&&x===door[0]&&issue.end);
      const target=Math.max(0,Math.min(zone.widthMm,x+(before?-.001:.001)));
      const button=document.createElement("button");
      button.textContent=variant.id+" · "+labels[issue.code]+" bei "+mm(x)+" →";
      button.onclick=()=>{detailAtMm=target;active="detail";mode="connections";reload()};
      links.append(button);
    }
    if(!links.childNodes.length&&data.trial==="reveal")links.textContent="Kein Fenster- oder Türanschluss in diesem Abschnitt.";
    links.hidden=!links.childNodes.length;
  }
  function windowControls(zone){
    const windows=zone?.fields.filter(f=>f.kind==="F04")||[];
    const old=sash.value;
    sash.replaceChildren();
    for(const f of windows){
      const [x,,w,h]=f.rectMm;
      sash.add(new Option((f.locked?"Fixiert":"Flügel")+" bei "+m(x)+" · "+num(w)+" × "+mm(h),String(x)));
    }
    if(windows.some(f=>String(f.rectMm[0])===old))sash.value=old;
    const selected=()=>windows[sash.selectedIndex];
    sash.onchange=()=>{
      const full=pins.length>=256&&!selected()?.locked;
      pin.disabled=full;
      pin.textContent=full?"256 Flügel fixiert":selected()?.locked?"Für beide lösen":"Für beide fixieren";
    };
    sash.onchange();
    pin.onclick=()=>{
      const item=selected();
      if(!item)return;
      const key=zone.faceId,rect=item.rectMm;
      pins=item.locked?pins.filter(p=>p.faceId!==key||p.rectMm[0]!==rect[0]):
        pins.concat({faceId:key,rectMm:rect.slice()});
      reload();
    };
    el(".fc-window").hidden=!zone||(!windows.length&&!pins.length);
    pin.hidden=sash.hidden=!windows.length;
    el("[data-unpin]").hidden=!pins.length;
    el("[data-unpin]").textContent="Alle lösen ("+pins.length+")";
    el("[data-unpin]").onclick=()=>{pins=[];reload()};
  }
  function draw(){
    const data=current;
    balance?.cancel();
    shellHost.hidden=!shellOpen&&!functionOpen&&!balanceOpen;
    balanceButton.textContent=balanceOpen?"← Grundfassaden bearbeiten":"Bilanz A · B · C";
    shellButton.textContent=shellOpen?"← Grundfassaden bearbeiten":"Außenschalen · Büro und Parkhaus";
    functionButton.textContent=functionOpen?"← Grundfassaden bearbeiten":"Aktive Systeme · PV, Grün und Medien";
    host.classList.toggle("fx-open",!shellHost.hidden);
    if(balanceOpen){
      balance.show(shellHost,data,lastQuery,functions,Number(glass.value),send,(family,id,system)=>{
        balanceOpen=false;
        (family==="profile"?profile:panel).value=id;
        active=display.value=system;
        reload();
      },(i,system,x)=>{
        balanceOpen=false;
        index=i;focus=data.faces[i].id;active=system;angle=faceAngle(data.faces[i]);
        const zone=data.variants[system==="A"?0:1].zones[i];
        const at=zone.axesMm.find(a=>Math.abs(a-x)<.001);
        positions.set(system+"/"+focus,at);
        draw();accept();
      });
      return;
    }
    if(functionOpen){
      const scene=root.VPFacadeProject.snapshot(data,frame.recipe);
      root.VPFacadeActiveView.show(shellHost,scene,display.value,functions||F.create(),layers,index,fieldKey,
        (action,i,key)=>{
          if(action){
            remember();
            if(action.resume)layers=S.change(layers,{mode:"office",id:"base"});
            else functions=F.change(functions||F.create(),display.value,action);
            status.textContent="Änderungen mit „Fassaden übernehmen“ speichern.";
          }
          index=i;focus=data.faces[i].id;fieldKey=key;draw();accept();
        });
      return;
    }
    if(shellOpen){
      const scene=root.VPFacadeProject.snapshot(data,frame.recipe);
      root.VPFacadeShellView.show(shellHost,scene,display.value,layers||S.create("office"),index,
        (next,i)=>{
          if(next!==layers){remember();layers=next;status.textContent="Änderungen an der Hülle zum Speichern übernehmen."}
          index=i;focus=data.faces[i].id;accept();
        },(i,x)=>{
          index=i;focus=data.faces[i].id;active=display.value;angle=faceAngle(data.faces[i]);
          positions.set(active+"/"+focus,x);shellOpen=false;draw();accept();
        });
      return;
    }
    const v=data.variants.find(v=>v.id===active);
    el(".fc-line b").textContent=frame.buildingId+" · "+frame.parts.length+" Tragwerksteile · Auflagerstand "+data.structureHash.slice(0,8);
    for(const tab of host.querySelectorAll("[data-view]"))tab.setAttribute("aria-pressed",tab.dataset.view===active);
    for(const variant of data.variants){
      const a=variant.amounts;
      el('[data-view="'+variant.id+'"] span').textContent=area(a.glazedM2)+" transparent · "+pct(a.glazedM2,a.grossM2);
    }
    const entry=data.entry;
    el(".fc-entry").textContent=entry?"Eingang fixiert · "+mm(entry.rectMm[2])+" × "+mm(entry.rectMm[3])+
      " · lichte Breite "+mm(entry.clearMm)+" · Ziel "+mm(entry.minimumMm):"Eingang offen · Lage prüfen";
    const both=active==="both",pair=el(".fc-pair");
    pair.replaceChildren();
    el(".fc-side").hidden=both;
    el(".fc-edit").hidden=true;
    const detail=el(".fc-assembly");
    connectionLinks(data);
    detail.replaceChildren();
    el(".fc-grid").hidden=active==="detail";
    detail.hidden=active!=="detail";
    if(active==="detail"){
      el(".fc-scene canvas").onclick=null;
      root.VPFacadeAssembly.show(detail,data,index,mode,
        x=>{detailAtMm=x;reload()},
        value=>{mode=value;draw();accept()});
      return;
    }
    pair.hidden=el(".fc-pair-nav").hidden=!both;
    el(".fc-grid").classList.toggle("fc-dual",both);
    el(".fc-scene").hidden=el(".fc-details").hidden=both;
    const canvas=el(".fc-scene canvas");
    if(both){
      canvas.onclick=null;
      const z=data.variants[0].zones[index];
      el(".fc-pair-nav span").textContent="Abschnitt "+(index+1)+" · "+m(z.widthMm)+" × "+m(z.heightMm)+
        " · "+area(z.amounts.grossM2)+" je Variante";
      drawPair(pair,data,index,frame.meshes,angle,choose);
    }else root.VPFacadeScene.draw(canvas,frame.meshes,angle,data,v,choose);
    select.value=index;
    const z=(both?data.variants[0]:v)?.zones[index],issues=el("[data-issue]");
    windowControls(z);
    issues.hidden=both?!data.variants.some(item=>item.issueCount):!v?.issueCount;
    issues.onclick=()=>{
      const target=both?data.variants.find(item=>item.issueCount):v;
      const next=target.zones.findIndex((zz,i)=>zz.issues.length&&i>index);
      index=next<0?target.zones.findIndex(zz=>zz.issues.length):next;
      if(both){remember();active=target.id}
      angle=faceAngle(data.faces[index]);
      focus=data.faces[index].id;draw();
      accept();
    };
    const details=el(".fc-details");
    el(".fc-single").hidden=!v;
    select.disabled=!z;
    el("[data-focus]").hidden=!z;
    el("[data-focus]").onclick=()=>{angle=faceAngle(data.faces[index]);draw()};
    el(".fc-foot").textContent="";
    if(both){
      el(".fc-foot").textContent="Grün = öffenbar · Violett = manuell · Mengen je Abschnitt. Zum Bearbeiten A oder B wählen.";
      return;
    }
    if(!v){
      details.innerHTML="<b>Gemeinsames Primärtragwerk</b><p></p><dl></dl>";
      details.querySelector("p").textContent="Das offene Gebäudemuster bleibt bei beiden Entwürfen unverändert. Die Anschlussprüfung verwendet die Grundflächen der Decken und Dachplatten.";
      for(const [role,label] of Object.entries({slab:"Decken",column:"Stützen",beam:"Träger",roof:"Dach",wall:"Wände"})){
        const n=frame.meshes.filter(mesh=>mesh.role===role).length;
        if(n)details.querySelector("dl").insertAdjacentHTML("beforeend","<dt>"+label+"</dt><dd>"+n+"</dd>");
      }
      return;
    }
    showDetails(details,data,v,index);
    const single=el(".fc-single");
    let pick;
    elevation(single,z,v,entry?.faceId===z.faceId?entry:null,x=>pick?.(x));
    pick=editing.editor(el(".fc-edit"),z,v,edits[v.id],next=>{
      edits={...edits,[v.id]:next};reload();
    },field=>{
      if(field.kind==="F04"){sash.value=String(field.rectMm[0]);sash.onchange()}
      for(const hit of single.querySelectorAll("[data-field-x]")){
        const chosen=Number(hit.dataset.fieldX)===field.rectMm[0];
        hit.setAttribute("stroke",chosen&&!field.manual&&!field.locked?"#136dc4":"none");
        hit.setAttribute("stroke-width",1.5);
        hit.setAttribute("vector-effect","non-scaling-stroke");
        hit.setAttribute("stroke-dasharray","4 2");
      }
    },positions);
    el(".fc-foot").textContent=m(z.widthMm)+" × "+m(z.heightMm)+" · "+area(z.amounts.grossM2)+
      " · "+pct(z.amounts.glazedM2,z.amounts.grossM2)+" transparent · Grün = öffenbar";
  }
  async function reload(push=true,loaded=null){
    balance?.cancel();
    balanceOpen=false;
    controller?.abort();
    const job=controller=new AbortController();
    const previous=current;
    undo.disabled=redo.disabled=apply.disabled=true;
    el(".fx-link").hidden=true;
    display.disabled=true;
    el(".fc-controls").inert=true;
    const hasRange=!!current?.infillRangesMm?.[profile.value];
    glass.parentElement.hidden=!hasRange;
    el(".fc-controls").classList.toggle("fc-glass",hasRange);
    const c={panel:panel.value,profile:profile.value,fixedWindows:pins,
      systems:{A:{pitchMm:Number(pitch.value),edits:edits.A},B:{pitchMm:Number(pitchB.value),edits:edits.B}},
      trial:trial.value==="portal"?"base":trial.value,entry:{jambMm:trial.value==="portal"?120:0}};
    if(hasRange)c.fixedGlassMm=Number(glass.value);
    if(active==="detail")c.detailAtMm=detailAtMm;
    if(focus)c.faceId=focus;
    if(loaded?.entry)Object.assign(c.entry,loaded.entry);
    else if(current?.entry){
      c.entry.faceId=current.entry.faceId;
      c.entry.xMm=current.entry.rectMm[0];
    }
    const q=payload(request,frame,c,"compare-"+request.baseRevision+"-"+(++seq));
    status.textContent="Fassaden werden berechnet …";content.hidden=true;
    try{
      if(new TextEncoder().encode(JSON.stringify(q)).length>98304)
        throw Error("Zu viele Bauteile für die Anfrage. Kleineren Vorschlag wählen.");
      const result=await send(q,job.signal);
      if(job.signal.aborted)return;
      const data=read(q,result,current?.structureHash);
      if(!loaded&&current?.entry && (current.entry.faceId!==data.entry?.faceId||
          JSON.stringify(current.entry.rectMm)!==JSON.stringify(data.entry?.rectMm)))
        throw Error("Die fixierte Eingangsöffnung hat sich verändert.");
      if(!current){
        for(const control of [panel,profile]){
          const options=Object.entries(data.products[control.name]);
          control.replaceChildren(...options.map(([key,name])=>new Option(name,key)));
          control.value=c[control.name];
        }
        const preferred=preselect&&{...preselect,active:preselect.profile?"B":"A",display:preselect.profile?"B":"A"};
        if(session?.initial){
          current=data;
          restoring=true;
          const saved=editing.rebind(session.initial,data);
          if((saved.layers||saved.scene?.layers||saved.functions||saved.scene?.functions)&&saved.basis!==data.designBasis)
            throw Error("Gebäudeform geändert. Zuordnung der Schalen und aktiven Systeme prüfen.");
          restore({...values(),...saved,display:saved.active,...preferred,focus:data.faces.some(f=>f.id===saved.focus)?saved.focus:focus});
          return reload(false,saved);
        }
        if(preferred){
          current=data;
          restore({...values(),...preferred});
          return reload(false);
        }
      }
      current=data;lastQuery=q;
      if(angle==null)angle=faceAngle(data.faces.find(f=>f.id===data.entry?.faceId)||data.faces[0]);
      const initial=focus||data.entry?.faceId||data.faceId;
      index=data.faces.findIndex(f=>f.id===initial);
      focus=data.faces[index].id;
      select.replaceChildren();
      data.faces.forEach((f,i)=>{
        const label=(i+1)+" · "+(f.levelId?.toUpperCase()||"Abschnitt")+" · "+f.partIds.join(", ")+" · "+
          (f.kind==="courtyard"?"Hof":"Außen")+" · "+m(f.lengthM*1000)+(f.id===data.entry?.faceId?" · Eingang":"");
        select.add(new Option(label,i));
      });
      status.textContent=loaded&&loaded.basis!==data.designBasis?
        "Form oder Auflager geändert. Übertragene Felder prüfen und erneut übernehmen.":"";
      if(loaded?.scene&&data.variants.some(v=>loaded.scene[v.id]?.reference?.revision!==v.reference?.revision))
        status.textContent+=" Produktstand geändert. Die Hauptszene behält den gespeicherten Stand bis zur erneuten Übernahme.";
      content.hidden=false;
      draw();
      if(push)remember();
      restoring=false;accept();return true;
    }catch(error){
      if(job.signal.aborted)return;
      current=previous;
      status.textContent=error.message;
      if(restoring){
        restoring=false;detached=true;
        const fresh=document.createElement("button");
        fresh.textContent="Neue Vorschau beginnen";
        fresh.onclick=()=>{
          session.initial=null;current=null;focus=null;detached=false;
          restore({panel:"tectiva",profile:"fws50",pitch:"1500",pitchB:"1500",trial:"base",glass:"48",
            active:"A",focus:null,pins:[],edits:{A:[],B:[]},detailAtMm:0,mode:"open"});
          reload(false);
        };
        status.append(" Der bisherige Fassadenstand bleibt bis zur erneuten Übernahme erhalten. ",fresh);
        return false;
      }
      if(accepted){
        restore(accepted);
        glass.parentElement.hidden=!current.infillRangesMm?.[profile.value];
        el(".fc-controls").classList.toggle("fc-glass",!glass.parentElement.hidden);
        index=current.faces.findIndex(f=>f.id===focus);draw();content.hidden=false;
        status.textContent+=" Letzter berechneter Stand wird angezeigt.";
      }
      return false;
    }finally{
      if(controller===job&&!job.signal.aborted){
        el(".fc-controls").inert=detached;
        display.disabled=detached;
        el("[data-fc-load]").disabled=detached;
        actions();
      }
    }
  }
  for(const tab of host.querySelectorAll("[data-view]")){
    tab.onclick=()=>{
      if(tab.dataset.view===active)return;
      if(tab.dataset.view==="detail"){
        const zone=current.variants[active==="B"?1:0].zones[index];
        const f=zone.fields.find(f=>f.kind==="F04"&&f.rectMm[0]===Number(sash.value));
        const chosen=el(".fc-edit").hidden?null:zone.fields.find(field=>field.rectMm[1]===zone.bandsMm[0]&&
          field.rectMm[0]===Number(el(".fc-edit select").value));
        const item=chosen||f;
        detailAtMm=item?item.rectMm[0]+item.rectMm[2]/2:zone.axesMm[1]/2;
        active="detail";reload();return;
      }
      remember();active=tab.dataset.view;
      if(active==="A"||active==="B")display.value=active;
      draw();accept();
    };
  }
  el("[data-turn-left]").onclick=el("[data-left]").onclick=()=>{angle-=Math.PI/6;draw()};
  el("[data-turn-right]").onclick=el("[data-right]").onclick=()=>{angle+=Math.PI/6;draw()};
  select.onchange=()=>choose(select.selectedIndex);
  for(const control of [panel,profile,glass,pitch,pitchB,trial])control.onchange=()=>{
    if(active!=="both"&&active!=="detail"&&(control===panel||control===pitch))active="A";
    if(active!=="both"&&active!=="detail"&&(control===profile||control===glass||control===pitchB))active="B";
    if(control===trial&&active==="frame")active="A";
    if(active==="A"||active==="B")display.value=active;
    reload();
  };
  el("[data-fc-load]").onclick=()=>reload(false);
  async function travel(from,to){
    if(!from.length)return;
    const last=accepted;
    restore(from.at(-1));
    if(await reload(false)){from.pop();to.push(last);actions()}
  }
  undo.onclick=()=>travel(history,future);
  redo.onclick=()=>travel(future,history);
  shellButton.onclick=()=>{functionOpen=balanceOpen=false;shellOpen=!shellOpen;draw();accept()};
  functionButton.onclick=()=>{shellOpen=balanceOpen=false;functionOpen=!functionOpen;draw();accept()};
  balanceButton.onclick=()=>{
    if(layers&&!F.available(layers)){
      const scene=root.VPFacadeProject.snapshot(current,frame.recipe);
      scene.layers=structuredClone(layers);
      if(functions)scene.functions=structuredClone(functions);
      root.VPFacadeInventory.open(balanceButton,{scene,basis:scene.basis,origin:[0,0],active:display.value},send,id=>{
        remember();layers=S.change(layers,{id});draw();accept();
      });
      return;
    }
    shellOpen=functionOpen=false;balanceOpen=!balanceOpen;draw();accept();
  };
  display.onchange=()=>{remember();if(shellOpen||functionOpen)draw();accept()};
  apply.onclick=async()=>{
    const parent=host.parentElement;
    parent.inert=true;
    try{
      const record=editing.record(accepted,current);
      record.scene=root.VPFacadeProject.snapshot(current,frame.recipe);
      if(functions){
        F.validate(functions,ok=>{if(!ok)throw Error("Aktive Systeme prüfen.")});
        record.scene.functions=structuredClone(functions);
      }
      if(layers){
        record.scene.layers=structuredClone(layers);
        S.validate(record.scene,ok=>{if(!ok)throw Error("Schaleneinstellungen prüfen.")});
      }
      const message=await session.apply(record);
      status.textContent=message;
    }catch(error){status.textContent=error.message+" Entwürfe bleiben im Dialog erhalten."}
    finally{parent.inert=false}
  };
  el("[data-back]").onclick=back;
  reload(false);
  return ()=>{controller?.abort();balance?.cancel()};
}

root.VPFacadeComparison={snapshot,payload,read,mount};
})(globalThis);
