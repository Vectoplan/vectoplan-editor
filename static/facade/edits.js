// Only confirmed choices travel with the site study. Never store meshes, quantities or trials.
(function(root){
"use strict";
const schema="vp-facade-edit/1";
const names={F01:"Geschlossen",F02:"Festverglasung",F04:"Öffnungsflügel",F08:"Freifeld"};
function key(proposal,building){
  return JSON.stringify([proposal.query.kind,proposal.recipe?.pattern??proposal.homePattern,proposal.variant.label,building]);
}
function book(){
  let records=new Map(),drafts=new Map(),saved,invalid;
  function reset(raw){
    saved=raw;invalid=false;drafts.clear();records.clear();
    if(raw==null)return;
    try{
      const data=JSON.parse(raw);
      if(data.schema!==schema||!Array.isArray(data.records))throw Error();
      records=new Map(data.records);
      if(records.size!==data.records.length)throw Error();
    }catch{invalid=true}
  }
  function open(proposal,building,commit){
    if(invalid)throw Error("Fassadenstand ist nicht lesbar. Die gespeicherten Angaben bleiben erhalten.");
    const id=key(proposal,building);
    return {
      initial:structuredClone(drafts.get(id)||records.get(id)),
      cache(value){drafts.set(id,value)},
      async apply(value){
        const next=new Map(records);
        next.set(id,value);
        const raw=JSON.stringify({schema,records:[...next]});
        if(new TextEncoder().encode(raw).length>256*1024)throw Error("Zu viele Fassadenvorgaben im Quartier.");
        const result=await commit(raw,proposal,building);
        // The project host adds the confirmed binding. Retain it when the
        // next building is edited in the same comparison session.
        saved=result?.confirmed??raw;
        records=saved===raw?next:new Map(JSON.parse(saved).records);
        return result?.message??result;
      }
    };
  }
  function forBuilding(proposal,building){
    return records.get(key(proposal,building))?.scene;
  }
  return {open,reset,forBuilding,confirmed:()=>saved};
}

function record(state,result){
  const {panel,profile,glass,pitch,pitchB,pins,edits,active,focus}=state;
  const entry=result.entry&&{faceId:result.entry.faceId,xMm:result.entry.rectMm[0]};
  const ids=new Set([...pins,...edits.A,...edits.B,entry].filter(Boolean).map(e=>e.faceId));
  const refs=result.faces.filter(f=>ids.has(f.id)).map(f=>({
    id:f.id,start:f.outerMm[3],normal:f.normal,level:f.levelId,parts:f.partIds
  }));
  return {basis:result.designBasis,origin:result.frame.originXZMm,refs,entry,panel,profile,glass,pitch,pitchB,
    pins,edits,active:(state.display||active)==="B"?"B":"A",focus};
}

// A moved end can change the face ID and the local origin. Require one unambiguous,
// collinear face of the same storey and owner before proposing a transfer.
function rebind(raw,result){
  const saved=structuredClone(raw);
  if(!Object.hasOwn(result.products.panel,saved.panel)||!Object.hasOwn(result.products.profile,saved.profile)||
     !["A","B"].includes(saved.active)||![saved.pitch,saved.pitchB].every(p=>["1200","1500","1800"].includes(p))||
     !["32","48","64","70"].includes(saved.glass)||!Array.isArray(saved.pins)||
     !Array.isArray(saved.edits?.A)||!Array.isArray(saved.edits?.B))throw Error("Ungültige Fassadeneinstellungen.");
  if(saved.basis===result.designBasis)return saved;
  const [ox,oz]=saved.origin,[tx,tz]=result.frame.originXZMm;
  for(const item of [...saved.pins,...saved.edits.A,...saved.edits.B,saved.entry].filter(Boolean)){
    const ref=saved.refs.find(r=>r.id===item.faceId);
    if(!ref)throw Error("Bezug des bearbeiteten Felds fehlt.");
    const [nx,,nz]=ref.normal;
    const [x,,w]=item.rectMm||[item.xMm,0,3400];
    const matches=[];
    for(const f of result.faces){
      const [a,y,b]=f.outerMm[3];
      if(f.levelId!==ref.level||y!==ref.start[1]||JSON.stringify(f.partIds)!==JSON.stringify(ref.parts)||
         Math.abs(f.normal[0]-nx)+Math.abs(f.normal[2]-nz)>1e-7)continue;
      const dx=ref.start[0]+ox-a-tx,dz=ref.start[2]+oz-b-tz;
      const local=Math.round((x+dx*nz-dz*nx)*1e6)/1e6;
      if(Math.abs(dx*nx+dz*nz)<.01&&local>=0&&local+w<=f.lengthM*1000+.000001)matches.push([f.id,local]);
    }
    if(matches.length!==1)throw Error("Bearbeitetes Feld oder Eingang lässt sich der neuen Form nicht eindeutig zuordnen.");
    const [id,local]=matches[0];
    if(item.rectMm)item.rectMm[0]=local;
    else if(Math.abs(Math.round(local)-local)<.01)item.xMm=Math.round(local);
    else throw Error("Eingang liegt außerhalb des Millimeterrasters.");
    if(saved.focus===item.faceId)saved.focus=id;
    item.faceId=id;
  }
  return saved;
}

function editor(host,zone,variant,edits,change,selectField,positions){
  const fields=zone.fields.filter(f=>f.rectMm[1]===zone.bandsMm[0]&&f.rectMm[2]>=500&&zone.heightMm>=1800);
  host.hidden=!fields.length;
  if(!fields.length)return;
  const select=host.querySelector("select"),buttons=host.querySelectorAll("button");
  const key=variant.id+"/"+zone.faceId;
  const old=positions.get(key)??fields.find(f=>f.manual)?.rectMm[0];
  select.replaceChildren();
  const number=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
  for(const f of fields){
    const [x,,w]=f.rectMm;
    select.add(new Option((f.locked?"A+B · ":f.manual?"Manuell · ":"")+names[f.kind]+" · "+
      number.format(x/1000)+"–"+number.format((x+w)/1000)+" m",String(x)));
  }
  if(fields.some(f=>f.rectMm[0]===old))select.value=String(old);
  function refresh(){
    const f=fields[select.selectedIndex];
    positions.set(key,f.rectMm[0]);
    for(const button of buttons){
      const k=button.dataset.kind;
      button.disabled=k==="auto"?!f.manual:f.locked||f.manual&&k===f.kind;
      button.setAttribute("aria-pressed",k===f.kind);
      button.onclick=()=>{
        const next=edits.filter(e=>e.faceId!==zone.faceId||e.rectMm[0]!==f.rectMm[0]);
        if(k!=="auto")next.push({faceId:zone.faceId,rectMm:f.rectMm.slice(),kind:k});
        change(next);
      };
    }
    const note=f.locked?"Für A und B fixiert":f.manual?"Manuell festgelegt":"Automatisch";
    host.querySelector("b").textContent=variant.id+" · Feld bearbeiten";
    host.querySelector("small").textContent=note+" · "+variant.amounts.manualFields+" manuell im Gebäude";
    selectField(f);
  }
  select.onchange=refresh;
  refresh();
  return x=>{
    const f=fields.find(f=>f.rectMm[0]===x);
    if(f){select.value=String(x);refresh()}
  };
}
root.VPFacadeEdits={book,record,rebind,editor};
})(globalThis);
