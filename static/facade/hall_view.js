// 05.7 · Façade elevation, gate section and per-system choices on one hall frame.
(function(root){
"use strict";
const H=root.VPFacadeHall;
const fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const mm=n=>fmt(n)+" mm";
function node(tag,parent,text){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
}
function plot(svg,width,height){
  svg.replaceChildren();svg.setAttribute("viewBox","0 0 "+width+" "+height);
  function shape(tag,attrs){
    const n=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    svg.append(n);return n;
  }
  return {
    rect:(x,y,w,h,fill,stroke="none")=>shape("rect",{x,y,width:w,height:h,fill,stroke}),
    line:(x1,y1,x2,y2,stroke,dash="none",size=1)=>shape("line",{x1,y1,x2,y2,stroke,"stroke-width":size,"stroke-dasharray":dash}),
    text:(x,y,text,fill="#36546a",anchor="middle")=>{
      const t=shape("text",{x,y,fill,"text-anchor":anchor,"font-size":12,"font-weight":600});
      t.textContent=text;
    }
  };
}
function elevation(svg,f,v,bay,rails){
  const {rect,line,text}=plot(svg,600,190);
  const height=f.roof[0][1]-120,k=Math.min(562/f.length,128/height);
  const X=x=>300+(x-f.length/2)*k,Y=y=>161-y*k;
  const panel=([x,y,w,h],fill,stroke)=>rect(X(x),Y(y+h),w*k,h*k,fill,stroke);
  const dark="#24415a",top=Y(height);
  panel([0,0,f.length,height],"#a4b3bb");
  panel([0,150,f.length,height-150],v.product.swatch);
  for(const [i,x] of v.edges.entries()){
    if(i&&x-v.edges[i-1]<300)panel([v.edges[i-1],150,x-v.edges[i-1],height-150],"#f7b755");
    line(X(x),top,X(x),Y(150),v.courses.length?"#ffffffcc":"#ffffff80","none",v.courses.length?2:1);
  }
  for(let i=1;i<v.courses.length;i++){
    const a=v.courses[i-1],b=v.courses[i];
    if(b-a<300)panel([0,a,f.length,b-a],"#f7b755");
    line(X(0),Y(b),X(f.length),Y(b),"#ffffffaf");
  }
  if(v.band){
    const [,y,w,h]=v.band;
    panel(v.band,v.light.swatch,dark);
    for(let x=0;x<w;x+=v.light.moduleMm)line(X(x),Y(y),X(x),Y(y+h),"#ffffffaa");
  }
  if(v.vent){
    const [x,y,w,h]=v.vent;
    panel(v.vent,dark);
    for(let i=1;i<5;i++)line(X(x),Y(y+i*h/5),X(x+w),Y(y+i*h/5),"#bbd2d7");
  }
  const [x,y,w,h]=f.gate,t=y+h;
  panel(f.gate,"#405769",dark);
  for(const [offset,part,glazed] of H.sections(v.door,h)){
    if(glazed)panel([x,y+offset,w,part],"#bde5f0");
    line(X(x),Y(y+offset),X(x+w),Y(y+offset),"#ffffff90");
  }
  const stroke=v.issues.some(i=>i.zone==="gate"||i.zone==="track")?"#c03622":dark;
  line(X(x),Y(t),X(x+w),Y(t),stroke,"none",3);
  if(rails)for(const [a,h,b] of v.rails)line(X(a),Y(h),X(b),Y(h),"#fac55e","none",1.3);
  f.axes.forEach((a,i)=>{
    const selected=i===bay-1||i===bay;
    line(X(a),22,X(a),164,selected?dark:"#39546777","3 4");
    if(selected||f.length*k/f.axes.length>24||i%3===0)text(X(a),16,i+1,selected?dark:"#677e8b");
  });
  line(X(0)-7,162,X(f.length)+7,162,dark);
  text(300,182,mm(f.length)+"   ·   "+(f.axes.length-1)+" Felder   ·   Tor im Feld "+bay);
}
function section(svg,f,v,obstacle){
  const {rect,line,text}=plot(svg,600,125);
  const [,,start,,,end]=v.run,head=v.run[1],ceiling=Math.min(f.clear,f.roof[0][1]-120);
  const danger=v.issues.some(i=>i.zone==="track"),ink=danger?"#af3826":"#09695f";
  const k=485/Math.max(end+400,obstacle?.[5]||0);
  const sy=84/Math.max(ceiling-head,v.track.head+200,(obstacle?.[4]||0)-head+100);
  const X=z=>48+k*z,Y=y=>99-sy*(y-head);
  rect(48,6,k*start,97,v.product.swatch);
  line(35,99,562,99,"#46647a","3 3");
  rect(X(start),Y(v.run[4]),k*(end-start),sy*v.track.head,danger?"#fbdad2":"#b9e8df",ink);
  line(38,Y(ceiling),577,Y(ceiling),"#455d71","none",2);
  text(574,Y(ceiling)-4,"Frei bis "+mm(ceiling),"#455d71","end");
  if(obstacle)rect(X(obstacle[2]),Y(obstacle[4]),180*k,180*sy,"#e78631","#984600");
  text(48,117,"Tor","#36546a","start");
  text(566,117,"Laufweg "+mm(end-start)+"   ·   oben "+mm(v.track.head)+"   ·   seitlich "+mm(v.track.side),ink,"end");
}
function mount(host,{proposal,send,token,open}){
  host.classList.add("vl-hall");
  host.innerHTML=`
    <div class="vl-head"><select aria-label="Halle auswählen"></select>
      <span role="status"></span><button type="button" data-apply disabled>Hallenfassaden übernehmen</button></div>
    <div class="vl-body" hidden>
      <div class="vl-choices"></div>
      <div class="vl-grid">
        <div>
          <div class="vl-title"><b>Torfront · Tragwerksachsen</b><label><input type="checkbox" class="vl-rails"> Riegel einblenden</label></div>
          <svg class="vl-front" role="img" aria-label="Hallenfront mit Tor, Tragachsen und Fugen"></svg>
          <div class="vl-title"><b>Schnitt · Torlauf</b><span>Entwurfsmaße ab Hallensohle und Außenkante</span></div>
          <svg class="vl-cut" role="img" aria-label="Höhen- und Tiefenreserve im Torschnitt"></svg>
          <div class="vl-result" role="status"></div>
          <div class="vl-amounts"></div>
        </div>
        <div>
          <h3></h3><div class="vl-layers"></div>
          <div class="vl-spec"></div>
          <form>
            <label>Verlegung an der Torfront<select name="orientation"><option value="vertical">Senkrecht</option><option value="horizontal">Waagerecht</option></select></label>
            <label>Paneeldicke<select name="thickness"></select></label>
            <label>Stoß auf Stützenachse<select name="spanBays"><option value="1">Jedes Feld</option><option value="2">Bis zu zwei Felder</option></select></label>
            <label>Anfangshöhe in mm · 0 = Auto<input name="firstRow" type="number" min="0" required></label>
            <label>Anfangsbreite in mm · 0 = Auto<input name="first" type="number" min="0" required></label>
            <label>Lüftung · Renson 452<select name="ventBay"></select></label>
            <label>Lichtband<select name="light"><option value="pc">Rodeca · Polycarbonat</option><option value="glass">LINIT · Profilbauglas</option><option value="none">Ohne Lichtband</option></select></label>
            <label>Bandhöhe in mm<input name="bandHeight" type="number" min="300" max="2600" required></label>
            <label>Sektionaltor · Sockel<select name="door"><option value="spu">Hörmann SPU F42</option><option value="apu">APU F42 · 750 mm</option><option value="apu1500">APU F42 · 1.500 mm</option></select></label>
            <label>Torlauf<select name="track"><option value="standard">Normalführung</option><option value="low">Niedrige Führung</option></select></label>
            <label class="vl-service"><input name="enabled" type="checkbox"> Leitung 180 × 180 mm · alle Varianten</label>
            <label>Ab Front in mm<input name="depth" type="number" min="0" required></label>
            <label>Über Tor in mm<input name="height" type="number" min="0" max="6000" required></label>
            <button type="submit">Maße prüfen</button>
          </form>
          <div class="vl-sources"></div><small class="vl-note"></small>
        </div>
      </div>
    </div>`;
  const q=s=>host.querySelector(s),form=q("form"),fields=form.elements;
  const building=q(".vl-head select"),status=q(".vl-head span"),apply=q("[data-apply]");
  const picks=q(".vl-choices"),body=q(".vl-body"),rails=q(".vl-rails");
  let snap,session,active,service,settings,result,buildingId,abort,sequence=0,dirty=false;
  const record=()=>H.record(snap,result,active,service);
  function draw(){
    const f=snap.frame,v=result.variants.find(o=>o.id===active),p=v.product;
    for(const button of picks.children)button.setAttribute("aria-pressed",button.dataset.wall===active);
    const horizontal=v.settings.orientation==="horizontal",adjustable=!!p.thicknesses;
    q("h3").textContent=p.name+(adjustable?"":" · "+mm(p.depthMm));
    q(".vl-layers").textContent=p.layers.join("  ›  ");
    const specs=["Raster "+mm(p.outerMm||p.moduleMm)];
    if(p.maxLengthMm)specs.push("max. "+fmt(p.maxLengthMm/1000)+" m");
    if(p.kgM2)specs.push(fmt(p.kgM2)+" kg/m²");
    q(".vl-spec").textContent=specs.join("  ·  ");
    const links=q(".vl-sources");links.replaceChildren();
    for(const part of [p,{name:"Verlegung",url:p.mountingUrl},{name:p.outerName,url:p.outerUrl},v.light,v.door,v.vent&&result.grille,result.office]){
      if(!part?.url)continue;
      const link=node("a",links,part.name);link.href=part.url;link.target="_blank";link.rel="noopener noreferrer";
    }
    q(".vl-note").textContent=p.review+" "+(v.light?v.light.review+" ":"")+
      "Führungen, Leitung und Anschlüsse sind Entwurfsannahmen. Systemkombination ungeprüft.";
    function show(key,visible){
      fields[key].disabled=!visible;
      fields[key].closest("label").hidden=!visible;
    }
    show("orientation",adjustable);show("thickness",adjustable);
    show("spanBays",horizontal);show("firstRow",horizontal);show("first",!horizontal);
    fields.thickness.replaceChildren(...(p.thicknesses||[]).map(d=>new Option(mm(d),d)));
    fields.first.max=fields.firstRow.max=p.outerMm||p.moduleMm;
    for(const [key,value] of Object.entries(v.settings))fields[key].value=value;
    fields.bandHeight.disabled=!v.light;
    fields.enabled.checked=service.enabled;
    for(const k of ["depth","height"]){
      fields[k].value=service[k];show(k,service.enabled);
    }
    elevation(q(".vl-front"),f,v,result.gateBay,rails.checked);
    section(q(".vl-cut"),f,v,H.obstacles(f,service)[0]?.box);
    const note=q(".vl-result");note.replaceChildren();note.dataset.state=v.blocked?"blocked":v.issues.length?"warn":"ok";
    node("b",note,(v.blocked?"Gesperrt":v.issues.length?"Hinweis":"Torlauf frei")+
      (horizontal?" · Randreihe ":" · Randplatte ")+mm(v.edgeMm)+
      " · Tor "+fmt(f.gate[2])+" × "+mm(f.gate[3]));
    for(const i of v.issues)node("div",note,i.message);
    const a=v.amounts,values=q(".vl-amounts");values.replaceChildren();
    if(a)for(const [title,n,unit] of [["Hallenwand netto",a.wallM2],["Büroflügel brutto",a.officeGrossM2],
      ["Abzug Büroeingang",a.officeEntryM2],["Büroflügel netto",a.officeNetM2],["Lichtband",a.lightM2],
        ["Toröffnung",a.gateM2],["Lüftung",a.ventM2],["Riegel vorn",a.railM," m"],
        ["Torwechsel mit Pfosten",a.gateFrameM," m"],["Lichtfelder ca.",a.lightFields," Stück"],
        [a.cassetteM2?"Kassettenlage":"Giebel netto",a.cassetteM2||a.endM2],
        ["Längstes Frontfeld",a.longestFrontMm/1000," m"],[horizontal?"Reihen bis Band / Traufe":"Paneelspalten",horizontal?v.courses.length-1:v.edges.length-1,""],
        ["Paneelmasse netto ca.",a.panelKg," kg"]]){
      const cell=node("div",values,title);
      node("b",cell,n==null?"k. A.":fmt(n)+(unit??" m²"));
    }
    apply.disabled=v.blocked;session.cache(record());
  }
  function select(id){
    if(dirty){if(form.reportValidity())calculate(id);return}
    active=id;draw();status.textContent="Auswahl vorgemerkt.";
  }
  async function calculate(next=active){
    if(dirty){
      const params=settings[active];
      for(const key of Object.keys(params)){
        const field=fields[key];
        if(!field.disabled)params[key]=typeof params[key]==="number"?Number(field.value):field.value;
      }
      service={enabled:fields.enabled.checked,depth:fields.depth.valueAsNumber,height:fields.height.valueAsNumber};
    }
    abort?.abort();abort=new AbortController();
    const {signal}=abort,runId="hall-"+token+"-"+(++sequence);
    status.textContent="Prüfe Torlauf und Riegel …";apply.disabled=true;body.inert=true;
    try{
      const data=await send({schema:"vp-facade/1",operation:"hall",buildingId,runId,baseRevision:token,
        frame:snap.frame,settings,obstacles:H.obstacles(snap.frame,service)},signal);
      if(signal.aborted)return;
      if(data.operation!=="hall"||data.runId!==runId||data.baseRevision!==token||data.buildingId!==buildingId||
        data.variants.length!==H.ids.length||!data.variants.every((v,i)=>v.id===H.ids[i]))
        throw Error("Antwort passt nicht zur Halle.");
      result=data;active=next;dirty=false;
      picks.replaceChildren();
      for(const v of data.variants){
        H.checkMembers(snap,v);settings[v.id]={...v.settings};
        const b=node("button",picks,"");b.type="button";b.dataset.wall=v.id;
        b.style.setProperty("--wall",v.product.swatch);
        node("b",b,v.product.name);
        node("small",b,v.settings.orientation==="horizontal"?"Waagerecht":v.product.thicknesses?"Senkrecht":v.product.title);
        node("span",b,v.blocked?"Gesperrt":v.issues.length?"Hinweis":"Verfügbar").dataset.blocked=v.blocked;
        b.onclick=()=>select(v.id);
      }
      draw();body.hidden=false;
      status.textContent=session.initial&&session.initial.basis!==data.designBasis?"Tragwerk geändert. Varianten prüfen.":
        fmt(snap.frame.length/1000)+" m Front · "+fmt((snap.frame.depth-snap.frame.split)/1000)+
        " m Büroflügel · gleiche Achsen für alle Systeme";
    }catch(error){if(!signal.aborted){dirty=true;status.textContent=error.message}}
    finally{if(!signal.aborted)body.inert=false}
  }
  function load(){
    abort?.abort();body.hidden=true;apply.disabled=true;dirty=false;
    try{
      buildingId=building.value;snap=H.snapshot(proposal,building.selectedIndex);
      session=open(buildingId);
      const old=session.initial;
      active=H.ids.includes(old?.active)?old.active:"ks";
      settings=old?.settings||{};service=old?.service||{enabled:false,depth:1600,height:350};
      const count=snap.frame.axes.length-1;
      fields.ventBay.replaceChildren(new Option("Ohne Gitter","0"));
      for(let k=1;k<=count;k++)fields.ventBay.add(new Option("Feld "+k,k));
      for(const s of Object.values(settings))if(s.ventBay>count)s.ventBay=0;
      fields.depth.max=Math.floor(snap.frame.split)-180;
      service.depth=Math.min(service.depth,Number(fields.depth.max));
      calculate();
    }catch(error){status.textContent=error.message}
  }
  proposal.variant.buildings.forEach((_,i)=>building.add(new Option("Halle B"+(i+1),"B"+(i+1))));
  building.onchange=load;
  rails.onchange=()=>elevation(q(".vl-front"),snap.frame,result.variants.find(v=>v.id===active),result.gateBay,rails.checked);
  form.oninput=()=>{
    dirty=true;apply.disabled=true;status.textContent="Geänderte Maße prüfen.";
    q(".vl-amounts").replaceChildren();
    q(".vl-result").dataset.state="warn";
    q(".vl-result").textContent="Zeichnung zeigt die zuletzt geprüften Maße.";
  };
  form.onchange=e=>{if(e.target.type!=="number"&&form.reportValidity())calculate()};
  form.onsubmit=e=>{e.preventDefault();calculate()};
  root.VPFacadeInventory?.attach(apply,record,send,select);
  apply.onclick=async()=>{
    host.parentElement.inert=true;
    try{status.textContent=await session.apply(record())}
    catch(error){status.textContent=error.message}
    finally{if(!abort.signal.aborted)host.parentElement.inert=false}
  };
  load();return ()=>abort?.abort();
}
root.VPFacadeHallView={mount};
})(globalThis);
