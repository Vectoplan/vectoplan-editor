// A and B remain editable. C is a read-only substitution until explicitly applied.
(function(root){
"use strict";
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:3});
const n=x=>fmt.format(x),letter=i=>"ABC"[i],signed=x=>(x>.0005?"+":"")+n(Math.abs(x)<.0005?0:x);
const hue=["#196854","#165b84","#855c26"];
const parts={sill:"Brüstung",middle:"Mittelfeld",head:"Sturz",axis:"Profil"};
const checks={MISSING_SUPPORT:"Auflager fehlt",REACH:"Reichweite",INFILL_DEPTH:"Füllungsdicke",CLEARANCE:"Durchgang",OPEN_EDGE:"Freier Rand"};
function validate(data,q,base){
  if(!data?.ok)throw Error(data?.error?.message||data?.message||"Bilanz nicht verfügbar.");
  if(data.operation!=="balance"||data.runId!==q.runId||data.schema!==q.schema||
     data.baseRevision!==q.baseRevision||data.buildingId!==base.buildingId||
     data.structureHash!==base.structureHash||data.designBasis!==base.designBasis||
     JSON.stringify(data.faces)!==JSON.stringify(base.faces.map(f=>f.id))||data.variants?.length!==3||
     data.variants[2].reference.variant!==q.balance.variant||
     data.variants[2].system!==(q.balance.family==="panel"?"A":"B")||
     !base.variants.every((v,i)=>v.id===data.variants[i].system&&v.reference.revision===data.variants[i].reference.revision))
    throw Error("Fassaden- oder Produktstand hat sich geändert. Neu berechnen.");
  for(const v of data.variants){
    const a=v.areas;
    if(Math.abs(a.gross-a.opaque-a.glazed-a.door-a.void)>.00001||
       Math.abs(a.gross-data.variants[0].areas.gross)>.00001||
       !v.lines.every(l=>Number.isFinite(l.total)&&Math.abs(l.total-l.parts.reduce((sum,p)=>sum+p[6],0))<.00001))
      throw Error("Einzelbeiträge oder Flächenbilanz widersprechen sich.");
  }
  return data.variants;
}
function create(){
  let job,choice="profile/therm76",target=50,selected=2;
  const feedback=new Map();
  function cancel(){job?.abort()}
  function show(host,base,query,functions,glass,send,promote,go){
    cancel();
    host.innerHTML=`<section class="fb-board">
      <div class="fb-tools"><label>Vergleichsvariante C <select aria-label="Produkt für C"></select></label>
        <label>Ziel Fensterfelder <input type="number" min="0" max="100" step="1" aria-label="Ziel Fensteranteil"> %</label>
        <button type="button" data-promote disabled></button></div>
      <output aria-live="polite"></output><div class="fb-body" hidden>
      <div class="fb-cards"></div><p class="fb-score"></p>
      <div class="fb-measures"></div>
      <div class="fb-detail"><section><div class="fb-tools"><b>Einzelbeiträge</b>
        <select aria-label="Variante für Einzelbeiträge"></select><select aria-label="Mengenart"></select>
        <select aria-label="Abschnitt der Menge"></select></div>
        <div class="fb-trace"></div><div class="fb-tools"><button data-prev>←</button><span data-page></span><button data-next>→</button></div>
        <small>Geometrische Mengen vor LV-Regeln. Die Eingangsfläche ist reserviert. Aufgesetzte Systeme sind eine zusätzliche Ebene.</small></section>
        <section><b>Prüfungen und Quellen</b><div class="fb-review"></div></section>
      </div></div></section>`;
    const el=s=>host.querySelector(s),text=(p,tag,t)=>{const a=document.createElement(tag);a.textContent=t;p.append(a);return a};
    const pick=el("[aria-label='Produkt für C']"),use=el("[data-promote]"),goal=el("input");
    const [variant,kind,section]=host.querySelectorAll(".fb-detail select");
    goal.value=target;
    for(const family of ["profile","panel"]){
      const v=base.variants[family==="panel"?0:1];
      for(const [id,title] of Object.entries(base.products[family]))
        if(id!=="neutral"&&id!==v.reference.variant)pick.add(new Option(v.id+" · "+title,family+"/"+id));
    }
    pick.value=choice;
    if(!pick.value)pick.value=base.variants[1].reference.variant==="therm76"?"profile/fws50":"profile/therm76";
    let vs,page=0;
    function trace(){
      const l=vs[selected].lines[kind.selectedIndex],container=el(".fb-trace");
      const rows=l.parts.filter(p=>section.value===""||String(p[0])===section.value);
      const total=rows.reduce((s,p)=>s+p[6],0),start=page*4;
      container.replaceChildren();
      text(container,"strong",n(total)+" "+l.unit+" · "+n(rows.length)+" Beiträge");
      const other=vs[2].system==="B"?1:0;
      const pair=selected===2?vs[other]:selected===other?vs[2]:null;
      const compare=pair?.lines.find(r=>r.kind===l.kind&&r.product===l.product);
      for(const [face,key,x,y,w,h,value] of rows.slice(start,start+4)){
        const line=text(container,"div","");
        const button=text(line,"button","Abschnitt "+(face+1));
        const [,at,band]=key.split("/");
        button.onclick=()=>go(face,vs[selected].system,Number(at)/1000);
        button.title="Zum Ausgangsraster von "+vs[selected].system;
        const desc=text(line,"span",parts[band]+" · "+n(x)+" / "+n(y)+" mm");
        text(desc,"small",n(w)+" × "+n(h)+" mm");
        const old=compare?.parts.find(p=>p[1]===key);
        const valueTag=text(line,"b",n(value)+" "+l.unit);
        if(pair)text(valueTag,"small",old?"Δ "+signed(value-old[6])+" "+l.unit:"Nur hier");
        line.title=key;
      }
      el("[data-prev]").disabled=page===0;el("[data-next]").disabled=start+4>=rows.length;
      el("[data-page]").textContent="Seite "+(page+1)+" von "+Math.ceil(rows.length/4);
    }
    function sections(){
      const l=vs[selected].lines[kind.selectedIndex];
      section.replaceChildren(new Option("Alle Abschnitte",""));
      for(const i of new Set(l.parts.map(p=>p[0])))section.add(new Option((i+1)+" · "+base.faces[i].levelId,i));
      page=0;trace();
    }
    function review(){
      selected=variant.selectedIndex;
      const v=vs[selected],r=el(".fb-review");
      r.replaceChildren();
      kind.replaceChildren(...v.lines.map(l=>new Option(l.product||l.name)));
      sections();
      const names=Object.entries(v.checks).map(([k,c])=>n(c)+" × "+(checks[k]||k));
      text(r,"p",[...v.notes,...names].join(" · ")||"Keine erkannten Rasterkonflikte. Produktkombination und Anschlüsse offen.");
      const links=text(r,"div","");
      for(const [i,url] of [...new Set([...v.reference.sources,...v.lines.map(l=>l.source).filter(Boolean)])].entries()){
        if(!/^https:\/\//.test(url))continue;
        const a=text(links,"a",(i+1)+" · "+new URL(url).hostname.replace(/^www\./,""));
        a.href=url;a.rel="noopener noreferrer";a.target="_blank";
      }
      text(r,"small","Produkt "+v.reference.revision.slice(0,10)+" · Entwurf "+v.revision.slice(0,10));
      const notes=feedback.get(v.revision)||{};
      for(const label of ["Wärme","Schall","Tragwerk"]){
        const row=text(r,"label",label),input=document.createElement("input");
        input.maxLength=240;input.placeholder="Offen · Rückmeldung und Quelle";input.value=notes[label]||"";
        input.oninput=()=>{notes[label]=input.value;feedback.set(v.revision,notes);score()};
        row.append(input);
      }
      text(r,"small","Notizen gelten für diesen Entwurfsstand bis zum Schließen des Dialogs. Kein Fachnachweis.");
    }
    const percent=v=>100*v.areas.glazed/v.areas.gross;
    function score(){
      const x=goal.valueAsNumber,out=el(".fb-score");
      if(!Number.isFinite(x)||x<0||x>100){out.textContent="Ziel zwischen 0 und 100 % wählen.";return}
      target=x;
      const distances=vs.map(v=>Math.abs(percent(v)-x)),best=Math.min(...distances);
      const winners=distances.flatMap((d,i)=>d-best<.00001?[letter(i)]:[]);
      const i=vs[2].system==="B"?1:0;
      out.textContent=winners.join(" und ")+" am nächsten am Flächenziel · Abstand "+n(best)+" Prozentpunkte. "+
        "C gegenüber "+letter(i)+" · "+signed(vs[2].infill-vs[i].infill)+" m² Fensterfelder nach Profilabzug. "+
        "Fachprüfungen separat bewerten.";
    }
    function render(){
      const cards=el(".fb-cards"),table=el(".fb-measures");
      cards.replaceChildren();table.replaceChildren();variant.replaceChildren();
      for(const [i,v] of vs.entries()){
        const card=text(cards,"div",""),a=v.areas;
        card.style.setProperty("--fb-hue",hue[i]);
        text(card,"small",letter(i)+" · "+(v.system==="A"?"Lochfassade":"Pfosten-Riegel")+(i===2?" · Raster "+v.system:""));
        text(card,"b",v.product.name);
        const bar=text(card,"div","");bar.className="fb-bar";
        for(const [key,color] of [["glazed","#4594be"],["opaque","#b9a887"],["door","#36655a"],["void","#ccd6dd"]]){
          const segment=text(bar,"span","");segment.style.width=a[key]/a.gross*100+"%";segment.style.background=color;
        }
        text(card,"span",n(percent(v))+" % Fensterfelder · "+v.fields+" Flügel");
        text(card,"small",v.issueCount+" Konflikte · "+v.notes.length+" Hinweise");
        variant.add(new Option("Variante "+letter(i),i));
      }
      const measure=(name,fn,unit)=>{
        text(table,"span",name+" ("+unit+")");
        for(const v of vs){const val=fn(v);text(table,"b",val==null?"–":n(val))}
      };
      text(table,"strong","Geometrische Mengen");
      for(const id of "ABC")text(table,"b",id);
      for(const [key,name] of [["gross","Bezugsfläche"],["opaque","Opak"],["glazed","Fensterfelder brutto"],
        ["door","Eingang"],["void","Freifeld"],["replaced","Durch PV ersetzt"],["added","Vorgelagert"]]){
        if(vs.some(v=>v.areas[key]))measure(name,v=>v.areas[key],"m²");
      }
      measure("Fensterfelder nach Profilabzug",v=>v.infill,"m²");
      for(const [key,label,unit] of [["panel","Tafeln","m²"],["spandrel","Füllungen","m²"],["mullion","Pfosten","m"],
        ["transom","Riegel licht","m"],["edge","Randprofile","m"]])
        measure(label,v=>v.lines.find(l=>l.kind===key)?.total,unit);
      variant.selectedIndex=selected;
      score();review();
      use.disabled=false;el(".fb-body").hidden=false;
    }
    async function run(){
      cancel();
      const controller=job=new AbortController();
      choice=pick.value;
      const [family,id]=choice.split("/"),system=family==="panel"?"A":"B";
      use.disabled=true;use.textContent="C auf "+system+" anwenden";
      el(".fb-body").hidden=true;
      el("output").textContent="Drei Varianten werden auf demselben Tragwerk berechnet …";
      const q={...query,operation:"balance",runId:query.runId+"-balance",balance:{family,variant:id,functions,glass}};
      use.onclick=()=>promote(family,id,system);
      try{
        const data=await send(q,controller.signal);
        if(controller.signal.aborted)return;
        vs=validate(data,q,base);
        render();
        el("output").textContent="Blau = Fensterfelder, Sand = opak, Grün = Eingang. Bei der Lochfassade zählen die Rahmen mit. Bei Pfosten-Riegel ist die Profilansicht abgezogen.";
      }catch(e){if(!controller.signal.aborted)el("output").textContent=e.message}
    }
    pick.onchange=run;variant.onchange=review;kind.onchange=sections;section.onchange=()=>{page=0;trace()};
    goal.oninput=()=>{if(vs)score()};
    el("[data-prev]").onclick=()=>{page--;trace()};el("[data-next]").onclick=()=>{page++;trace()};
    run();
  }
  return {show,cancel};
}
root.VPFacadeBalance={create,validate};
})(globalThis);
