// 05.9 · Select the skin, look through it, and edit the actual bay behind it.
(function(root){
"use strict";
const S=root.VPFacadeShells,fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
function node(parent,tag,text){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
}
function link(parent,p){
  const a=node(parent,"a",p.name+" ↗");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";
}
function options(el,rows,value){
  el.replaceChildren(...rows.map(([key,label])=>new Option(label,key)));
  el.value=value;
}
function figure(svg,W,H){
  svg.replaceChildren();svg.setAttribute("viewBox","0 0 "+W+" "+H);
  function shape(tag,attrs){
    const n=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    svg.append(n);return n;
  }
  return {
    box:(x,y,w,h,fill,stroke="none")=>shape("rect",{x,y,width:w,height:h,fill,stroke}),
    line:(x1,y1,x2,y2,stroke,w=1)=>shape("line",{x1,y1,x2,y2,stroke,"stroke-width":w}),
    label:(x,y,str,anchor="middle")=>{
      const t=shape("text",{x,y,"font-size":12,"font-weight":600,fill:"#315369","text-anchor":anchor});
      t.textContent=str;return t;
    }
  };
}
function stadiumMap(svg,plan,part,select){
  const {line,label}=figure(svg,600,148),count=plan.faces.length/3,level=Math.floor(part.i/count);
  const ring=plan.faces.slice(0,count).map(({f})=>f.base);
  const X=ring.map(p=>p[0]),Z=ring.map(p=>p[2]),x=Math.min(...X),z=Math.min(...Z);
  const w=Math.max(...X)-x,d=Math.max(...Z)-z,k=Math.min(385/w,111/d);
  const at=i=>[212+(X[i]-x-w/2)*k,74+(Z[i]-z-d/2)*k];
  ring.forEach((_,i)=>{
    const selected=i===part.f.sector;
    const edge=line(...at((i+count-1)%count),...at(i),selected?"#df8722":
      plan.faces[i+level*count].access?"#a4bccb":"#166a74",selected?11:8);
    edge.dataset.sector=i;edge.onclick=()=>select(level*count+i);
  });
  label(212,78,"Spielfeld");
  label(426,48,"Sektor "+(part.f.sector+1)+" / "+count,"start");
  label(426,74,"Ebene "+(level+1)+" · Ring wählen","start");
  label(426,100,"Hell = freier Zugang","start");
}
function elevation(svg,plan,part,active,behind,edit){
  const {box,line,label}=figure(svg,600,221),{f,guard,loge,rects,outer}=part;
  const {k,c,p,blind}=plan,[w,h,sill,head]=f.size;
  const span=Math.max(w,...outer.map(([x,,W])=>Math.max(w-2*x,2*(x+W)-w)));
  const scale=Math.min(535/span,152/h),X=x=>300+(x-w/2)*scale,Y=y=>103+(h/2-y)*scale;
  const rect=([x,y,W,H],fill,stroke)=>box(X(x),Y(y+H),W*scale,H*scale,fill,stroke);
  const dark="#24415a";
  const primary=S.isPrimary(plan.s);
  if(primary){
    const bays=f[active];
    for(let i=0;i<bays.length;i+=2){
      const x=bays[i-2]||0,width=bays[i]-x,kind=bays[i+1];
      if(!kind){rect([x,f.door[3],width,h-f.door[3]],"#617589");continue}
      rect([x,0,width,sill],"#617589");
      rect([x,head,width,h-head],"#617589");
      const fill=rect([x,sill,width,head-sill],({1:"#536b7d",2:"#94cce3",4:"#4cafa8",8:"#f0f6fa"})[kind],"#fff");
      if(behind&&edit&&width>=500){fill.dataset.inner=x;fill.onclick=()=>edit(part.i,x)}
    }
  }else if(loge||k==="ccf"){
    for(const r of rects)rect(r,"#a4cbdf",dark);
  }
  if(guard){
    rect([0,200,w,1100],"#badde899",dark);
    line(X(0),Y(260),X(w),Y(260),dark,3);
  }
  if(!behind)for(const r of outer){
    const [x,y,W,H]=r;
    if(p.porosity){
      const dx=W/Math.min(120,Math.ceil(W/250)),dy=H/Math.min(52,Math.ceil(H/250));
      const t=1-Math.sqrt(p.porosity);
      for(let j=0;j<W-.001;j+=dx)rect([x+j,y,dx*t,H],p.tone);
      for(let j=0;j<H-.001;j+=dy)rect([x,y+j,W,dy*t],p.tone);
    }else if(k==="linius"){
      for(let i=0;i<Math.floor(H/c.step);i++)rect([x,y+i*c.step,W,34],p.tone);
    }
    if(blind){
      rect([x,y+H-Math.min(H,120),W,Math.min(H,120)],dark);
      const height=H*({parked:0,half:.5,down:1})[c.position];
      for(let j=120;j<height;j+=80)rect([x,y+H-j-Math.min(55,height-j),W,Math.min(55,height-j)],"#bc905e");
    }
    if(["vent","ccf"].includes(k))rect(r,"#68bded55",dark);
    const n=Math.ceil(W/(plan.arena?2400:1500));
    for(let j=0;j<=n;j++)line(X(x+W*j/n),Y(y),X(x+W*j/n),Y(y+H),dark,1.3);
  }
  line(X(0),Y(0),X(w),Y(0),dark,1.8);
  if(h*scale<105){
    line(X(0),Y(h)-12,X(w),Y(h)-12,"#9eb1bf");
    for(const x of [0,w])line(X(x),Y(h)-18,X(x),Y(h)-7,"#9eb1bf");
    label(300,Y(h)-21,fmt(w/1000)+" m");
  }
  label(300,207,fmt(w/1000)+" × "+fmt(h/1000)+" m"+(part.access?"  ·  Zugang frei":""));
  if(!part.primary&&!guard&&(behind||!outer.length))label(300,106,"H00 · Offener Bereich");
}
function section(svg,plan,part){
  const {box,label,line}=figure(svg,600,106),{k,c}=plan;
  const closed=part.primary>0,coated=part.outer.length>0;
  box(29,69,117,15,"#8699a7");box(29,14,117,12,"#8699a7");
  if(closed)box(146,14,11,70,"#236b87");
  if(part.guard)box(133,41,7,28,"#5497b0");
  if(coated){
    const x=184+c.gap*.14,slot=k==="vent"?10:0;
    box(x,14+slot,9,70-2*slot,plan.p.tone);
    if(k==="ccf"){line(155,15,x,15,"#234862",3);line(155,83,x,83,"#234862",3)}
    line(158,51,x,51,"#587789");
    label(430,42,fmt(c.gap)+" mm Abstand");
    label(430,64,k==="vent"?"Zu- und Abluftschlitze":k==="ccf"?"Trockenluft · geschlossen":"Vorgelagerte Haut");
  }else label(411,53,part.access?"Zugang freigehalten":"Ohne äußere Schale");
  label(82,51,closed?"Innen":"H00");
  label(300,99,"Prinzipschnitt · schematisch");
}
function show(host,scene,active,state,index,changed,edit){
  host.innerHTML=`
    <div class="fx-bar"><label>Studie<select name="usage"></select></label>
      <label>System<select name="skin"></select></label>
      <label>Abschnitt<select name="strip"></select></label></div>
    <div class="fx-columns"><div>
      <svg class="fx-map" aria-label="Stadionsektoren"></svg>
      <div class="fx-title"><b>Ansicht</b><button type="button" data-peel>Hinter die Schale sehen</button></div>
      <svg class="fx-front" aria-label="Schalenansicht"></svg>
      <div class="fx-focus"></div><svg class="fx-section" aria-label="Schalenschnitt"></svg>
    </div><div>
      <h3></h3><div class="fx-note"></div>
      <div class="fx-settings">
        <label>Abstand zur Bezugsebene<select name="gap"></select></label>
        <label>Lamellenabstand<select name="step"></select></label>
        <label>Behang<select name="position"></select></label>
        <label>Loge in Ebene 3<select name="loge"></select></label>
      </div>
      <label class="fx-check"><input type="checkbox" name="guard"> Z09 · Glasgeländer an offenen Obergeschossen</label>
      <label class="fx-check"><input type="checkbox" name="omit"> Diesen Abschnitt ohne äußere Haut lassen</label>
      <div class="fx-refs"></div>
      <div class="fx-stats"></div>
      <div class="fx-warning"></div>
    </div></div>`;
  const q=sel=>host.querySelector(sel),fields=Object.fromEntries([...host.querySelectorAll("[name]")].map(e=>[e.name,e]));
  const {usage,skin,strip,gap,step,position,guard,omit,loge}=fields,peel=q("[data-peel]");
  let s=state,i=index,behind=false,plan;
  const arena=state.mode==="stadium";
  usage.parentElement.hidden=arena;
  options(usage,[["office","Büro"],["park","Parkhaus · offener Rahmen"]],s.mode);
  options(strip,scene.faces.map((f,j)=>[j,arena?"Ebene "+(Math.floor(j/scene.sectors)+1)+" · Sektor "+(f.sector+1):
    (j+1)+" · ab "+fmt(f.base[1]/1000)+" m · "+fmt(f.size[0]/1000)+" m"+(f.door?" · Eingang":"")]),i);
  if(arena)options(loge,[[-1,"Ohne Loge"],...Array.from({length:scene.sectors},(_,j)=>[j,"Sektor "+(j+1)])],s.loge??-1);
  function select(n){i=n;render();changed(s,i)}
  function set(action){
    const previous=s;
    s=S.change(s,action);behind=false;
    try{render()}
    catch(error){
      s=previous;usage.value=s.mode;render();q(".fx-warning").textContent=error.message;return;
    }
    changed(s,i);
  }
  function render(){
    plan=S.model(scene,s,active);
    const {p,k,c,m,open,blind}=plan,part=plan.faces[i],primary=S.isPrimary(s);
    const plain=["base","open"].includes(k),double=["vent","ccf"].includes(k);
    options(skin,S.ids(s).map(id=>[id,S.catalog[id].code+" · "+S.catalog[id].name]),k);
    strip.value=i;
    const map=q(".fx-map");map.toggleAttribute("hidden",!arena);
    if(arena)stadiumMap(map,plan,part,select);
    q(".fx-title b").textContent=behind?"Innere Ebene":part.loge?"H08 · Loge":open?"H00 · Offener Umlauf":
      k==="ccf"?"Z05 · Gesamtelement":"Grundfassade "+active;
    peel.hidden=plain&&!primary;
    peel.setAttribute("aria-pressed",behind);
    peel.textContent=behind?"Außenschale zeigen":plain?"Grundfassade bearbeiten":"Hinter die Schale sehen";
    elevation(q(".fx-front"),plan,part,active,behind,edit);
    section(q(".fx-section"),plan,part);
    q(".fx-focus").textContent=behind&&primary?"Feld anklicken, um es in Grundfassade "+active+" zu bearbeiten.":
      part.loge?"Logenfront hinter der äußeren Hülle.":part.access?"Zugang bleibt von der äußeren Hülle ausgespart.":
      "Abschnitt "+(i+1)+" · "+fmt(part.primary)+" m² Raumabschluss";
    q("h3").textContent=p.code+" · "+p.name;
    q(".fx-note").textContent=p.note;
    gap.parentElement.hidden=plain;
    const gaps=k==="vent"?[500,600,800,1000,1200,1500]:k==="ccf"?[100,150,200,250,300]:[100,150,200,300,450,600,800,1000];
    options(gap,gaps.map(x=>[x,x+" mm"]),c.gap);
    step.parentElement.hidden=k!=="linius";options(step,[50,75,100].map(x=>[x,x+" mm"]),c.step);
    position.parentElement.hidden=!blind;
    options(position,[["parked","Geparkt"],["half","Halb abgesenkt"],["down","Abgesenkt"]],c.position);
    guard.parentElement.hidden=!open;guard.checked=c.guard;
    loge.parentElement.hidden=!arena;
    omit.parentElement.hidden=plain||double||!part.rects.length;
    omit.checked=c.omit.includes(i);
    const refs=q(".fx-refs");refs.replaceChildren();
    if(p.url)link(refs,p);
    if(open&&c.guard)link(refs,S.railing);
    if(arena&&s.loge!==null)link(refs,S.suite);
    const stats=q(".fx-stats");stats.replaceChildren();
    function metric(label,n,unit="m²"){
      const cell=node(stats,"div",label);node(cell,"b",fmt(n)+" "+unit);
    }
    metric("Raumabschluss",m.primary);metric(k==="zetra"?"Behangfläche¹":"Außenlage brutto¹",m.outer);
    metric("Freie Randzone",m.free);metric("Zugänge",m.passage);
    if(p.porosity)metric("Offen im Gewebe ca.",m.porous);
    if(open)metric("Geländer",m.guard,"m");
    if(k==="linius")metric("Lamellen",m.blades,"m");
    if(double)metric("Zwischenraum ca.",m.cavity,"m³");
    if(k==="vent")metric("Schlitze",m.vents);
    if(blind)metric("Behang ausgefahren",m.shade);
    if(!plain)metric(k==="ccf"?"Gesamtelemente":"Teilfelder",m.units,"St.");
    q(".fx-warning").textContent="¹ Außenlage ohne Zugänge und Lüftungsschlitze, vor Abzug der Gewebeöffnungen. "+
      (s.mode==="park"?"Parkhausstudie am Bürorahmen. Einfahrt, Rampen und Stellplätze separat planen. ":"")+
      (k==="vent"?"Je 120 mm Schlitz oben und unten als Entwurfswert. ":"")+
      (open&&!c.guard?"Geländer fehlen. ":"")+"Keine Lüftungs- oder Sicherheitsfreigabe. Anschlüsse und Bewegungsraum prüfen.";
  }
  usage.onchange=()=>set({mode:usage.value});
  skin.onchange=()=>set({id:skin.value});
  strip.onchange=()=>select(+strip.value);
  for(const field of [gap,step,position,guard])field.onchange=()=>set({settings:{
    [field.name]:field===guard?field.checked:field===position?field.value:+field.value}});
  loge.onchange=()=>set({loge:+loge.value<0?null:+loge.value});
  omit.onchange=()=>set({settings:{omit:omit.checked?[...plan.c.omit,i]:plan.c.omit.filter(j=>j!==i)}});
  peel.onclick=()=>{behind=!behind;render()};
  render();
}
function mount(host,{proposal,open,send}){
  host.innerHTML=`<div class="fx-top"><select aria-label="Stadion wählen"></select><span role="status"></span>
    <button type="button" data-apply>Stadionhülle übernehmen</button></div><div class="fx-shells"></div>`;
  const q=sel=>host.querySelector(sel),building=q("select"),info=q("span"),apply=q("[data-apply]");
  let value,session;
  function load(){
    const body=q(".fx-shells");body.replaceChildren();apply.disabled=true;
    try{
      session=open(building.value);
      value=S.stadium(proposal,building.selectedIndex);
      const saved=session.initial;
      function start(){
        const index=value.index??value.scene.faces.findIndex(f=>!f.access);
        show(body,value.scene,"ring",value.scene.layers,index,(layers,i)=>{
          value.index=i;value.scene.layers=layers;session.cache(value);
          info.textContent="Auswahl vorgemerkt. Zum Speichern übernehmen.";
        });
        info.textContent=value.scene.sectors+" Sektoren · drei Randebenen · Dachring separat";apply.disabled=false;
      }
      if(saved&&saved.basis!==value.basis){
        info.textContent="Sektoren geändert. Neue Auswahl ersetzt den bisherigen Stand erst bei Übernahme.";
        const button=node(body,"button","Neue Zuordnung beginnen");button.type="button";button.onclick=start;return;
      }
      if(saved){
        S.validate(saved.scene,ok=>{if(!ok)throw Error("Stadionhülle prüfen.")});
        value.scene.layers=saved.scene.layers;
        if(Number.isInteger(saved.index)&&value.scene.faces[saved.index])value.index=saved.index;
      }
      start();
    }catch(error){info.textContent=error.message}
  }
  root.VPFacadeInventory?.attach(apply,()=>value,send,id=>{
    const pick=q('[name="skin"]');pick.value=id;pick.dispatchEvent(new Event("change"));
  });
  apply.onclick=async()=>{
    host.parentElement.inert=true;
    try{info.textContent=await session.apply(structuredClone(value))}
    catch(error){info.textContent=error.message}
    finally{host.parentElement.inert=false}
  };
  proposal.variant.buildings.forEach((_,i)=>building.add(new Option("Stadion B"+(i+1),"B"+(i+1))));
  building.onchange=load;load();
}
root.VPFacadeShellView={show,mount};
})(globalThis);
