(function(root){
"use strict";
const F=root.VPFacadeActive,G=root.VPFacadeActiveGeometry;
const fmt=(n,d=2)=>n.toLocaleString("de-DE",{maximumFractionDigits:d});
function element(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
function elevation(svg,plan,part,selected,choose){
  const {width,f}=part;
  const aligned=plan.faces.filter(({f:b,width:w})=>Math.abs(width-w)<.1&&
    [0,2,3,4].every(i=>Math.abs(b.base[i]-f.base[i])<.00001));
  const levels=aligned.length<=8?aligned:[part];
  const base=Math.min(...levels.map(r=>r.f.base[1])),top=Math.max(...levels.map(r=>r.f.base[1]+r.height));
  const H=top-base,scale=Math.min(606/width,240/H),left=(640-width*scale)/2,bottom=(270+H*scale)/2;
  const viewHeight=Math.max(130,H*scale+24);
  svg.setAttribute("viewBox","0 "+(270-viewHeight)/2+" 640 "+viewHeight);
  const X=x=>left+x*scale,Y=y=>bottom-y*scale;
  function shape(parent,tag,attrs){
    const e=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
    parent.append(e);return e;
  }
  for(const row of levels){
    const level=row.f.base[1]-base;
    for(const cell of row.cells){
      const [x,y,w,h]=cell.rect;
      const g=shape(svg,"g",cell.editable?{"data-field":cell.key}:{});
      const rect=(a,b,c,d,fill,stroke="none",line=.65)=>shape(g,"rect",{x:X(a),y:Y(level+b+d),
        width:c*scale,height:d*scale,fill,stroke,"stroke-width":line});
      const bg=({0:"#344756",1:"#c6cfd4",2:"#9cc8da",4:"#6598ac",8:"#fff"})[cell.kind];
      rect(x,y,w,h,bg,"#536976");
      if(cell.kind===1)for(const r of cell.base)rect(...r,plan.system==="A"?"#e9dfc9":"#738392","#8998a1",.45);
      if(cell.kind===4)shape(g,"polyline",{points:[[x,y],[x+w/2,y+h],[x+w,y]].map(([u,v])=>
        [X(u),Y(level+v)].join(",")).join(" "),stroke:"#345566","stroke-width":.9,fill:"none"});
      if(cell.id!=="off")G.draw(cell,(a,b,c,d,z,fill)=>rect(a,b,c,d,fill),()=>{},(a,b,z,u,v,fill)=>{
        shape(g,"ellipse",{cx:X(a),cy:Y(level+b),rx:u*scale,ry:v*scale,fill});
      });
      if(cell.missing)rect(x,y,w,h,"#ffdcb4","#b86022");
      if(cell.editable){
        const title=shape(g,"title",{});title.textContent=F.labels[cell.band]+" · "+F.catalog[cell.id].title;
        rect(x,y,w,h,"transparent",cell.assignment&&cell.assignment!=="auto"?"#924db8":"#415666",.65);
        g.onclick=()=>choose(row.index,cell.key);
      }
    }
  }
  if(selected){
    const [x,y,w,h]=selected.rect;
    shape(svg,"rect",{x:X(x),y:Y(f.base[1]-base+y+h),width:w*scale,height:h*scale,
      fill:"none",stroke:"#e77317","stroke-width":2.5,"pointer-events":"none"});
  }
}
function section(host,cell,system){
  const p=F.catalog[cell.id],c=cell.settings,d=cell.demand;
  const mass=n=>n==null?"offen":fmt(n)+" kg";
  element(host,"summary","Feldaufbau, Wartung und Lastanforderung an 03");
  const link=element(host,"a",p.name+" · "+p.title+" ↗");
  link.href=system==="B"&&p.glazing||p.url;link.target="_blank";link.rel="noopener noreferrer";
  const bar=element(host,"div","");bar.className="va-section";
  const part=(title,number,color)=>{
    const piece=element(bar,"span",title);
    piece.style.flexGrow=number;piece.style.background=color;
  };
  part(p.replace?"Aufbau":"Grundfeld",0,"#42586d");
  part(d.space+" mm",d.space,"#207476");
  part(p.depth+" mm",p.depth,p.color);
  element(host,"div","Von innen nach außen · Leitungsraum und Bauteiltiefe als Entwurf. "+
    (p.replace?"Die PV-Füllung ersetzt das Grundmaterial.":"Ausladung "+fmt(d.depth)+" mm vor dem Grundfeld."));
  element(host,"div",p.supply+" · "+F.access[c.access]+" · "+p.swap);
  element(host,"div","Masse der Funktionsteile "+mass(d.added)+" · Abzug "+mass(d.removed)+" · Differenz "+mass(d.delta));
  element(host,"div","Anschlusskräfte, Zugangsfläche und Demontageweg bleiben zu prüfen.");
}
function show(host,scene,system,state,layers,index,key,update){
  const expanded=host.querySelector(".va-section-detail")?.open;
  host.innerHTML=`<section class="va-functions">
    <div class="va-suspend" hidden>Die gewählte Außenschale hat Vorrang. Die aktiven Systeme bleiben gespeichert.
      <button type="button" data-resume-active>Zur Grundfassade mit aktiven Systemen</button></div>
    <div class="va-choices"></div>
    <div class="va-grid">
      <div>
        <div class="va-picture">
          <div class="va-top"><b></b><select name="side" aria-label="Fassadenabschnitt"></select></div>
          <svg aria-label="Belegung der Fassadenfelder" viewBox="0 0 640 270"></svg>
          <div class="va-caption">Orange markiert die Auswahl. Violette Ränder kennzeichnen manuelle Änderungen.</div>
        </div>
        <div class="va-edit">
          <label>Feld<select name="field"></select></label>
          <label>Belegung<select name="assignment"></select></label>
          <button type="button" data-reset>Zurücksetzen</button>
        </div>
        <div class="va-detail"></div>
        <details class="va-section-detail" hidden></details>
        <div class="va-metrics"></div>
        <div class="va-check" role="status"></div>
      </div>
      <aside>
        <h3></h3><div class="va-text"></div>
        <a target="_blank" rel="noopener noreferrer">Herstellerunterlage ↗</a>
        <div class="va-config">
          <label>Automatisch belegen<select name="band"></select></label>
          <label>Leitungsraum · mm<input name="space" type="number" min="20" max="1200"></label>
          <label>Wartungszugang<select name="access"></select></label>
          <label><span>Masse · kg/m²</span><input name="mass" type="number" min="0.01" max="5000" step="0.01" placeholder="Offen"></label>
          <label>Ansatz · Wp/m²<input name="power" type="number" min="0.01" step="0.01" max="500" placeholder="Offen"></label>
          <label>Gefäß<select name="material"></select></label>
          <label>Anzeige<select name="light"></select></label>
          <label>Modulbreite · mm<input name="width" type="number" min="400" max="3000"></label>
          <label>Modulhöhe · mm<input name="height" type="number" min="300" max="3000"></label>
        </div>
        <div class="va-service"></div>
        <h4>Bilanz am Gebäude</h4>
        <div class="va-balance"></div>
        <small>Entwurfswerte je System. Lasten ohne Unterkonstruktion, Wind und Anschlüsse. Befestigung und Austauschweg gesondert prüfen.</small>
      </aside>
    </div></section>`;
  const q=sel=>host.querySelector(sel),field=name=>q('[name="'+name+'"]');
  const plan=F.model(scene,state,system),{s,m,l}=plan,part=plan.faces[index],id=s.selected,p=F.catalog[id];
  const items=part.cells.filter(c=>c.editable);
  const selected=items.find(c=>c.key===key)||items.find(c=>c.id!== "off")||items[0];
  const edit=a=>update(a,index,selected?.key);
  const suspended=!F.available(layers),off=id==="off";
  q(".va-suspend").hidden=!suspended;
  q("[data-resume-active]").onclick=()=>edit({resume:true});
  q(".va-grid").hidden=q(".va-choices").hidden=suspended;
  if(suspended)return;
  function select(name,choices,value,fn){
    const input=field(name);
    input.replaceChildren(...choices.map(([v,t])=>new Option(t,v)));
    input.value=value;input.onchange=()=>fn(input.value);
  }
  for(const k of F.ids){
    const prod=F.catalog[k],btn=element(q(".va-choices"),"button",prod.title);
    element(btn,"small",k==="off"?"A / B":prod.name);
    btn.type="button";btn.dataset.function=k;btn.setAttribute("aria-pressed",k===id);
    btn.style.setProperty("--va-color",prod.color);
    btn.onclick=()=>{if(k!==id)edit({id:k})};
  }
  q(".va-top b").textContent=system+" · "+scene[system].product.name;
  select("side",plan.faces.map(r=>[r.index,"Abschnitt "+(r.index+1)+" · +"+fmt(r.f.base[1]/1000)+" m"+
    (r.f.door?" · Eingang":"")]),index,i=>update(null,+i,null));
  elevation(q("svg"),plan,part,selected,(i,k)=>update(null,i,k));
  select("field",items.map(c=>[c.key,F.labels[c.band]+" · "+fmt(c.rect[0]/1000)+" m"]),selected?.key,
    k=>update(null,index,k));
  field("field").disabled=!selected;
  select("assignment",[["auto","Automatisch"],...F.ids.map(k=>[k,k==="off"?"Grundfeld belassen":F.catalog[k].title])],
    selected?.assignment||"auto",value=>edit({key:selected.key,value}));
  field("assignment").disabled=off||!selected;
  const reset=q("[data-reset]"),n=Object.keys(l.changes).length;
  reset.textContent="Alle lösen ("+n+")";reset.disabled=!n;
  reset.title="Manuelle Feldbelegungen dieser Variante am Gebäude aufheben";
  reset.onclick=()=>edit({reset:true});
  const detail=q(".va-detail");
  if(selected?.demand){
    const info=q(".va-section-detail");
    info.hidden=false;info.open=!!expanded;section(info,selected,system);
  }
  if(selected){
    const c=selected,used=F.catalog[c.id];
    detail.textContent=fmt(c.rect[2],0)+" × "+fmt(c.rect[3],0)+" mm · "+
      (c.missing?"Kein passendes Format. Grundfeld bleibt erhalten.":c.id==="off"?"Grundfeld bleibt erhalten.":
        used.title+" · "+c.units.length+" St. · "+fmt(c.m2)+" m² · "+(used.replace?"ersetzt "+c.base.length+" St.":"zusätzliche Ebene"));
  }else detail.textContent="In diesem Abschnitt gibt es kein belegbares Feld.";
  q("h3").textContent=off?"Aktive Systeme":p.code+" · "+p.name;
  q(".va-text").textContent=off?"Ein System wählen und die Belegung anschließend je Feld anpassen. Fenster, freie Felder und die Eingangsachse bleiben frei.":p.note;
  q("a").hidden=q(".va-config").hidden=q(".va-service").hidden=off;
  if(!off){
    q("a").href=system==="B"&&p.glazing||p.url;
    const c=F.config(s,id),setting=(name,val)=>edit({settings:{[name]:val}});
    select("band",Object.entries(F.bands),l.band,band=>edit({band}));
    select("access",Object.entries(F.access),c.access,v=>setting("access",v));
    select("light",[["on","Lichtbild"],["off","Aus"]],c.light,v=>setting("light",v));
    select("material",[["aluminium","Aluminium"],["stone","Steinfaser"]],c.material,v=>setting("material",v));
    for(const [name,show] of Object.entries({material:id==="trough",width:id==="rail",height:id==="rail",
      power:p.family==="pv",light:p.family==="media",mass:!p.kg}))field(name).parentElement.hidden=!show;
    field("mass").previousElementSibling.textContent=id==="trough"?"Nass · kg/Trog":id==="living"?"Nass · kg/m²":"Masse · kg/m²";
    for(const input of host.querySelectorAll(".va-config input")){
      input.value=c[input.name]??"";
      input.onchange=()=>{
        const optional=["mass","power"].includes(input.name);
        if(!input.validity.valid||!optional&&input.value===""){
          input.value=c[input.name]??"";
          q(".va-check").textContent="Eingabe zwischen "+input.min+" und "+input.max+" prüfen.";
          return;
        }
        setting(input.name,input.value===""?null:input.valueAsNumber);
      };
    }
    const serv=q(".va-service");
    element(serv,"b",p.supply);
    element(serv,"div",p.swap+" · "+F.access[c.access]);
    element(serv,"div",p.replace?"Leitungsraum im Aufbau prüfen.":"Ausladung im Entwurf "+fmt(c.space+p.depth)+" mm inkl. Leitungsraum");
    if(p.kg)element(serv,"div","Gewebemasse "+fmt(p.kg)+" kg/m² gemäß Datenblatt");
  }
  function metric(label,text){
    const block=element(q(".va-metrics"),"div",label);element(block,"b",text);
  }
  metric("Grundbestand",fmt(m.base)+" St.");
  metric("Davon ersetzt",fmt(m.removed)+" St.");
  metric("Verbleibend",fmt(m.kept)+" St.");
  metric("Funktionsteile",fmt(m.count)+" St.");
  metric("Funktionsfläche",fmt(m.area)+" m²");
  metric("Leitungsraum¹",fmt(m.service,3)+" m³");
  const balance=q(".va-balance");
  const line=(name,value)=>{
    const row=element(balance,"div",name);element(row,"b",value);
  };
  line(system==="A"?"Verbleibende Tafeln":"Verbleibende opake Füllung",fmt(m.keptM2)+" m²");
  for(const [k,t] of Object.entries(plan.byProduct)){
    const prod=F.catalog[k];
    line(prod.title,fmt(t.count)+" St. · "+fmt(t.area)+" m²");
    if(prod.family==="media")line("Bildraster · freie Gewebefläche",fmt(t.pixels)+" Px · "+fmt(t.free)+" m²");
    if(prod.family==="pv")line("Nennleistung im Ansatz",t.noPower?"offen":fmt(t.watts/1000,3)+" kWp");
    if(t.wetLimit)line("Vlies nass · Datenblatt","< "+fmt(Math.ceil(t.wetLimit*100)/100)+" kg");
  }
  if(m.count){
    line("Masse Funktionsteile",m.unknown?"offen ("+fmt(m.unknown)+" St.)":fmt(m.kg)+" kg");
    if(m.removed)line("Abzug Grundbestand",m.removedKg==null?"offen":fmt(m.removedKg)+" kg");
    line("Massendifferenz für 03",m.deltaKg==null?"offen":(m.deltaKg>0?"+":"")+fmt(m.deltaKg)+" kg");
  }
  const warnings=[];
  if(m.skipped)warnings.push(fmt(m.skipped)+" Felder ohne passendes Format.");
  if(m.dormant)warnings.push(fmt(m.dormant)+" Zuordnungen wegen geändertem Raster oder Öffnungen pausiert.");
  if(m.noAccess)warnings.push("Wartungszugang für "+fmt(m.noAccess)+" Teile offen.");
  if(plan.byProduct.rail)warnings.push("Verankerungsgrund der Konsolen ungeprüft.");
  if(plan.byProduct.living&&F.config(s,"living").mass>=F.catalog.living.wetLimit)
    warnings.push("Nassansatz erreicht oder überschreitet die Angabe für das Vlies. Mehrlasten gesondert klären.");
  if(!off&&!m.count)warnings.push("Keine Funktionsteile verlegt.");
  const note=q(".va-check");
  note.textContent=warnings.join(" ")+" ¹ Flächenbezogene Reserve. Die Leitungsführung ist separat zu planen.";
  note.dataset.warn=!!warnings.length;
}
root.VPFacadeActiveView={show};
})(globalThis);
