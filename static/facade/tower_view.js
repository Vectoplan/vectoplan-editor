// 05.8 · A developed elevation, with the same field addresses as the 3D scene.
(function(root){
"use strict";
const T=root.VPFacadeTower;
const fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:1});
function node(parent,tag,text){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
}
function options(select,values,label){
  select.replaceChildren(...values.map(x=>new Option(label(x),x)));
}
const indices=n=>Array.from({length:n},(_,i)=>i);
function elevation(svg,frame,v,stats,s,choose){
  svg.replaceChildren();
  const levels=frame.levels.length,rows=stats.sizes.map(row=>row[s]);
  const width=Math.max(...rows.map(({bottom,top},l)=>Math.max(bottom,top)*v.counts[l][s]));
  const k=Math.min(508/width,320/(levels*frame.rise)),dy=k*frame.rise;
  const cells=new Map();
  function shape(tag,attrs){
    const n=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [key,val] of Object.entries(attrs))n.setAttribute(key,val);
    svg.append(n);return n;
  }
  for(const [l,{bottom,top}] of rows.entries()){
    const n=v.counts[l][s],y=181+(levels/2-l)*dy;
    const point=(i,t)=>[310+(i-n/2)*(bottom+(top-bottom)*t)*k,y-dy*t].join(",");
    function panel(i,j,b,t,fill,stroke){
      return shape("polygon",{points:[point(i,b),point(j,b),point(j,t),point(i,t)].join(" "),fill,stroke});
    }
    const label=shape("text",{x:37,y:y-dy/2+3.5,"text-anchor":"end","font-size":Math.min(12,dy*.85),fill:"#476179"});
    label.textContent=l+1;
    const b=v.settings.band/frame.rise,cap=l===levels-1?1-200/frame.rise:1;
    panel(0,n,0,b,v.product.swatch,"none");
    if(cap<1)panel(0,n,cap,1,"#243744","none");
    for(let i=0;i<n;i++){
      const address=T.address(l,s,i),cell=panel(i,i+1,b,cap,T.style[T.kind(v,l,s,i)],"#f1f6fa");
      cell.dataset.cell=address;
      cell.setAttribute("stroke-width",.65);
      cell.onclick=()=>choose(l,s,i);
      cells.set(address,cell);
      if(v.edits[address])cell.classList.add("vt-pin");
      if(i&&i%v.settings.pair===0&&v.product.code==="H09")
        shape("polyline",{points:point(i,0)+" "+point(i,cap),stroke:"#294256","pointer-events":"none"});
    }
  }
  const cursor=shape("polygon",{stroke:"#ffb229","stroke-width":2.5,fill:"none","pointer-events":"none"});
  return (l,s,c,wholeFloor=false)=>{
    if(wholeFloor)for(let i=0;i<v.counts[l][s];i++)
      cells.get(T.address(l,s,i)).setAttribute("fill",T.style[T.kind(v,l,s,i)]);
    const address=T.address(l,s,c),cell=cells.get(address);
    cell.setAttribute("fill",T.style[T.kind(v,l,s,c)]);
    cell.classList.toggle("vt-pin",!!v.edits[address]);
    cursor.setAttribute("points",cell.getAttribute("points"));
  };
}
function mount(host,{proposal,send,token,open}){
  host.classList.add("vt-tower");
  host.innerHTML=`
    <div class="vt-head"><select aria-label="Hochhaus auswählen"></select>
      <span role="status"></span><button type="button" class="vt-new" hidden>Neues Raster beginnen</button>
      <button type="button" data-apply disabled>Hochhausfassaden übernehmen</button></div>
    <div class="vt-body" hidden>
      <div class="vt-choices"></div>
      <div class="vt-grid">
        <div>
          <div class="vt-title"><b></b><small>Abwicklung · Feld anklicken</small></div>
          <svg role="img" aria-label="Felder der Fassadenseite" viewBox="0 0 590 362"></svg>
          <div class="vt-stats"></div>
          <div class="vt-steps"></div>
          <label class="vt-soffit" hidden><input type="checkbox" data-soffit> Untersichten im Fassadenraster bekleiden ·
            <a href="https://www.alucobond.com/de/produkte/nach-marke/alucobond-plus/" target="_blank" rel="noopener noreferrer">ALUCOBOND PLUS ↗</a>
            <small>Entwurfsstudie · Befestigung über Kopf und Brandschutz prüfen.</small></label>
        </div>
        <div>
          <h3></h3><div class="vt-description"></div><div class="vt-product"></div>
          <div class="vt-settings">
            <label>Zielbreite je Feld<select name="pitch"></select></label>
            <label>Deckenband<select name="band"></select></label>
            <label>Felder pro Modul<select name="pair"></select></label>
            <label>Öffnungsflügel im Turm<select name="every"></select></label>
          </div>
          <div class="vt-result"></div>
          <div class="vt-location">
            <label>Seite<select name="side"></select></label>
            <label>Geschoss<select name="floor"></select></label>
            <label>Feld<select name="field"></select></label>
            <label>Flügel im Geschoss<select name="rhythm"></select></label>
          </div>
          <div class="vt-focus"></div><div class="vt-fills"></div>
          <div class="vt-row"><span></span><button type="button" data-next hidden>Nächstes manuelles Feld</button>
            <button type="button" data-reset>Zurück zum Raster</button></div>
          <small class="vt-note">Entwurfsstand. Öffnungsarten, Befestigung und Anschlüsse projektspezifisch prüfen.</small>
        </div>
      </div>
    </div>`;
  const q=sel=>host.querySelector(sel),building=q(".vt-head select"),status=q(".vt-head span");
  const apply=q("[data-apply]"),body=q(".vt-body"),fresh=q(".vt-new"),cards=q(".vt-choices");
  const fields=Object.fromEntries([...body.querySelectorAll("select")].map(el=>[el.name,el]));
  let abort,sequence=0,session,snap,value,result,stats,mark;
  const active=()=>value.scene[value.active];
  function update(wholeFloor=false){
    const v=active(),[l,s,c]=v.focus,key=T.address(l,s,c),fill=T.kind(v,l,s,c);
    const count=Object.keys(v.edits).length,size=stats.sizes[l][s];
    mark(l,s,c,wholeFloor);
    fields.rhythm.value=v.floors[l+1]??-1;
    q(".vt-focus").textContent=key+" · "+T.fills[fill]+" · "+fmt(size.bottom)+
      (Math.abs(size.bottom-size.top)>.5?" → "+fmt(size.top):"")+" mm · Typ "+stats.repeats(l,s,c)+"×";
    for(const button of q(".vt-fills").children)button.setAttribute("aria-pressed",button.dataset.fill===fill);
    q("[data-reset]").disabled=!v.edits[key];
    q("[data-next]").hidden=count<=(v.edits[key]?1:0);
    q(".vt-row span").textContent=v.edits[key]?"Manuell":v.floors[l+1]!=null?"Geschossraster":"Turmraster";
    fields.pitch.disabled=fields.pair.disabled=count>0;
    const grid=q(".vt-stats");grid.replaceChildren();
    for(const [number,label] of [[stats.fields,"Felder"],[stats.modules,"Module"],[stats.types.size,"Entwurfstypen"],
      [stats.counts.F04,"Öffnungsflügel"],[count,"Manuell"],[Math.round(stats.bandM2),"Band ca. m²"]]){
      const cell=node(grid,"div","");node(cell,"b",fmt(number));node(cell,"span",label);
    }
    const info=result.variants.find(x=>x.id===value.active),messages=[...info.issues];
    if(info.widthLimited)messages.push("Teilung an die maximale Modulbreite angepasst.");
    if(count)messages.push("Einzelfelder fixieren die Teilung. Zum Ändern zuerst manuelle Felder zurücksetzen.");
    if(result.sloping)messages.push("Geneigte oder verdrehte Felder erfordern eine Sonderprüfung.");
    q(".vt-result").textContent=messages.join(" ");
    q(".vt-result").dataset.blocked=v.blocked;
    apply.disabled=v.blocked;
    session.cache(value);
  }
  function focus(l,s,c){
    const v=active(),n=v.counts[l][s];
    if(s!==v.focus[1]||!mark)mark=elevation(q("svg"),snap.frame,v,stats,s,focus);
    v.focus=[l,s,Math.min(c,n-1)];
    if(fields.field.length!==n)options(fields.field,indices(n),x=>x+1);
    [fields.floor,fields.side,fields.field].forEach((el,i)=>el.value=v.focus[i]);
    q(".vt-title b").textContent="Seite "+(s+1)+" · "+fmt(snap.frame.levels.length*snap.frame.rise/1000)+" m Höhe";
    update();
  }
  function edit(fill){
    stats.edit(...active().focus,fill);
    update();status.textContent="Feld geändert. Zum Speichern übernehmen.";
  }
  function select(id){
    value.active=id;
    const v=active(),p=v.product;
    for(const button of cards.children)button.setAttribute("aria-pressed",button.dataset.tower===id);
    q("h3").textContent=p.name;
    q(".vt-description").textContent=p.detail;
    const spec=q(".vt-product"),max=v.settings.pair===1&&p.singleWidth||p.maxWidth;
    spec.textContent="Ansicht "+p.sightMm.toLocaleString("de-DE")+" mm"+(max?" · Referenz "+fmt(max)+" × "+fmt(p.maxHeight)+" mm":"");
    for(const [text,href] of [["Hersteller",p.url],["CV",p.insertUrl]])if(href){
      const a=node(spec,"a",text+" ↗");a.href=href;a.target="_blank";a.rel="noopener noreferrer";
    }
    fields.pair.parentElement.hidden=p.code!=="H09";
    q(".vt-soffit").hidden=!result.steps.some(step=>step.soffitM2>0);
    q("[data-soffit]").checked=!!v.soffit;
    for(const [key,val] of Object.entries(v.settings))fields[key].value=val;
    stats=T.inventory(snap.frame,v);mark=null;
    focus(...v.focus);
    status.textContent="Auswahl vorgemerkt.";
  }
  for(const [key,text] of Object.entries(T.fills)){
    const b=node(q(".vt-fills"),"button",text);b.type="button";b.dataset.fill=key;
    b.style.setProperty("--fill",T.style[key]);b.onclick=()=>edit(key);
  }
  q("[data-reset]").onclick=()=>edit(null);
  q("[data-soffit]").onchange=e=>{
    active().soffit=e.target.checked;session.cache(value);
    status.textContent="Untersicht geändert. Zum Speichern übernehmen.";
  };
  q("[data-next]").onclick=()=>{
    const v=active(),keys=Object.keys(v.edits),i=keys.indexOf(T.address(...v.focus));
    const next=keys[(i+1)%keys.length];
    focus(...next.split("-").map(x=>Number(x.slice(1))-1));
  };
  for(const el of [fields.floor,fields.side,fields.field])el.onchange=()=>
    focus(+fields.floor.value,+fields.side.value,+fields.field.value);
  const mm=x=>fmt(x)+" mm";
  options(fields.pitch,indices(25).map(i=>800+i*50),mm);
  options(fields.band,indices(25).map(i=>200+i*50),mm);
  options(fields.pair,[1,2],x=>x===1?"Einzelfeld":"Doppelfeld");
  const rhythm=x=>x===-1?"Wie Turm":x===0?"Keine":x===1?"Alle Felder":"Jedes "+x+". Feld";
  options(fields.every,indices(13),rhythm);
  options(fields.rhythm,[-1,...indices(13)],rhythm);
  fields.rhythm.onchange=()=>{
    const n=Number(fields.rhythm.value);
    stats.floor(active().focus[0],n<0?null:n);
    update(true);status.textContent="Geschoss geändert. Manuelle Felder bleiben erhalten.";
  };
  for(const el of q(".vt-settings").querySelectorAll("select"))el.onchange=()=>calculate(el);
  async function calculate(change){
    const buildingId=building.value,runId="tower-"+token+"-"+(++sequence),settings={};
    if(value)for(const id of T.ids)settings[id]={...value.scene[id].settings};
    if(change)settings[value.active][change.name]=Number(change.value);
    abort?.abort();abort=new AbortController();
    const {signal}=abort;
    status.textContent="Prüfe Geschosskonturen und Teilung …";apply.disabled=true;body.inert=true;
    try{
      const data=await send({schema:"vp-facade/1",operation:"tower",buildingId,runId,baseRevision:token,
        frame:snap.frame,settings},signal);
      if(signal.aborted)return;
      if(data.operation!=="tower"||data.runId!==runId||data.baseRevision!==token||data.buildingId!==buildingId||
        data.catalog!=="tower/1"||data.variants.length!==T.ids.length||!data.variants.every((v,i)=>v.id===T.ids[i]))
        throw Error("Antwort passt nicht zum Hochhaus.");
      const next=T.create(snap,data,value);
      result=data;value=next;
      cards.replaceChildren();
      for(const v of data.variants){
        const b=node(cards,"button","");b.type="button";b.dataset.tower=v.id;
        b.style.setProperty("--profile",v.product.swatch);
        node(b,"small",v.product.code+" · "+v.product.title);
        node(b,"b",v.product.name);
        node(b,"span",v.blocked?"Gesperrt · Maße prüfen":fmt(v.moduleCount)+" Module · "+fmt(v.fieldCount)+" Felder").dataset.blocked=v.blocked;
        b.onclick=()=>select(v.id);
      }
      const steps=q(".vt-steps");steps.replaceChildren();
      for(const step of data.steps){
        for(const [label,area] of [["Terrasse",step.terraceM2],["Untersicht",step.soffitM2]])
          if(area)node(steps,"span","Vor Geschoss "+step.level+" · "+label+" "+fmt(area)+" m²");
      }
      select(value.active);body.hidden=false;
      status.textContent=change?"Raster aktualisiert. Zum Speichern übernehmen.":
        snap.frame.levels.length+" Geschosse · "+mm(snap.frame.rise)+" je Geschoss · gemeinsames Tragwerk";
    }catch(error){
      if(signal.aborted)return;
      if(change){change.value=active().settings[change.name];apply.disabled=active().blocked}
      status.textContent=error.message;
    }finally{if(!signal.aborted)body.inert=false}
  }
  function load(){
    abort?.abort();body.hidden=true;apply.disabled=true;fresh.hidden=true;
    try{
      snap=T.snapshot(proposal,building.selectedIndex);session=open(building.value);value=session.initial;
      options(fields.floor,indices(snap.frame.levels.length),x=>x+1);
      options(fields.side,indices(snap.frame.levels[0][0].length),x=>x+1);
      if(value&&JSON.stringify(value.scene.form)!==JSON.stringify(snap.form)){
        status.textContent="Geänderte Gebäudeform. Beim Übernehmen eines neuen Rasters entfallen bisherige Einzeländerungen.";
        fresh.hidden=false;return;
      }
      calculate();
    }catch(error){status.textContent=error.message}
  }
  fresh.onclick=()=>{value=null;fresh.hidden=true;calculate()};
  proposal.variant.buildings.forEach((_,i)=>building.add(new Option("Turm B"+(i+1),"B"+(i+1))));
  building.onchange=load;
  root.VPFacadeInventory?.attach(apply,()=>value,send,select);
  apply.onclick=async()=>{
    host.parentElement.inert=true;
    try{status.textContent=await session.apply(structuredClone(value))}
    catch(error){status.textContent=error.message}
    finally{if(!abort.signal.aborted)host.parentElement.inert=false}
  };
  load();return ()=>abort?.abort();
}
root.VPFacadeTowerView={mount};
})(globalThis);
