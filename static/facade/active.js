// 05.12 · Derive both quantities and drawing from the confirmed A/B infills.
// Settings are design inputs. Manufacturer properties are fixed by the catalog version.
(function(root){
"use strict";
const media="https://www.gkd-group.com/wp-content/uploads/2025/07/GKD_Mediamesh_EN_25_view.pdf#page=6";
const catalog={
  off:{name:"Grundfassade",title:"Ohne Funktion",color:"#c4d2da"},
  solar:{name:"ertex solar",title:"PV integriert",code:"F10 · Z06",family:"pv",replace:true,color:"#174969",
    url:"https://www.ertex-solar.at/angebot/hinterlueftete-fassade/",
    glazing:"https://www.ertex-solar.at/angebot/isolierende-fassade/",
    note:"A ersetzt jeden belegten Zuschnitt durch PV-Glas. B erhält eine isolierende PV-Füllung je belegtem Feld. Profil, Modulformat und Isolierung prüfen.",
    supply:"DC-Leitung, Dose und Wechselrichter",swap:"PV-Glas einzeln lösen",depth:40},
  rail:{name:"K2 WallPV FacadeRail",title:"PV vorgelagert",code:"Z06",family:"pv",color:"#324782",
    url:"https://catalogue.k2-systems.com/de/montagesysteme/fassaden-systeme/k2-wallpv-facaderail/",
    note:"Konsolen und Schienen für Verankerung in Beton oder festem Mauerwerk. Untergrund separat prüfen. Das Modulformat ist eine freie Entwurfsannahme.",
    supply:"DC-Leitung, Dose und Wechselrichter",swap:"Modul aus der Schiene lösen",depth:45},
  trough:{name:"Optigrün",title:"Pflanztröge",code:"Z07",family:"green",color:"#52794a",
    url:"https://www.optigruen.de/systemloesungen/troggebundene-fassadenbegruenung",
    note:"Aluminium- oder Steinfasergefäße mit Wasseranstau. Ein Trog je Feld. Wuchsraum, Überlauf und nasse Masse einschließlich Pflanzen vorgeben.",
    supply:"Bewässerung und Überlauf",swap:"Trog entnehmen und Pflanzen pflegen",depth:420},
  living:{name:"Vertiko LivingWALL PLUS",title:"Vliesmodule",code:"Z07",family:"green",color:"#16765a",
    url:"https://vertiko.de/wp-content/uploads/2026/05/Vertiko-LivingWALL-PLUS_Techn.Datenblatt_Mai-2026.pdf#page=2",
    note:"1.600 × 535 mm, Breite in 200-mm-Schritten kürzbar. Nassgewicht unter 30 kg/m² laut Datenblatt. Mindestens zwei Pflegegänge jährlich plus Sichtkontrollen.",
    supply:"Tropfschlauch und Ablauf",swap:"Vliesmodul ersetzen und zurückschneiden",depth:180,
    width:1600,height:535,cut:200,wetLimit:30},
  v4:{name:"GKD MEDIAMESH",title:"LED · V4×H4,25",code:"Z08",family:"media",color:"#0c697e",url:media,
    note:"LED-Gewebe mit 42,5 × 40 mm Bildraster und 56 % freier Fläche. Befestigungsraster, Steuerung und Wärmeabfuhr prüfen.",
    supply:"Strom und Daten",swap:"LED-Profil und Gewebefeld erreichen",depth:50,dx:42.5,dy:40,free:.56,kg:9.66},
  v6:{name:"GKD MEDIAMESH",title:"LED · V6×H4,25",code:"Z08",family:"media",color:"#715d95",url:media,
    note:"LED-Gewebe mit 42,5 × 60 mm Bildraster und 59 % freier Fläche. Die LED-Reihen gehören zur Gewebebaugruppe.",
    supply:"Strom und Daten",swap:"LED-Profil und Gewebefeld erreichen",depth:50,dx:42.5,dy:60,free:.59,kg:8.64}
};
const ids=Object.keys(catalog),products=ids.slice(1);
const bands={sill:"Brüstungen",head:"Stürze",both:"Brüstung und Sturz",all:"Alle opaken Felder",manual:"Nur manuell"};
const access={open:"Zugang offen",lift:"Hubarbeitsbühne",walk:"Wartungssteg",rope:"Seilzugang"};
const labels={sill:"Brüstung",middle:"Mittelfeld",head:"Sturz",portal:"Eingang"};
const available=layers=>!layers||layers.mode==="office"&&root.VPFacadeShells.id(layers)==="base";
function create(){
  const initial=()=>({selected:"off",layouts:{},settings:{}});
  return {version:"active/1",A:initial(),B:initial()};
}
const layout=s=>s.layouts[s.selected]||{band:"sill",changes:{}};
const config=(s,id)=>s.settings[id]||{space:id==="solar"?80:180,access:"open",mass:null,power:null,
  width:1000,height:550,light:"on",material:"aluminium"};
function change(state,system,action){
  const next=structuredClone(state),s=next[system];
  if(action.id)s.selected=action.id;
  if(action.settings){
    const id=action.product||s.selected;
    s.settings[id]={...config(s,id),...action.settings};
  }
  if(action.band||action.key||action.reset){
    const l=layout(s);s.layouts[s.selected]=l;
    if(action.band)l.band=action.band;
    if(action.reset)l.changes={};
    if(action.key){
      if(action.value==="auto")delete l.changes[action.key];
      else l.changes[action.key]=action.value;
    }
  }
  return next;
}
function validate(state,check){
  const dict=x=>x&&typeof x==="object"&&!Array.isArray(x);
  const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const optional=(n,m)=>n===null||Number.isFinite(n)&&n>0&&n<=m;
  check(state?.version==="active/1");
  for(const s of [state.A,state.B]){
    check(ids.includes(s.selected)&&dict(s.layouts)&&dict(s.settings));
    for(const [id,l] of Object.entries(s.layouts)){
      check(products.includes(id)&&Object.hasOwn(bands,l.band)&&dict(l.changes));
      check(Object.entries(l.changes).every(([k,v])=>/^\d{1,4}\/(sill|head|middle)\/\d{1,10}\/\d{1,10}$/.test(k)&&ids.includes(v)));
    }
    for(const [id,c] of Object.entries(s.settings)){
      check(products.includes(id)&&int(c.space,20,1200)&&Object.hasOwn(access,c.access)&&optional(c.mass,5000)&&
        optional(c.power,500)&&int(c.width,400,3000)&&int(c.height,300,3000)&&["on","off"].includes(c.light)&&
        ["aluminium","stone"].includes(c.material));
    }
  }
}
const area=rects=>rects.reduce((sum,[,,w,h])=>sum+w*h/1e6,0);
function modules(id,settings,rect,base){
  if(id==="solar")return base;
  const [x,y,w,h]=rect,out=[],p=catalog[id];
  const W=w-40,H=h-40;
  if(W<200||H<160)return out;
  if(id==="rail"){
    const {width:a,height:b}=settings,n=Math.floor((W+20)/(a+20)),m=Math.floor((H+20)/(b+20));
    if(n*m>128)return [];
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)out.push([
      x+(w-n*a-(n-1)*20)/2+i*(a+20),y+(h-m*b-(m-1)*20)/2+j*(b+20),a,b]);
  }else if(id==="living"){
    const span=Math.floor(W/p.cut)*p.cut,m=Math.floor(H/p.height);
    if(Math.ceil(span/p.width)*m>128)return [];
    for(let j=0;j<m;j++)for(let i=0;i<span;i+=p.width)
      out.push([x+(w-span)/2+i,y+(h-m*p.height)/2+j*p.height,Math.min(p.width,span-i),p.height]);
  }else if(id!=="trough"||H>=400)out.push([x+20,y+20,W,H]);
  return out;
}
function stats(){
  return {base:0,baseM2:0,removed:0,removedM2:0,kept:0,keptM2:0,fields:0,count:0,area:0,skipped:0,
    pixels:0,free:0,service:0,depth:0,kg:0,unknown:0,wetLimit:0,watts:0,noPower:0,noAccess:0};
}
function fieldDemand(c,system,spec){
  const {id,settings:s,m2}=c,p=catalog[id],kg=p.kg??s.mass;
  const added=kg==null?null:kg*(id==="trough"?c.units.length:m2);
  const removed=!p.replace?0:system==="A"&&Number.isFinite(spec.product.kgM2)?m2*spec.product.kgM2:null;
  return {added,removed,delta:added==null||removed==null?null:added-removed,
    space:s.space,volume:m2*s.space/1000,depth:p.replace?0:s.space+p.depth};
}
function accumulate(t,c){
  const {id,settings:s,units,m2}=c,p=catalog[id];
  t.fields++;t.count+=units.length;t.area+=m2;
  t.service+=c.demand.volume;t.depth=Math.max(t.depth,c.demand.depth);
  if(s.access==="open")t.noAccess+=units.length;
  if(p.family==="pv"){
    if(s.power===null)t.noPower+=units.length;else t.watts+=m2*s.power;
  }
  if(p.family==="media"){
    t.free+=m2*p.free;
    for(const [,,w,h] of units)t.pixels+=Math.floor(w/p.dx)*Math.floor(h/p.dy);
  }
  if(id==="living")t.wetLimit+=p.wetLimit*m2;
  if(c.demand.added==null)t.unknown+=units.length;
  else t.kg+=c.demand.added;
}
function model(scene,state,system){
  const {plates,margins}=root.VPFacadeProject;
  const s=state[system],l=layout(s),m=stats(),byProduct={},manual=new Set(Object.keys(l.changes));
  const A=system==="A",spec=scene[system],enabled=s.selected!=="off";
  const faces=scene.faces.map((f,index)=>{
    const [width,height,sill,head]=f.size,bays=f[system],cells=[],lookup=new Map();
    function field(i,start,end,kind,band,low,high,k){
      if(high<=low)return;
      const rect=[start,low,end-start,high-low];
      const key=[index,band,Math.round(start*1000),Math.round(end*1000)].join("/");
      const cell={rect,key,band,kind:k,id:"off",base:[],units:[],index};
      cells.push(cell);
      if(k!==1)return;
      const [x,y,w,h]=rect,[a,b,c,d]=A?[0,0,0,0]:margins(f,spec.product.sightMm,start,end,low,high,kind);
      if(w<=a+b||h<=c+d)return;
      const clear=[x+a,y+c,w-a-b,h-c-d];
      const base=cell.base=A?plates(rect,spec):[clear];
      m.base+=base.length;m.baseM2+=area(base);
      if(!kind||!base.length)return; // keep the entire entrance bay clear
      cell.editable=true;
      if(!enabled)return;
      manual.delete(key);
      const auto=l.band==="all"||l.band===band||l.band==="both"&&band!=="middle";
      const id=l.changes[key]??(auto?s.selected:"off");
      cell.assignment=l.changes[key]??"auto";
      if(id==="off")return;
      cell.settings=config(s,id);
      const units=modules(id,cell.settings,clear,base);
      if(!units.length){cell.missing=id;m.skipped++;return}
      cell.units=units;cell.id=id;cell.m2=area(units);
      cell.demand=fieldDemand(cell,system,spec);
      if(catalog[id].replace){m.removed+=base.length;m.removedM2+=cell.m2}
      accumulate(m,cell);
      accumulate(byProduct[id]??=stats(),cell);
      lookup.set(i+"/"+low,cell);
    }
    for(let i=0;i<bays.length;i+=2){
      const start=i?bays[i-2]:0,end=bays[i],kind=bays[i+1];
      if(!kind){
        field(i,start,end,kind,"portal",0,f.door[3],0);
        field(i,start,end,kind,"head",f.door[3],height,1);
      }else{
        field(i,start,end,kind,"sill",0,sill,1);
        field(i,start,end,kind,"middle",sill,head,kind);
        field(i,start,end,kind,"head",head,height,1);
      }
    }
    return {f,index,width,height,cells,lookup};
  });
  m.kept=m.base-m.removed;m.keptM2=m.baseM2-m.removedM2;
  m.dormant=manual.size;
  m.removedKg=!m.removed?0:A&&Number.isFinite(spec.product.kgM2)?m.removedM2*spec.product.kgM2:null;
  m.deltaKg=m.unknown||m.removedKg===null?null:m.kg-m.removedKg;
  return {faces,m,byProduct,system,s,l};
}
root.VPFacadeActive={catalog,products,ids,bands,labels,access,available,create,config,layout,change,validate,
  model};
})(globalThis);
