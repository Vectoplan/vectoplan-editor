// Compare the native variants of one building. The server and Core measure the same record.
(function(root){
"use strict";
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:3});
const n=x=>fmt.format(x),letter=i=>"ABC"[i],hues=["#176959","#165b84","#855c26"];
const contributions=rows=>rows.reduce((sum,p)=>sum+(p[3]??1),0);
function choices(value){
  const s=value.scene,l=s.layers;
  if(l)return root.VPFacadeShells.ids(l);
  switch(s.type){
    case "residential":return root.VPFacadeHousing.ids;
    case "hall":return root.VPFacadeHall.idsFor(s);
    case "curves":return root.VPFacadeCurves.ids(s.kind);
    case "tower":return root.VPFacadeTower.ids;
    case "special":return root.VPFacadeSpecial.ids;
    default:return [];
  }
}
function selected(v){return v.scene.layers?root.VPFacadeShells.id(v.scene.layers):v.active}
async function encode(record){
  const raw=new TextEncoder().encode(JSON.stringify(record));
  if(raw.length<95000)return {record};
  if(raw.length>262144||!root.CompressionStream)throw Error("Fassadenstand für den Vergleich zu groß.");
  const data=new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes=new Uint8Array(await new Response(data).arrayBuffer());
  if(bytes.length>71000)throw Error("Vergleich zu groß. Bitte die Fachfläche verkleinern.");
  let bin="";
  for(const x of bytes)bin+=String.fromCharCode(x);
  return {gzip:btoa(bin)};
}
function node(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
function select(parent,label,options,fn){
  const el=node(parent,"select","");
  el.setAttribute("aria-label",label);
  for(const [key,text] of options)el.add(new Option(text,key));
  el.onchange=()=>fn(el.value);return el;
}
function open(anchor,value,send,promote){
  const dialog=document.createElement("dialog"),state=structuredClone(value),scene=state.scene;
  const ids=choices(state),active=selected(state),layers=scene.layers;
  const title=id=>layers?root.VPFacadeShells.catalog[id].name:scene[id].product.name;
  const available=ids.filter(id=>!scene[id]?.blocked&&id!=="existing"&&id!=="generic");
  const order=[active,...available.filter(id=>id!==active),...ids.filter(id=>id!==active&&!available.includes(id))].slice(0,3);
  const notes=new Map(),cache=new Map();
  let focus=0,page=0,seq=0,controller,target="",goal="";
  dialog.className="fi-inventory";
  dialog.setAttribute("aria-label","Bilanz der Fassadensysteme");
  dialog.innerHTML=`<header><div><h2>Fassadenbilanz</h2><small>Ein Tragwerk · drei Systemstände · geometrische Mengen</small></div>
    <button type="button" aria-label="Bilanz schließen">Schließen</button></header>
    <div class="fb-board"><div class="fb-cards"></div><output role="status"></output>
    <div class="fb-measures"></div><div class="fb-tools fi-goal"></div>
    <div class="fb-detail"><section><b>Einzelbeiträge</b><div class="fb-tools"></div><div class="fb-trace"></div></section>
    <section class="fb-review"></section></div></div>`;
  const q=s=>dialog.querySelector(s),out=q("output");
  dialog.dataset.editorUiInteractive="true";
  const parent=anchor.closest("dialog"),dismiss=()=>dialog.close();
  parent?.addEventListener("close",dismiss);
  document.body.append(dialog);
  dialog.addEventListener("cancel",e=>e.stopPropagation());
  dialog.onclose=()=>{controller?.abort();parent?.removeEventListener("close",dismiss);dialog.remove()};
  q("header button").onclick=()=>dialog.close();
  function details(){
    const v=cache.get(order[focus]),box=q(".fb-detail .fb-tools"),review=q(".fb-review"),trace=q(".fb-trace");
    box.replaceChildren();review.replaceChildren();trace.replaceChildren();
    select(box,"Einzelbeiträge der Variante",order.map((id,i)=>[i,letter(i)+" · "+title(id)]),i=>{
      focus=Number(i);details();
    }).value=String(focus);
    node(review,"b","Prüfungen und Quellen");
    if(v.error){node(review,"p",v.error);return}
    node(review,"p",v.notes.join(" · ")||"Produkt und Anschlüsse projektspezifisch prüfen.");
    for(const url of v.sources){
      if(!/^https:\/\//.test(url))continue;
      const link=node(review,"a",new URL(url).hostname.replace(/^www\./,"")+" ↗");
      link.target="_blank";link.rel="noopener noreferrer";link.href=url;link.title=url;
    }
    const memo=notes.get(v.revision)||{};
    for(const label of ["Wärme","Schall","Tragwerk"]){
      const input=node(node(review,"label",label),"input","");
      input.maxLength=240;input.placeholder="Offen · Rückmeldung und Quelle";input.value=memo[label]||"";
      input.oninput=()=>{memo[label]=input.value;notes.set(v.revision,memo)};
    }
    node(review,"small","Entwurf "+v.revision.slice(0,10)+" · Notizen bis zum Schließen. Kein Fachnachweis.");
    if(!v.lines.length){node(trace,"p","Keine neuen Bauteile in dieser Variante.");return}
    let expanded=null,serial=0;
    function draw(){
      const line=expanded||v.lines[kind.selectedIndex],rows=line.parts.filter(p=>!zone.value||zone.value===p[0]);
      const reference=focus&&!expanded?cache.get(order[0]).lines?.filter(l=>l.kind===line.kind):null;
      const old=new Map(reference?.flatMap(l=>l.parts.map(p=>[p[1],p[2]])));
      trace.replaceChildren();
      node(trace,"strong",n(rows.reduce((sum,p)=>sum+p[2],0))+" "+line.unit+" · "+n(contributions(rows))+" Beiträge");
      if(v.sections&&!zone.value)node(trace,"small","Für Einzelfelder einen Abschnitt wählen.");
      for(const [region,id,amount,count] of rows.slice(5*page,5*page+5)){
        const row=node(trace,"div","");node(row,"span",region);
        const ref=node(row,"small",count?id+" · ×"+n(count):id);ref.title=id;
        const el=node(row,"b",n(amount)+" "+line.unit);
        if(reference)node(el,"small",old.has(id)?"Δ A "+n(amount-old.get(id))+" "+line.unit:"Neu zugeordnet");
      }
      const nav=node(trace,"div","");
      for(const [inc,caption] of [[-1,"Zurück"],[1,"Weiter"]]){
        if(inc===1)node(nav,"span",String(page+1)+" / "+Math.ceil(rows.length/5));
        const btn=node(nav,"button",caption);btn.type="button";btn.disabled=inc<0?!page:(page+1)*5>=rows.length;
        btn.onclick=()=>{page+=inc;draw()};
      }
    }
    async function drill(){
      const area=zone.value,section=v.sections?.[area],ticket=++serial,round=seq;
      expanded=null;page=0;
      if(!section){draw();return}
      const id=order[focus],summary=v.lines[kind.selectedIndex];
      const current=()=>ticket===serial&&seq===round&&zone.isConnected&&dialog.open;
      trace.textContent="Einzelfelder werden aufgemessen …";
      try{
        const runId="detail-"+round+"-"+ticket,payload=await encode(state);
        if(!current())return;
        const data=await send({...payload,schema:"vp-facade/1",operation:"inventory",runId,
          variant:id,revision:v.revision,section},controller.signal);
        if(!current())return;
        const l=data?.lines?.find(x=>x.kind===summary.kind&&x.unit===summary.unit&&x.product===summary.product);
        const parent=summary.parts.filter(p=>p[0]===area);
        if(!data?.ok||data.runId!==runId||data.variant!==id||data.section!==section||data.revision!==v.revision||
           !l||l.parts.length!==contributions(parent)||!l.parts.every(p=>p[0]===area&&Number.isFinite(p[2]))||
           !(Math.abs(l.parts.reduce((s,p)=>s+p[2],0)-parent.reduce((s,p)=>s+p[2],0))<.00001))
          throw Error(data?.error?.message||"Einzelfelder weichen vom Abschnitt ab. Bilanz neu laden.");
        expanded=l;draw();
      }catch(e){if(current())trace.textContent=e.message}
    }
    function sections(){
      zone.replaceChildren(new Option("Alle Abschnitte",""));
      for(const area of new Set(v.lines[kind.selectedIndex].parts.map(p=>p[0])))zone.add(new Option(area,area));
      drill();
    }
    const kind=select(box,"Mengenart",v.lines.map((l,i)=>[i,l.name+" · "+l.product]),sections);
    const zone=select(box,"Abschnitt",[],drill);
    sections();
  }
  function totals(){
    const grid=q(".fb-measures"),tools=q(".fi-goal"),metrics=new Set();
    const columns=order.map(id=>{
      const v=cache.get(id),m=new Map(Object.entries(v.metrics||{}));
      for(const l of v.lines||[]){
        const field=l.name+" ("+l.unit+")";
        m.set(field,(m.get(field)||0)+l.total);
      }
      for(const k of m.keys())metrics.add(k);
      return m;
    });
    grid.replaceChildren();tools.replaceChildren();
    node(grid,"strong","Mengen je System");
    for(const c of "ABC")node(grid,"b",c);
    for(const key of metrics){
      node(grid,"span",key);
      for(const m of columns)node(grid,"b",m.has(key)?n(m.get(key)):"–");
    }
    const shared=[...metrics].filter(k=>columns.filter(m=>m.has(k)).length>=2);
    if(!shared.length)return;
    // Prefer a quantity which actually distinguishes the alternatives.
    const varies=key=>new Set(columns.filter(m=>m.has(key)).map(m=>n(m.get(key)))).size>1;
    shared.sort((a,b)=>Number(varies(b))-Number(varies(a)));
    const score=()=>{
      const val=input.valueAsNumber;goal=input.value;target=type.value;
      if(!Number.isFinite(val)||val<0){hint.textContent="Zielwert für den Vergleich eingeben.";return}
      const diff=columns.map(m=>m.has(target)?Math.abs(m.get(target)-val):Infinity);
      const best=Math.min(...diff);
      hint.textContent="Am nächsten · "+diff.flatMap((d,i)=>d-best<1e-6?[letter(i)]:[]).join(" und ")+
        " · Abstand "+n(best)+" · nur ausgewiesene Werte";
    };
    node(tools,"b","Zielwert");
    const type=select(tools,"Vergleichsgröße",shared.map(k=>[k,k]),()=>{input.value="";score()});
    if(shared.includes(target))type.value=target;
    const input=node(tools,"input","");input.type="number";input.step="any";input.min=0;
    input.setAttribute("aria-label","Zielwert");if(target===type.value)input.value=goal;
    const hint=node(tools,"span","");input.oninput=score;score();
  }
  async function run(){
    controller?.abort();controller=new AbortController();
    const round=++seq,cards=q(".fb-cards");
    cards.replaceChildren();q(".fb-detail").hidden=true;q(".fb-measures").replaceChildren();q(".fi-goal").replaceChildren();
    out.textContent="Fassaden werden auf demselben Tragwerk aufgemessen …";
    for(const [i,id] of order.entries()){
      const card=node(cards,"div","");
      card.style.setProperty("--fb-hue",hues[i]);
      node(card,"b",letter(i)+(i?" · Alternative":" · Aktueller Stand"));
      if(i){
        const pick=select(card,"System "+letter(i),ids.filter(k=>k!==active).map(k=>[k,title(k)]),key=>{
          const j=order.indexOf(key);if(j>=0)order[j]=id;order[i]=key;focus=i;run();
        });
        pick.value=id;
      }else node(card,"span",title(id));
    }
    try{
      const payload=await encode(state);
      for(const [i,id] of order.entries()){
        if(round!==seq||!dialog.open)return;
        if(!cache.has(id)){
          const runId="inventory-"+round+"-"+i;
          try{
            const v=await send({...payload,schema:"vp-facade/1",operation:"inventory",runId,variant:id},controller.signal);
            if(round!==seq||!dialog.open)return;
            if(!v?.ok||v.variant!==id||v.runId!==runId||v.operation!=="inventory"||
              !v.lines.every(l=>Number.isFinite(l.total)&&Math.abs(l.total-l.parts.reduce((sum,p)=>sum+p[2],0))<.00001))
              throw Error(v?.error?.message||v?.message||"Mengenstand ungültig.");
            cache.set(id,v);
          }catch(e){if(round!==seq||!dialog.open)return;cache.set(id,{error:e.message})}
        }
        const v=cache.get(id),card=cards.children[i];
        const sources=v.sources?.length;
        node(card,"small",v.error||n(v.lines.reduce((a,l)=>a+contributions(l.parts),0))+" Beiträge · "+
          (sources?n(sources)+(sources===1?" Quelle":" Quellen"):"ohne Produktquelle"));
        if(i&&!v.error){
          const button=node(card,"button",letter(i)+" auswählen");button.type="button";
          button.onclick=()=>{dialog.close();promote(id)};
        }
      }
      out.textContent="Ein Strich kennzeichnet fehlende Mengen."+
        (anchor.closest(".vp-facade-switch")?" Die Auswahl wechselt das System in der Hauptszene.":
          " Auswahl anschließend im Entwurf übernehmen.");
      totals();details();q(".fb-detail").hidden=false;
    }catch(error){if(round===seq)out.textContent=error.message}
  }
  dialog.showModal();run();return dialog;
}
function attach(apply,read,send,promote){
  const btn=document.createElement("button");btn.type="button";btn.dataset.inventory="";
  btn.textContent="Bilanz A · B · C";apply.before(btn);
  btn.onclick=()=>{if(!apply.disabled)open(btn,read(),send,promote)};
  const update=()=>{btn.disabled=apply.disabled};update();
  new MutationObserver(update).observe(apply,{attributes:true,attributeFilter:["disabled"]});
}
root.VPFacadeInventory={open,attach,choices,selected};
})(globalThis);
