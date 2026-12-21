import * as T from "three";
import {sharedRoof} from "../scene/cad_profiles";

const roofNames:Record<string,string>={flat:"Flachdach",gable:"Satteldach",hipped:"Walmdach",half_hipped:"Krüppelwalm",pent:"Pultdach",
  mansard:"Mansarddach",trapezoid:"Trapezdach",butterfly:"Schmetterling",pyramid:"Zeltdach",barrel:"Tonnendach",sawtooth:"Sheddach"};
import type {SceneRuntimeHandle} from "../scene/scene_runtime";

type Save = (command:Record<string, unknown>)=>Promise<void>;

export function cadWorldEdit(root:HTMLElement, runtime:SceneRuntimeHandle, scene:T.Scene,
    group:()=>T.Group|null, save:Save, signal:AbortSignal){
  const button=document.createElement("button"), dialog=document.createElement("dialog");
  button.type="button";
  button.title="CAD-Körper bearbeiten · Umschalt+C";
  button.style.cssText="position:absolute;left:16px;top:62px;z-index:25;border:1px solid #c9dbee;border-radius:8px;padding:8px 12px;color:#164875;background:white;box-shadow:0 3px 12px #16396022;cursor:pointer;font:600 12px system-ui;pointer-events:auto";
  dialog.style.cssText="position:absolute;inset:0 16px 0 auto;margin:auto 0;width:min(450px,80vw);max-height:calc(100% - 50px);overflow:auto;border:1px solid #c9dbee;border-radius:12px;padding:16px;background:white;color:#16385a;font:14px system-ui;box-shadow:0 8px 36px #16396033;pointer-events:auto";
  for(const el of [button,dialog])el.dataset.editorUiInteractive="true";
  root.append(button,dialog);
  const input=runtime.getInputController();
  const canvas=runtime.getRenderer().domElement;
  let armed=false, busy=false;
  function arm(next:boolean){
    armed=next;
    button.textContent=armed?"Körper anklicken · Esc":"WorldEdit · CAD";
    button.setAttribute("aria-pressed",String(next));
    button.style.background=next?"#dceeff":"white";
  }
  arm(false);
  function open(ray:T.Raycaster,ref?:string){
    const active=group();
    if(!active||busy||dialog.open)return false;
    const hit=ref?{object:active.children.find(v=>v.userData.cadReference===ref),face:null,faceIndex:0}:
      ray.intersectObjects(active.children,false).find(h=>h.object.userData.cadReference);
    if(!hit?.object)return false;
    arm(false);
    const {cadReference:id, label, params:m}=hit.object.userData;
    let revision=active.userData.revision;
    const cfg=m.config;
    const editableRoof=cfg&&cfg.type!=="fitted"&&!cfg.grade;
    const fixed=m.linked;
    const floor=m.storeys;
    const support=active.children.find(v=>v.userData.cadReference===m.support);
    const roofs=active.children.filter(v=>v.userData.params?.supports?.includes(id));
    const top=roofs[0]?.userData.params;
    const straight=m.path?.length===2&&m.ring?.length===4&&floor&&!m.mesh&&
      !m.transform.rotation&&!m.transform.skewX&&(m.transform.scaleX??1)===1&&(m.transform.scaleY??1)===1&&
      (!top||roofs.length===1&&top.support===id&&top.config&&!top.config.grade&&top.config.type!=="fitted");
    const dimensions=straight?(globalThis as any).VPDraft.measure(m):null;
    const resize=!fixed&&!m.roof&&m.height>0;
    dialog.innerHTML=`
      <small style="color:#1973ca">WORLDEDIT · CAD</small>
      <h3 style="margin:5px 0 14px;overflow-wrap:anywhere"></h3>
      <form style="display:grid;gap:10px">
      ${fixed?"<span>Position über die verknüpfte Auflage ändern.</span>":
      '<span>Verschieben in Metern</span><div style="display:flex;gap:6px">'+["X","Y","Z"].map(axis=>
        '<label>'+axis+(axis==="Y"?" ↑":"")+'<input style="width:100%;box-sizing:border-box" type="number" step=".001" min="-1000" max="1000" required value="0" name="d'+axis.toLowerCase()+'"></label>').join("")+'</div>'}
      ${resize?'<label>'+(floor?'Geschosse <input name="count" type="number" min="1" max="120" step="1" required>':
        'Höhe (m) <input name="height" type="number" min=".1" max="'+(m.mesh?120:20)+'" step=".001" required>')+'</label>':""}
      ${editableRoof?'<label>Dachform <select name="roofType">'+Object.entries(roofNames).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join("")+'</select></label><label>Neigung <input type="number" min="0" max="80" step="any" name="pitch" required> °</label>':""}
      ${cfg?'<label>Photovoltaik <input type="checkbox" name="pv"></label>':""}
      <label>Oberfläche <input type="color" name="color"></label>
      <output style="color:#984017"></output>
      <div style="display:flex;gap:8px"><button type="submit" style="flex:1;background:#1268d2;color:white">Fertig</button></div></form>`;
    dialog.querySelector("h3").textContent=label||"CAD-Körper";
    const form=dialog.querySelector("form");
    const field=(name:string)=>form.elements.namedItem(name) as HTMLInputElement;
    field("color").value=m.color;
    if(support?.userData.params?.path){
      const edit=document.createElement("button");
      edit.type="button";edit.textContent="Gebäudelinie bearbeiten";
      edit.onclick=()=>{if(!busy){dialog.close();open(ray,support.userData.cadReference)}};
      form.prepend(edit);
    }
    if(dimensions){
      const line=document.createElement("div");
      line.innerHTML='<strong>Gebäudelinie</strong><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px">'+
        [["lengthM","Länge · m","1","100"],["widthM","Breite · m","1","80"],["angle","Winkel · °","-360","360"]].map(([key,title,min,max])=>
        '<label>'+title+'<input style="box-sizing:border-box;width:100%" type="number" step="any" min="'+min+'" max="'+max+'" required name="'+key+'"></label>').join("")+'</div>';
      form.prepend(line);
      for(const key of Object.keys(dimensions))field(key).value=String(dimensions[key]);
    }
    const contour=()=>{
      if(!dimensions||Object.keys(dimensions).every(k=>field(k).valueAsNumber===dimensions[k]))
        return {ring:m.ring,path:m.path,depth:m.depth||0};
      return (globalThis as any).VPDraft.resize(m,field("lengthM").valueAsNumber,field("widthM").valueAsNumber,field("angle").valueAsNumber);
    };
    const position=[(m.transform.translateX||0)/m.scale[0],(m.transform.translateY||0)/m.scale[1]];
    let roofBase=top?.base;
    let knownShape=JSON.stringify(contour());
    if(resize){
      if(floor)field("count").max=String(Math.min(120,Math.floor(120000/(floor.rise+(m.automatic?.options?.slab??0)))));
      field(floor?"count":"height").value=String(floor?floor.count:Math.round(m.height)/1000);
    }
    for(const node of dialog.querySelectorAll<HTMLElement>("input,button")){
      node.style.cssText+=";padding:6px;border:1px solid #cbdced;border-radius:6px;font:inherit;max-width:100%;";
    }
    if(window.parent!==window){
      const locate=document.createElement("button");
      locate.type="button";locate.textContent="Im LV anzeigen";
      locate.onclick=()=>{
        const index=hit.face?.a??(hit.faceIndex??0)*3;
        const ranges=(hit.object as T.Mesh).geometry?.userData.ranges??[];
        for(const range of ranges){
          const part=range.parts.find((p:{start:number;end:number})=>p.start<=index&&index<p.end);
          if(part){
            window.parent.postMessage({type:"vectoplan:locate",mode:"lv",refs:[{sourceId:id,local:part.key,floor:range.storey}]},"*");
            dialog.close();return;
          }
        }
        window.parent.postMessage({type:"vectoplan:locate",mode:"lv",refs:[{sourceId:id}]},"*");
        dialog.close();
      };
      form.append(locate);
    }
    const warning=form.querySelector("output");
    let planPanel:any,nextPlan:unknown;
    const roofType=field("roofType"),pitch=field("pitch"),pv=field("pv");
    if(roofType){
      roofType.value=cfg.type;
      pitch.value=String(cfg.pitch||30);pitch.disabled=cfg.type==="flat";
      roofType.onchange=()=>{pitch.disabled=roofType.value==="flat"};
    }
    if(pv)pv.checked=m.pv;
    let currentRoof=cfg,currentPV=!!m.pv;
    async function roofUpdate(){
      if(!cfg)return;
      const type=roofType?.value??cfg.type;
      const angle=type==="flat"?0:pitch?.valueAsNumber??cfg.pitch;
      const changed=type!==currentRoof.type||angle!==currentRoof.pitch;
      const patch:{pv:boolean;geometry?:unknown;label?:string}={pv:pv.checked};
      if(changed){
        const req={contract_version:"cad-roof-calculation-request/0.1",roof_type:type,footprint:{outer_ring_mm:cfg.ring},
          parameters:{pitch_deg:angle,eaves_height_mm:m.base+cfg.bearing_mm,ridge_direction:cfg.axis,
          roof_skin_thickness_mm:cfg.depth,overhang_mm:{default_mm:cfg.overhang}}};
        const response=await fetch("/editor/api/cad/automation/roof/calculate",{method:"POST",signal,
          headers:{"Content-Type":"application/json"},body:JSON.stringify(req)});
        const result=await response.json();
        if(!result.ok)throw Error(result.message||"Dachform und Neigung prüfen.");
        patch.geometry=sharedRoof(result,req,cfg.close);
        patch.label=roofNames[type];
      }
      return changed||patch.pv!==currentPV?patch:undefined;
    }
    let timer:ReturnType<typeof setTimeout>,again=false,finish=false;
    const schedule=(delay:number)=>{
      clearTimeout(timer);
      timer=setTimeout(()=>void apply(),delay);
    };
    async function apply(){
      if(busy){again=true;return}
      if(!dialog.open||!form.checkValidity())return;
      busy=true;warning.textContent="";
      const changes:Record<string,unknown>={id,revision};
      const sent=new Map<HTMLInputElement,string>();
      for(const name of ["color","dx","dy","dz","height","count"]){
        const el=field(name);
        if(!el||el.value===el.defaultValue)continue;
        sent.set(el,el.value);
        changes[name]=name==="color"?el.value:Math.round((el.valueAsNumber-(name.startsWith("d")?Number(el.defaultValue):0))*(name==="count"?1:1000));
      }
      try{
        const roof=await roofUpdate();
        if(roof)changes.roofUpdate=roof;
        const shape=contour(),signature=JSON.stringify(shape);
        const resized=!!dimensions&&signature!==knownShape;
        const change:any={...shape};
        if(resized&&top){
          const c=top.config;
          const ring=shape.ring.map((p:number[])=>p.map((x,k)=>x+position[k]));
          const req={contract_version:"cad-roof-calculation-request/0.1",roof_type:c.type,footprint:{outer_ring_mm:ring},
            parameters:{pitch_deg:c.pitch,eaves_height_mm:roofBase+c.bearing_mm,ridge_direction:c.axis,
            roof_skin_thickness_mm:c.depth,overhang_mm:{default_mm:c.overhang}}};
          const res=await fetch("/editor/api/cad/automation/roof/calculate",{method:"POST",signal,
            headers:{"Content-Type":"application/json"},body:JSON.stringify(req)});
          const result=await res.json();
          if(!result.ok)throw Error(result.message||"Dachauflage prüfen.");
          change.roof=sharedRoof(result,req,c.close);
        }
        if(resized)changes.reshape=change;
        if(planPanel?.enabled()&&(planPanel.modified()||resized||changes.count&&m.automatic)){
          if(!await planPanel.commit(()=>dialog.open&&!signal.aborted)){finish=false;return}
          changes.automatic=nextPlan;
        }else if(planPanel&&!planPanel.enabled()&&m.automatic&&planPanel.modified())changes.removePlan=true;
        if(resized&&signature!==JSON.stringify(contour())){again=true;return}
        if(Object.keys(changes).length>2){
          await save(changes);
          revision++;
          for(const [el,value] of sent)el.defaultValue=value;
          if(roof){
            currentPV=roof.pv;
            if(roof.geometry)currentRoof=(roof.geometry as any).roof_config;
          }
          if(resized){knownShape=signature;if(change.roof)roofBase=change.roof.preview_base_mm}
          position[0]+=Number(changes.dx||0);position[1]+=Number(changes.dz||0);
          if(top){
            const after=changes.automatic as any;
            const prev=floor.count*(floor.rise+(m.automatic?.options?.slab??0));
            const total=Number(changes.count||floor.count)*(floor.rise+(after?.options?.slab??m.automatic?.options?.slab??0));
            roofBase+=Number(changes.dy||0)+total-prev;
          }
          if(changes.count&&floor)floor.count=Number(changes.count);
          if(changes.automatic||changes.removePlan){m.automatic=changes.automatic;planPanel.saved()}
        }
        if(finish&&!again)dialog.close();
      }catch(error){finish=false;warning.textContent=String(error.message)}
      finally{
        busy=false;
        if(again){again=false;schedule(0)}
      }
    }
    form.onchange=e=>{if(!(e.target as Element).closest(".ap"))schedule(0)};
    form.onsubmit=e=>{e.preventDefault();finish=true;schedule(0)};
    for(const el of form.querySelectorAll("input"))el.defaultValue=el.value;
    input?.clear("cad-settings");
    input?.disable("cad-settings");
    if(document.pointerLockElement)void input?.exitPointerLock("cad-settings");
    const planner=(globalThis as any).VPPlan;
    if(m.role==="wall"&&planner?.hatchControl){
      planner.hatchControl(form,m.wallHatch,async (wallHatch:string)=>{
        if(busy)throw Error("Änderung läuft.");
        busy=true;
        try{await save({id,revision,wallHatch});revision++;m.wallHatch=wallHatch}
        finally{busy=false}
      });
    }
    if(planner&&m.ring&&floor&&!m.mesh){
      planPanel=planner.mount(form,{url:"/editor/api/cad/automation/plan/variants",scope:location.pathname,
        initial:m.automatic,shell:!m.automatic,source:()=>({...contour(),rise:floor.rise,count:field("count")?.valueAsNumber||floor.count}),
        accept:(automatic:unknown)=>{nextPlan=automatic}});
      form.insertBefore(planPanel.panel,warning);
      for(const name of ["count","lengthM","widthM","angle"])field(name)?.addEventListener("input",()=>planPanel.invalidate());
      const align=()=>{
        if(!dimensions||!planPanel.enabled())return;
        const cfg=planPanel.settings();
        for(const name of ["lengthM","widthM"]){
          const el=field(name);
          if(el.checkValidity())el.value=String(planner.gridSize(el.valueAsNumber*1000,cfg)/1000);
        }
        planPanel.invalidate();
      };
      if(dimensions)for(const name of ["lengthM","widthM"])field(name).addEventListener("change",align);
      planPanel.panel.addEventListener("change",(event:Event)=>{
        if(["construction","wall"].includes((event.target as HTMLInputElement).name))align();
      });
      planPanel.panel.addEventListener("vp-plan-edit",()=>schedule(320));
      if(top?.config){
        const roofButton=document.createElement("button");roofButton.type="button";roofButton.textContent="Dach bearbeiten";
        roofButton.onclick=()=>{if(!busy){dialog.close();open(ray,roofs[0].userData.cadReference)}};
        form.insertBefore(roofButton,planPanel.panel);
      }
    }
    if(floor&&!m.roof){
      const remove=document.createElement("button");
      remove.type="button";remove.textContent="Gebäude mit Dach löschen";remove.style.color="#aa3030";
      remove.onclick=async()=>{
        if(busy||!confirm("Gebäude und zugehöriges Dach löschen?"))return;
        clearTimeout(timer);busy=true;
        try{await save({id,revision,deleteBuilding:true});dialog.close()}
        catch(error){warning.textContent=String(error.message)}
        finally{busy=false}
      };
      form.append(remove);
      if(m.automatic&&planner?.openings){
        const index=hit.face?.a??(hit.faceIndex??0)*3;
        const ranges=(hit.object as T.Mesh).geometry?.userData.ranges??[];
        const range=ranges.find((r:{start:number;end:number})=>r.start<=index&&r.end>index);
        const focus=range?.parts.find((v:{start:number;end:number})=>v.start<=index&&v.end>index);
        planner.openings(form,m.automatic,floor,async (next:unknown)=>{
          if(busy)throw Error("Änderung läuft.");
          busy=true;
          try{await save({id,revision,automatic:next});revision++;m.automatic=next}
          finally{busy=false}
        },range?.level||0,focus?.key,{...m.planGeometry,name:label,base:m.base,
          roofs:()=>roofs.flatMap(r=>{
            const params=r.userData.params,mesh=params.roofGeometry;
            if(!mesh)return [];
            return [{detail:params.roofDetails,base:params.base-m.base,faces:mesh.faces,vertices:mesh.vertices.map(([x,y,z]:number[])=>[x,y+params.base-m.base,z])}];
          })
        });
      }
    }
    dialog.showModal();planPanel?.invalidate();
    return true;
  }
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>{if(!dialog.open&&!signal.aborted)input?.enable("cad-settings-close")};
  function aim(ndc:T.Vector2){
    const ray=new T.Raycaster();
    ray.setFromCamera(ndc,runtime.getCamera());
    return open(ray);
  }
  button.onclick=()=>arm(!armed);
  window.addEventListener("keydown",event=>{
    if(dialog.open)return;
    if(button.hidden)return;
    if(event.code==="Escape"&&armed){arm(false);event.stopImmediatePropagation();return}
    if(event.code!=="KeyC"||!event.shiftKey||event.repeat||
       (event.target as Element)?.closest?.("input,textarea,[contenteditable=true]"))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(runtime.getWorkspaceMode()==="planning"||!aim(new T.Vector2()))arm(!armed);
  },{capture:true,signal});
  const pointer=(event:MouseEvent)=>{
    if(!armed||event.target!==canvas||event.button!==0)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(event.type==="mousedown")return;
    const r=canvas.getBoundingClientRect();
    aim(document.pointerLockElement?new T.Vector2():new T.Vector2(
      2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height));
  };
  window.addEventListener("pointerdown",pointer,{capture:true,signal});
  window.addEventListener("mousedown",pointer,{capture:true,signal});
  scene.userData.editCadBody=open;
  signal.addEventListener("abort",()=>{
    delete scene.userData.editCadBody;
    button.remove();dialog.remove();
  },{once:true});
  return (visible:boolean)=>{
    button.hidden=!visible;
    if(!visible){arm(false);if(dialog.open&&!busy)dialog.close()}
  };
}
