(function(root){
"use strict";
const C=root.VPFacadeCurves;
const fmt=(x,n=2)=>Number(x.toFixed(n)).toLocaleString("de-DE",{maximumFractionDigits:n});
const NS="http://www.w3.org/2000/svg";
function svgNode(svg,name,attrs,text){
  const node=document.createElementNS(NS,name);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  if(text!=null)node.textContent=text;
  svg.append(node);return node;
}
function chart(svg,plan,frame,index,choose){
  svg.replaceChildren();
  const pointList=pts=>pts.map(p=>p.join(",")).join(" ");
  const line=(pts,stroke,width=1)=>svgNode(svg,"polyline",{points:pointList(pts),stroke,"stroke-width":width,fill:"none"});
  const label=(x,y,text,anchor="start")=>svgNode(svg,"text",{x,y,"text-anchor":anchor,fill:"#264864","font-size":12},text);
  const local=([x,y,z])=>[x*frame.u[0]+z*frame.u[1],y,z*frame.u[0]-x*frame.u[1]];
  function project(pts,x,y,w,h){
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
    const k=Math.min(w/(b-a),h/(d-c));
    return ([u,v])=>[x+w/2+(u-(a+b)/2)*k,y+h/2+(v-(c+d)/2)*k];
  }
  const p=C.products[plan.id];
  if(plan.rings.length){
    const ring=plan.rings[index],c=frame.courts[index];
    const centers=frame.courts.map(c=>{const [x,,z]=local([c.cx,0,c.cz]);return [x,z]});
    const map=project(centers,49,60,205,80);
    label(22,24,"Hof wählen");
    centers.forEach((v,i)=>{
      const [x,y]=map(v);
      const g=svgNode(svg,"g",{"data-court":i,role:"button",tabindex:0,"aria-label":"Hof "+(i+1)});
      svgNode(g,"ellipse",{cx:x,cy:y,rx:22,ry:17,fill:i===index?"#09698a":"#d6e5ec"});
      svgNode(g,"text",{x,y:y+4,"text-anchor":"middle",fill:i===index?"white":"#25475e","font-size":12},i+1);
      g.onclick=()=>choose(i);
      g.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();choose(i)}};
    });
    const center=local([c.cx,0,c.cz]),scale=Math.min(110/c.rx,72/c.rz);
    const xy=q=>{const [x,,z]=local(q);return [456+(x-center[0])*scale,100+(z-center[2])*scale]};
    svgNode(svg,"ellipse",{cx:456,cy:100,rx:scale*c.rx,ry:scale*c.rz,stroke:"#178c90","stroke-width":3,fill:"#e5f5f2"});
    line(ring.seamLine.map(xy),plan.id==="bend"?"#178c90":plan.blocked?"#ad4516":"#204662",1.3);
    const [x,y]=xy(ring.seamLine[0]);
    svgNode(svg,"circle",{cx:x,cy:y,r:5,fill:"#e4652f"});
    label(456,104,plan.s.n+" Felder je Band","middle");
    label(456,194,"Naht bei "+plan.s.seam+"°","middle");
    const cells=plan.panels.filter(t=>t.ring===index);
    const coords=cells.map(({sector:i,part:j,q})=>{
      const a=ring.sections[i],b=a.start+a.span;
      return q.map((pt,k)=>[k===0||k===3?a.start:b,-pt[1]]);
    });
    const draw=project(coords.flat(),20,232,580,105);
    coords.forEach(q=>svgNode(svg,"polygon",{points:pointList(q.map(draw)),fill:p.glass,stroke:"white","stroke-width":.85}));
    line(ring.seamLine.map((pt,i)=>draw([ring.sections[i]?.start??ring.run,-pt[1]])),"#ad4516",2);
    label(22,222,"Hof "+(index+1)+" · Abwicklung entlang der Leitkurve");
    label(22,361,"Umlauf "+fmt(ring.run/1000)+" m");
    label(596,361,"Höhenversatz "+fmt(plan.s.rise)+" mm","end");
  }else{
    const cells=plan.panels.filter(t=>frame.edges[t.edge].zone==="Foyer");
    const oblique=q=>{const [x,y,z]=local(q);return [x+.42*z,-y-.46*z]};
    const projectAll=project([...frame.roof.flat(),...cells.flatMap(c=>c.q)].map(oblique),28,17,564,165);
    for(const roof of frame.roof)svgNode(svg,"polygon",{points:pointList(roof.map(q=>projectAll(oblique(q)))),fill:"#dae4eb",stroke:"#b3c5d2"});
    const front=q=>{const [x,y]=local(q);return [x,-y]};
    const zoom=project(cells.flatMap(c=>c.q).map(front),22,231,574,104);
    for(const cell of cells){
      const shape=q=>svgNode(svg,"polygon",{points:pointList(q),fill:cell.metal?"#9eaab7":p.glass,
        stroke:cell.edge===index?"#b54a17":p.ink,"stroke-width":cell.edge===index?1.8:.65,"data-bay":cell.edge});
      shape(cell.q.map(q=>projectAll(oblique(q)))).onclick=()=>choose(cell.edge);
      shape(cell.q.map(q=>zoom(front(q)))).onclick=()=>choose(cell.edge);
    }
    label(22,211,"Foyer · Feld in der Ansicht wählen");
    label(22,361,"Gemeinsame Fugen über "+plan.s.rows+" Bänder");
    label(596,361,"Dachkante "+fmt(plan.m.head/1000)+" m","end");
  }
}
function mount(host,{proposal,open,send}){
  host.innerHTML=`<div class="vc-curve">
    <div class="vc-top"><select aria-label="Gebäude wählen"></select><span role="status"></span>
      <button type="button" data-new hidden>Neue Zuordnung beginnen</button>
      <button type="button" data-apply>Fassade übernehmen</button></div>
    <div class="vc-body" hidden><div class="vc-products"></div>
      <div class="vc-cols"><div><svg viewBox="0 0 620 380" aria-label="Fassadenansicht"></svg>
      <div class="vc-metrics"></div></div><div>
      <h3></h3><div class="vc-desc"></div><a target="_blank" rel="noopener noreferrer">Hersteller und Referenz ↗</a>
      <div class="vc-settings">
        <label><span></span><select name="focus"></select></label>
        <label>Äußere Bänder<select name="rows"></select></label>
        <label>Teilungen je Hof<input name="n" type="number" min="8" max="192"></label>
        <label>Grenze · mm<input name="tolerance" type="number" min="1" max="150"></label>
        <label>Naht am Hof<select name="seam"></select></label>
        <label>Steigung · mm/Umlauf<input name="rise" type="number"></label>
      </div>
      <button type="button" data-swap>Füllung wechseln</button>
      <label class="vc-screen"><input type="checkbox" name="screen"> Durchgehendes Gewebe zum Bibliotheksbau</label>
      <a class="vc-link" target="_blank" rel="noopener noreferrer">HAVER DOKA-MONO 1601 ↗</a>
      <div class="vc-note"></div><div class="vc-warning"></div>
      <button type="button" data-fix></button>
      </div></div></div></div>`;
  const q=sel=>host.querySelector(sel),building=q(".vc-top select"),status=q("[role=status]"),body=q(".vc-body"),
    apply=q("[data-apply]"),fresh=q("[data-new]"),fix=q("[data-fix]"),swap=q("[data-swap]"),
    fields=Object.fromEntries([...host.querySelectorAll("[name]")].map(e=>[e.name,e]));
  const options=(select,items)=>select.replaceChildren(...items.map(([v,t])=>new Option(t,v)));
  const school=proposal.query.kind==="university",catalog=C.ids(proposal.query.kind);
  let value,index,session,plan;
  function refresh(cache=true){
    const {scene,active:id}=value,f=scene.frame,s=scene[id].settings,p=C.products[id];
    plan=C.model(scene,id);
    if(cache){session.cache(structuredClone(value));status.textContent="Änderungen zum Speichern übernehmen."}
    for(const b of q(".vc-products").children){
      b.setAttribute("aria-pressed",b.dataset.curve===id);
      b.lastChild.textContent=C.report(scene,b.dataset.curve).blocked?"Teilung prüfen":
        ({metal:"Faltkassetten und Glas",viss:"Stahl · plane Felder",sg:"Structural Glazing",bend:"Gebogene Hofverglasung"})[b.dataset.curve];
    }
    q("h3").textContent=p.name;q(".vc-desc").textContent=p.note;q(".vc-desc + a").href=p.url;
    for(const [k,input] of Object.entries(fields)){
      if(k==="screen"){
        input.checked=s.screen;input.parentElement.hidden=!f.screen;q(".vc-link").hidden=!s.screen;
      }else{
        input.parentElement.hidden=!school&&!["rows","focus"].includes(k);
        input.value=k==="focus"?index:s[k];
      }
    }
    fields.tolerance.disabled=id==="bend";
    swap.hidden=school;swap.textContent=s.flips.includes(index)?"Standardfüllung wiederherstellen":"Füllung im Abschnitt wechseln";
    const m=plan.m,items=[["Fassadenfläche",m.area,"m²"],["Glasfelder",m.glass,"m²"],["Opake Felder",m.metal,"m²"]];
    if(school){
      const ring=plan.rings[index];
      items.push(["Bogen je Feld Ø",ring.run/s.n,"mm"],["Sehne je Feld Ø",ring.flat/s.n,"mm"],["Stichmaß am Hof",ring.offset,"mm"]);
      q(".vc-note").textContent="Randsehnen aus 03 · Abstand zur Hofkurve bis ca. "+fmt(m.rim)+" mm. Anschlussstreifen an Boden und Dach als Entwurf. "+
        (s.rise?"Start und Ende der Fuge liegen auf verschiedenen Höhen. ":"")+
        (s.screen?"Gewebe "+fmt(m.screen)+" m², davon "+fmt(m.span)+" m² über dem freien Zwischenraum.":"");
    }else{
      items.push(["Foyer geneigt",m.floor,"m²"],["Foyer projiziert",m.projection,"m²"],["Dachfläche",m.roof,"m²"]);
      q(".vc-note").textContent="Versatz aus der Feldebene bis "+fmt(m.warp)+" mm. Die Teilung folgt den Dreiecken der Faltung. Dach und Rückseiten bleiben separat.";
    }
    q(".vc-metrics").replaceChildren(...items.map(([title,n,unit])=>{
      const el=document.createElement("div"),v=document.createElement("b");el.textContent=title;
      v.textContent=fmt(n)+" "+unit;el.append(v);return el;
    }));
    chart(q("svg"),plan,f,index,i=>{index=i;refresh(false)});
    const warn=q(".vc-warning");
    warn.dataset.blocked=plan.blocked;
    warn.textContent=(school&&id!=="bend"?"Obere Grenze über alle Höfe "+fmt(plan.bound)+" mm · zulässig "+s.tolerance+" mm. ":"")+
      (plan.blocked?"Teilung erhöhen oder andere Variante wählen.":"Entwurf · Anschlüsse, Radien und Befestigung offen.");
    fix.hidden=!plan.blocked||plan.needed>192;fix.textContent=plan.needed+" Teilungen verwenden";
    apply.disabled=plan.blocked;
  }
  options(fields.rows,[1,2,3,4,5,6].map(n=>[n,n]));
  options(fields.seam,[0,90,180,270].map(n=>[n,n+"°"]));
  for(const id of catalog){
    const button=document.createElement("button");button.type="button";button.dataset.curve=id;
    button.textContent=C.products[id].name;button.append(document.createElement("small"));
    button.onclick=()=>{value.active=id;refresh()};q(".vc-products").append(button);
  }
  for(const [key,input] of Object.entries(fields))input.onchange=()=>{
    if(key==="focus"){index=+input.value;refresh(false);return}
    if(!input.checkValidity()||input.value===""){
      refresh(false);status.textContent="Ganzzahl von "+input.min+" bis "+input.max+" eingeben.";return;
    }
    const next=key==="screen"?input.checked:+input.value;
    if(value.scene[value.active].settings[key]===next&&!apply.disabled)return;
    value.scene[value.active].settings[key]=next;
    refresh();
  };
  for(const field of Object.values(fields))if(field.type==="number"){
    field.oninput=()=>{
      if(field.value!==""&&field.validity.valid)field.onchange();
      else apply.disabled=true;
    };
  }
  swap.onclick=()=>{
    const s=value.scene[value.active].settings;
    s.flips=s.flips.includes(index)?s.flips.filter(i=>i!==index):[...s.flips,index];refresh();
  };
  fix.onclick=()=>{value.scene[value.active].settings.n=plan.needed;refresh()};
  function load(){
    apply.disabled=true;body.hidden=true;fresh.hidden=true;
    try{
      session=open(building.value);
      const current=C.snapshot(proposal,building.selectedIndex),f=current.scene.frame;
      const start=previous=>{
        value=previous||current;
        const items=school?f.courts.map((c,i)=>[i,"Hof "+(i+1)+" · "+(c.rx===c.rz?"Kreis":"Ellipse")]):
          f.edges.map((e,i)=>[i,e.zone]).filter(t=>t[1]==="Foyer").map(([i],j)=>[i,"Abschnitt "+(j+1)]);
        fields.focus.previousElementSibling.textContent=school?"Hof im Detail":"Foyer";
        options(fields.focus,items);index=items[school?0:Math.floor(items.length/2)][0];
        if(school){
          const limit=Math.floor(Math.min(...f.courts.map(c=>c.h)))-300;
          fields.rise.min=-limit;fields.rise.max=limit;
          q(".vc-link").href=root.VPFacadeShells.catalog.mono1601.url;
        }
        fresh.hidden=true;refresh(false);body.hidden=false;
        status.textContent=school?"Teilung und Steigung gelten für alle sieben Höfe.":"Die Faltung folgt der Dachkante.";
      };
      if(session.initial&&session.initial.basis!==current.basis){
        fresh.hidden=false;fresh.onclick=()=>start(null);
        status.textContent="Leitkurven geändert. Zuordnung vor der Übernahme erneuern.";return;
      }
      if(session.initial){
        const prev=session.initial;
        // An unconfirmed, blocked draft may be corrected on return.
        C.validate({...prev,active:school?"bend":prev.active},ok=>{if(!ok)throw Error("Fassadenstand prüfen.")});
        if(JSON.stringify(prev.scene.frame)!==JSON.stringify(f))throw Error("Bezugsflächen stimmen nicht mehr überein.");
      }
      start(session.initial);
    }catch(error){status.textContent=error.message}
  }
  root.VPFacadeInventory?.attach(apply,()=>value,send,id=>{value.active=id;refresh()});
  apply.onclick=async()=>{
    host.parentElement.inert=true;
    try{
      C.validate(value,ok=>{if(!ok)throw Error("Fassadenstand prüfen.")});
      status.textContent=await session.apply(structuredClone(value));
    }catch(error){status.textContent=error.message}
    finally{host.parentElement.inert=false}
  };
  options(building,proposal.variant.buildings.map((_,i)=>["B"+(i+1),(school?"Hochschule":"Kulturbau")+" B"+(i+1)]));
  building.onchange=load;load();
}
root.VPFacadeCurveView={mount};
})(globalThis);
