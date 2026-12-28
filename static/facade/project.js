// 05.4 · Both project viewers read the very same confirmed bay edges, in model mm.
// No service calls, regenerated choices or renderer resources in the saved model.
(function(root){
"use strict";
const systems=["A","B"],limit=256*1024;
function check(ok){
  if(!ok)throw Error("Fassadenstand prüfen und beide Systeme erneut übernehmen.");
}
function footprint(r){
  return [r.kind,r.pattern,r.path.map(p=>p.map(Math.round)),Math.round(r.depth),
    r.count,r.rise,r.partyEdges||[]];
}
function matches(scene,recipe){
  if(scene?.type==="special")return root.VPFacadeSpecial.matches(scene,recipe);
  if(scene?.type==="curves")return root.VPFacadeCurves.matches(scene,recipe);
  if(scene?.type==="stadium")return root.VPFacadeShells.matches(scene,recipe);
  if(scene?.type==="tower")return root.VPFacadeTower.matches(scene,recipe);
  if(scene?.type==="hall")return root.VPFacadeHall.matches(scene,recipe);
  return !!scene&&!!recipe&&!recipe.volumes&&Array.isArray(recipe.path)&&recipe.path.length===2&&
    recipe.path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))&&
    JSON.stringify(scene.form)===JSON.stringify(footprint(recipe));
}
// Shared with the main scene. Returns the clear infill inside the actual profiles.
function margins(f,sight,start,end,low,high,kind){
  const [width,height]=f.size,door=f.door;
  const l=kind?sight*(start===0||door&&Math.abs(start-door[0]-door[2])<.001?1:.5):0;
  const r=kind?sight*(end===width||end===door?.[0]?1:.5):0;
  return [l,r,low===0||!kind?sight:sight/2,high===height?sight:sight/2];
}
// Match layout.py: round the span before subdivision, then the cut positions.
// toFixed avoids the second binary rounding introduced by scaling by 1e6.
const round=x=>Number(x.toFixed(6));
function plates(rect,spec){
  const [x,y,width,height]=rect,{product:p,joint:g}=spec,out=[];
  const w=round(width),h=round(height);
  const cols=Math.ceil(w/p.widthMm),rows=Math.ceil(h/Math.max(...p.heightsMm));
  const split=(a,b,i,n)=>round(a+i*b/n);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=split(x,w,i,cols),b=split(y,h,j,rows);
    const W=round(split(x,w,i+1,cols)-a-g),H=round(split(y,h,j+1,rows)-b-g);
    if(W>0&&H>0)out.push([a+g/2,b+g/2,W,H]);
  }
  return out;
}
function compact(zone,door){
  const kinds=new Map(zone.fields.filter(f=>f.rectMm[1]===zone.bandsMm[0])
    .map(f=>[f.rectMm[0],Number(f.kind.slice(1))]));
  // The door has a lintel but no ordinary middle band. Reserve it explicitly.
  return zone.axesMm.slice(1).flatMap((end,i)=>{
    const x=zone.axesMm[i],k=x===door?.[0]?0:kinds.get(x);
    check(k!=null);
    return [end,k];
  });
}
function snapshot(result,recipe){
  const [a,b]=result.variants;
  const scene={version:1,form:footprint(recipe),basis:result.designBasis,
    A:{product:a.product,reference:a.reference,window:a.window,wall:result.wall,joint:result.jointMm},
    B:{product:b.product,reference:b.reference,window:b.window,glass:b.fixedGlassMm??32},
    faces:result.faces.map((f,i)=>{
      const za=a.zones[i],zb=b.zones[i];
      const door=f.id===result.entry?.faceId?result.entry.rectMm:null;
      const [x,y,z]=f.outerMm[3],[nx,,nz]=f.normal;
      return {id:f.id,levelId:f.levelId,partIds:f.partIds,
        base:[x,y,z,nx,nz],size:[za.widthMm,za.heightMm,...za.bandsMm],door,
        A:compact(za,door),B:compact(zb,door)};
    })};
  validate(scene);
  return structuredClone(scene);
}
function validate(scene){
  check(scene?.version===1&&Array.isArray(scene.faces)&&scene.faces.length&&scene.faces.length<=2301);
  const a=scene.A.product,b=scene.B.product;
  const range=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
  check([a,b].every(p=>typeof p?.name==="string"&&p.name.length<=160)&&
    /^#[a-f0-9]{6}$/i.test(a.swatch)&&range(a.thicknessMm,1,100)&&range(a.widthMm,500,5000)&&
    Array.isArray(a.heightsMm)&&a.heightsMm.length>0&&a.heightsMm.length<=20&&
    a.heightsMm.every(h=>range(h,500,10000))&&range(b.sightMm,10,250)&&range(scene.A.joint,0,50)&&
    range(scene.B.glass,1,200));
  let count=0,panels=0;
  for(const f of scene.faces){
    const [x,y,z,nx,nz]=f.base,[w,h,s,t]=f.size;
    check([x,y,z].every(v=>range(v,-1e9,1e9))&&[nx,nz].every(Number.isFinite)&&
      Math.abs(Math.hypot(nx,nz)-1)<.00001&&range(w,.001,1e6)&&range(h,1,120000)&&
      range(s,0,h)&&range(t,s,h)&&Math.abs(t+s-h)<.001);
    if(f.door)check(range(f.door[0],0,w)&&f.door[1]===0&&range(f.door[2],1,w+.001)&&range(f.door[3],1,h));
    for(const id of systems){
      const bays=f[id];
      check(Array.isArray(bays)&&bays.length>0&&bays.length%2===0);
      let x=0,doors=0;
      for(let j=0;j<bays.length;j+=2){
        const end=bays[j],kind=bays[j+1];
        check(end>x&&range(end,0,w+.001)&&[0,1,2,4,8].includes(kind)&&++count<=10000);
        if(!kind){
          check(f.door&&x===f.door[0]&&Math.abs(end-x-f.door[2])<.001);
          doors++;
        }
        if(id==="A")panels+=Math.ceil((end-x)/a.widthMm)*Math.ceil(h/Math.max(...a.heightsMm));
        x=end;
      }
      check(Math.abs(w-x)<.001&&doors===(f.door?1:0)&&panels<=50000);
    }
  }
}

// Old 05.3 records stay editable. Never invent a face for a missing or ambiguous site.
function entries(rows){
  const result=[];
  let number=0;
  for(const row of rows){
    const r=row.study?.rules,raw=r?.facadeDesign;
    if(!raw)continue;
    number++;
    try{
      check(typeof raw==="string"&&raw.length<=limit);
      const data=JSON.parse(raw),stamp=root.VPDraft.siteToken(row);
      check(stamp&&data.schema==="vp-facade-edit/1"&&Array.isArray(data.records));
      const seen=new Set(),list=[];
      for(const [key,value] of data.records){
        const [kind,pattern,label,building]=JSON.parse(key);
        if(kind!==r.kind||pattern!==r.pattern||label!==r.label)continue;
        const native=!!r.floorCategory;
        const home=native||["house","complex"].includes(kind),hall=!home&&kind==="hall",tower=!home&&kind==="tower";
        const arena=!home&&kind==="stadium";
        const curves=!home&&(kind==="university"||kind==="culture");
        const special=!home&&kind==="conservatory";
        const type=home?"residential":hall?"hall":tower?"tower":arena?"stadium":curves?"curves":special?"special":null;
        check((type||["office","school"].includes(kind))&&/^B[1-9]\d{0,2}$/.test(building)&&
          !seen.has(building)&&(type?value.scene?.type===type:systems.includes(value.active)));
        seen.add(building);
        const scene=value.scene;
        if(scene){
          check(scene.basis===value.basis&&Array.isArray(value.origin)&&value.origin.length===2&&
            value.origin.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e9));
          if(home)root.VPFacadeHousing.validate(value,check);
          else if(hall)root.VPFacadeHall.validate(value,check);
          else if(tower)root.VPFacadeTower.validate(value,check);
          else if(arena)check(value.active==="ring"&&scene.layers);
          else if(special)root.VPFacadeSpecial.validate(value,check);
          else if(curves){
            check(scene.kind===kind);
            root.VPFacadeCurves.validate(value,check);
          }
          else validate(scene);
          if(scene.functions!=null){
            check(kind==="office"||kind==="school");
            root.VPFacadeActive.validate(scene.functions,check);
          }
          if(scene.layers){
            check(arena||kind==="office");
            root.VPFacadeShells.validate(scene,check);
            root.VPFacadeShells.model(scene,scene.layers,value.active);
          }
        }
        list.push({key,row,raw,value,building,scope:"site_"+stamp+"_"+(Number(building.slice(1))-1),
          hostId:home?"design_"+stamp+"_"+(2*(Number(building.slice(1))-1)):null,
          hall,tower,arena,curves,special,label:"Q"+number+" · "+(special?"Sonderhaut ":native?"Grundriss ":home?"Wohnen ":hall?"Halle ":tower?"Turm ":arena?"Stadion ":
            curves?(kind==="culture"?"Kulturbau ":"Hochschule "):
            scene?.layers?.mode==="park"?"Parkhausstudie ":kind==="office"?"Büro ":"Schule ")+building,
          error:scene?"":"05.3 · Im Vergleich beide Fassaden erneut übernehmen."});
      }
      result.push(...list);
    }catch(error){result.push({row,raw,label:"Q"+number,error:"Fassadenstand nicht lesbar."})}
  }
  return result;
}
function systemsFor(item){
  if(item.special)return root.VPFacadeSpecial.ids;
  if(item.curves)return root.VPFacadeCurves.ids(item.value.scene.kind);
  if(item.arena)return ["ring"];
  if(item.tower)return root.VPFacadeTower.ids;
  if(item.hall)return root.VPFacadeHall.idsFor(item.value.scene);
  return item.hostId?root.VPFacadeHousing.ids:systems;
}
function switchRows(rows,item,id,layer=false){
  const source=rows.find(row=>row.id===item.row.id);
  const layers=item.value?.scene?.layers;
  const functional=layer==="functions",F=root.VPFacadeActive;
  check(!item.error&&(functional?item.value.scene.functions&&F.available(layers)&&F.ids.includes(id):
    layer?layers&&root.VPFacadeShells.ids(layers).includes(id):systemsFor(item).includes(id)));
  if(item.special&&root.VPFacadeSpecial.model(item.value.scene,id).blocked)
    throw Error("Gesperrte Sonderfläche im Vergleich prüfen.");
  if(item.curves&&root.VPFacadeCurves.report(item.value.scene,id).blocked)
    throw Error("Sehnenabweichung zu groß. Teilung im Vergleich prüfen.");
  if((item.hall||item.tower)&&item.value.scene[id].blocked)throw Error("Gesperrte Variante zuerst im Vergleich prüfen.");
  if(source?.study?.rules?.facadeDesign!==item.raw)throw Error("Quartier wurde geändert. Auswahl aktualisieren.");
  const data=JSON.parse(item.raw);
  const record=data.records.find(([key])=>key===item.key)[1];
  if(functional)record.scene.functions[record.active].selected=id;
  else if(layer){
    record.scene.layers=root.VPFacadeShells.change(layers,{id});
    root.VPFacadeShells.model(record.scene,record.scene.layers,record.active);
  }
  else record.active=id;
  const raw=JSON.stringify(data);
  check(new TextEncoder().encode(raw).length<=limit);
  const rules={...source.study.rules,facadeDesign:raw};
  return rows.map(r=>r===source?{...r,study:{...r.study,rules}}:r);
}
// One recipe anchor or one residential body per building. Never silently choose
// the last equal-looking host in an array.
function hostIndex(bodies){
  const hosts=new Map(),changed=new Set();
  function add(key,body){
    if(hosts.has(key))changed.add(key);
    hosts.set(key,body);
  }
  for(const body of bodies){
    const f=body?.feature;
    if(f?.recipe)add(f.scope,body);
    if(f&&(f.modified||body.transformed))changed.add(f.scope);
    if(body?.id&&body.body)add(body.id,body);
  }
  for(const key of changed)hosts.delete(key);
  return hosts;
}
function address(item,host){
  const {row,building,value,scope}=item;
  check(host?.id&&row.storey);
  return {schema:"vp-building-link/1",scope,buildingId:building,hostId:host.id,
    storeyId:row.storey,basis:value.basis,origin:value.origin,
    ...(!item.hostId?{revision:host.feature.revision}:{})};
}
function bound(item,host){
  const link=item.value.binding;
  if(link===undefined)return true;
  if(!host?.id||!link)return false;
  return Object.entries(address(item,host)).every(([k,v])=>JSON.stringify(link[k])===JSON.stringify(v));
}
function bind(row,bodies,building){
  const rules=row.study.rules,items=entries([row]),hosts=hostIndex(bodies);
  const data=JSON.parse(rules.facadeDesign);
  let changed=false;
  for(const item of items){
    if(building&&item.building!==building)continue;
    check(!item.error);
    const host=hosts.get(item.hostId||item.scope);
    if(item.value.binding){
      check(bound(item,host));
      continue;
    }
    // Historical compact records can be read and switched without inventing IDs.
    if(item.hostId&&!item.value.scene.partId)continue;
    if(!item.value.scene.type&&!item.value.scene.faces.every(f=>f.id&&f.levelId&&f.partIds))continue;
    const record=data.records.find(([key])=>key===item.key)[1];
    record.binding=address(item,host);
    changed=true;
  }
  if(!changed)return rules.facadeDesign;
  const raw=JSON.stringify(data);
  check(new TextEncoder().encode(raw).length<=limit);
  return raw;
}
function resolve(rows,bodies){
  const items=entries(rows);
  if(!items.length)return items;
  const hosts=hostIndex(bodies);
  for(const item of items){
    if(item.error)continue;
    const host=hosts.get(item.hostId||item.scope);
    if(!bound(item,host)||(!item.value.scene.type&&item.row.ring?.length&&
        Math.hypot(...item.row.ring[0].map((n,i)=>n-item.value.origin[i]))>=1)){
      item.error="Fassade und Gebäude nicht mehr eindeutig zugeordnet. Bezug prüfen.";
      continue;
    }
    if(item.hostId){
      item.gables=host?.gables;
      if(!root.VPFacadeHousing.matches(item.value,host?.body))
        item.error="Grundriss fehlt oder hat sich geändert. Fassaden erneut prüfen.";
      continue;
    }
    const recipe=host?.feature.recipe;
    if(!recipe||!matches(item.value.scene,recipe))item.error="Geänderte Gebäudeform prüfen und Quartier neu generieren.";
    else if(recipe.stage==="form"||(!item.arena&&recipe.params?.facade))
      item.error="Für die 3D-Fassade das Quartier mit Tragwerk neu generieren.";
  }
  return items;
}

// Two colour batches per building. Coordinates are transformed once per face.
// Vertices stay unindexed so the editor can use its existing triangle queries.
function* geometry(T,item,point){
  const {scene,active,origin}=item.value,wall=active==="A",spec=scene[active],p=spec.product;
  const solid={xyz:[],rgb:[]},glass={xyz:[],rgb:[]},palette=new Map();
  const color=hex=>{
    if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray());
    return palette.get(hex);
  };
  const joints=scene.type==="residential"?root.VPFacadeHousing.joints(T,p):null;
  const uv=[];
  if(scene.type==="hall")yield* root.VPFacadeHall.geometry(item,point,solid,glass,color);
  if(scene.type==="tower")yield* root.VPFacadeTower.geometry(item,point,solid,glass,color);
  if(scene.type==="curves")yield* root.VPFacadeCurves.geometry(item,point,solid,glass,color);
  if(scene.type==="special")yield* root.VPFacadeSpecial.geometry(item,point,solid,glass,color);
  const top=scene.type==="residential"&&item.gables?.length?
    Math.max(...scene.faces.map(f=>f.base[1]+f.size[1])):null;
  const layers=scene.layers,plan=layers&&root.VPFacadeShells.model(scene,layers,active);
  const F=root.VPFacadeActive,functions=scene.functions;
  const functional=functions&&F.available(layers)&&functions[active].selected!=="off"?
    F.model(scene,functions,active):null;
  let processed=0;
  for(const [faceIndex,face] of scene.faces.entries()){
    const [x,y,z,nx,nz]=face.base,[width,height,sill,head]=face.size;
    const map=(u,h,d)=>point([origin[0]+x+u*nz+d*nx,origin[1]+z-u*nx+d*nz,y+h],item.row.storey);
    const base=map(0,0,0);
    const axis=(u,h,d)=>map(u,h,d).map((v,i)=>(v-base[i])/1000);
    const U=axis(1000,0,0),V=axis(0,1000,0),D=axis(0,0,1000);
    const vertex=(u,h,d)=>base.map((v,i)=>v+u*U[i]+h*V[i]+d*D[i]);
    function quad(a,b,c,d,hex,batch=solid,coords){
      const rgb=color(hex);
      if(joints)uv.push(...(coords||[.25,.25,.25,.25,.25,.25,.25,.25,.25,.25,.25,.25]));
      batch.xyz.push(...a,...b,...c,...a,...c,...d);
      for(let i=0;i<6;i++)batch.rgb.push(...rgb);
    }
    function plane(x,y,w,h,d,hex,batch,pattern=false){
      if(w<=0||h<=0)return;
      let coords;
      if(joints&&pattern){
        const [u,v]=joints.pitch,a=x/u,b=(face.base[1]+y)/v,c=(x+w)/u,t=b+h/v;
        coords=[a,b,c,b,c,t,a,b,c,t,a,t];
      }
      quad(vertex(x,y,d),vertex(x+w,y,d),vertex(x+w,y+h,d),vertex(x,y+h,d),hex,batch,coords);
    }
    function reveal(x,y,w,h,front,back,hex){
      const ring=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
      for(let i=0;i<4;i++){
        const a=ring[i],b=ring[(i+1)%4];
        quad(vertex(...a,front),vertex(...a,back),vertex(...b,back),vertex(...b,front),hex);
      }
    }
    function ribbon(x,y,w,h,left,right,bottom,top,d,hex){
      plane(x,y,left,h,d,hex);plane(x+w-right,y,right,h,d,hex);
      plane(x+left,y,w-left-right,bottom,d,hex);plane(x+left,y+h-top,w-left-right,top,d,hex);
    }
    function panel(x,y,w,h){
      plane(x,y,w,h,-p.thicknessMm,"#575d61");
      for(const rect of plates([x,y,w,h],spec))plane(...rect,0,p.swatch);
    }
    function filling(x,y,w,h,kind){
      if(kind===1&&wall){panel(x,y,w,h);return}
      if(kind===8||w<=0||h<=0)return;
      if(kind===1){plane(x,y,w,h,0,"#537084");return}
      const depth=wall?-40-p.thicknessMm:-20;
      if(wall||kind===4){
        const border=Math.min(kind===4?115:70,w/3,h/3);
        if(wall)reveal(x,y,w,h,0,depth,"#777e80");
        ribbon(x,y,w,h,border,border,border,border,depth,kind===4?"#25565c":"#374b57");
        x+=border;y+=border;w-=2*border;h-=2*border;
      }
      const inset=depth-(kind===4||wall?22:0);
      if(inset<depth)reveal(x,y,w,h,depth,inset,"#314556");
      plane(x,y,w,h,inset,kind===4?"#529ba9":"#82bacc",glass);
    }
    if(plan){
      yield* root.VPFacadeShells.draw(plan,plan.faces[faceIndex],plane,glass,vertex,quad);
      if(!root.VPFacadeShells.isPrimary(layers))continue;
    }
    if(scene.type==="residential"){
      yield* root.VPFacadeHousing.skin(face,item.value,plane,reveal,quad,vertex);
      if(top!==null&&Math.abs(y+height-top)<1&&p.depthMm)
        root.VPFacadeHousing.gableSkin(face,item.value,item.gables,quad,vertex,joints?.pitch);
      continue;
    }
    const bays=face[active],door=face.door;
    for(let i=0;i<bays.length;i+=2){
      const start=i?bays[i-2]:0,end=bays[i],kind=bays[i+1],w=end-start;
      const fields=kind?[[0,sill,1],[sill,head,kind],[head,height,1]]:[[door[3],height,1]];
      for(const [low,high,k] of fields){
        const h=high-low;
        if(h<=0)continue;
        const cell=functional?.faces[faceIndex].lookup.get(i+"/"+low);
        const replacing=cell&&F.catalog[cell.id].replace;
        if(cell)root.VPFacadeActiveGeometry.draw3d(cell,plane,reveal,quad,vertex);
        if(wall){
          if(replacing)plane(start,low,w,h,-p.thicknessMm,"#575d61");
          else filling(start,low,w,h,k);
          continue;
        }
        const sight=p.sightMm;
        const [l,r,b,t]=margins(face,sight,start,end,low,high,kind);
        const frame=p.timber?"#956342":"#293e4d";
        if(w<=l+r||h<=b+t){if(k!==8)plane(start,low,w,h,0,frame);continue}
        ribbon(start,low,w,h,l,r,b,t,0,frame);
        if(k!==1)reveal(start+l,low+b,w-l-r,h-b-t,0,-20,frame);
        if(!replacing)filling(start+l,low+b,w-l-r,h-b-t,k);
      }
      if(++processed%64===0)yield;
    }
  }
  const meshes=[];
  for(const batch of [solid,glass]){
    if(!batch.xyz.length)continue;
    const buffer=new T.BufferGeometry();
    buffer.setAttribute("position",new T.Float32BufferAttribute(batch.xyz,3));
    buffer.setAttribute("color",new T.Float32BufferAttribute(batch.rgb,3));
    buffer.computeVertexNormals();
    const clear=batch===glass;
    // Keep the finished contour at zero. Bias coplanar deck edges only in the
    // depth buffer. Flat sheets of glazing need a single transparent pass.
    const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
      polygonOffset:!clear,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
      transparent:clear,opacity:clear ? .54 : 1,depthWrite:!clear,
      metalness:clear ? .12 : .04,roughness:clear ? .25 : .78});
    if(joints){
      buffer.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      material.map=joints.map;
      material.addEventListener("dispose",()=>joints.map.dispose());
    }
    if(clear)material.forceSinglePass=true;
    const mesh=new T.Mesh(buffer,material);
    mesh.name="Fassade "+active+" · "+p.name;
    mesh.userData.facade={scope:item.scope,system:active,glass:clear};
    if(functional)mesh.userData.facade.functional=functions[active].selected;
    if(layers)mesh.userData.facade.layer=plan.k;
    mesh.receiveShadow=true;mesh.castShadow=!clear;
    mesh.raycast=()=>{};
    meshes.push(mesh);
  }
  return meshes;
}
function build(T,item,point){
  const job=geometry(T,item,point);
  let step;
  do{step=job.next()}while(!step.done);
  return step.value;
}
async function addToEditor(T,group,rows,bodies,point,signal){
  let start=performance.now();
  for(const item of resolve(rows,bodies)){
    if(item.error)continue;
    const job=geometry(T,item,point);
    for(;;){
      signal.throwIfAborted();
      const step=job.next();
      if(step.done){group.add(...step.value);break}
      if(performance.now()-start>6){
        await new Promise(done=>setTimeout(done,0));
        start=performance.now();
      }
    }
  }
}
// A switch writes just the active system of the selected building in the normal
// linework transaction. Refresh from the authoritative rows, also after undo/409.
function controls(opt,signal){
  const bar=document.createElement("section");
  bar.className="vp-facade-switch"+(opt.editor?" is-editor":"");
  bar.setAttribute("aria-label","Gespeicherte Fassaden");
  bar.dataset.editorUiInteractive="true";
  // A product selection is independent of the site's rule inputs.
  bar.addEventListener("input",e=>e.stopPropagation());
  bar.innerHTML='<div><b>Fassade</b><select aria-label="Gebäude mit Fassade"></select>'+
    '<button type="button" data-facade-system="A">A · Lochfassade</button>'+
    '<button type="button" data-facade-system="B">B · Pfosten-Riegel</button></div>'+
    '<small aria-live="polite"></small>';
  (opt.facadeHost||opt.root).append(bar);
  const select=bar.querySelector("select"),info=bar.querySelector("small"),buttons=bar.querySelectorAll("button");
  const finish=document.createElement("select");
  finish.setAttribute("aria-label","Wohnfassade wechseln");
  select.after(finish);
  const layer=document.createElement("select"),shells=root.VPFacadeShells;
  layer.setAttribute("aria-label","Außenschale wechseln");layer.hidden=true;bar.firstElementChild.append(layer);
  const functionSelect=document.createElement("select"),F=root.VPFacadeActive;
  functionSelect.setAttribute("aria-label","Aktives Fassadensystem wechseln");
  functionSelect.hidden=true;bar.firstElementChild.append(functionSelect);
  const inventory=document.createElement("button");
  inventory.type="button";inventory.textContent="Bilanz";inventory.title="Fassadensysteme vergleichen";
  if(root.VPFacadeInventory)bar.firstElementChild.append(inventory);
  inventory.onclick=()=>{
    const item=list[select.selectedIndex];
    if(!item||item.error||busy||opt.locked())return;
    const send=async(body,signal)=>{
      const response=await fetch(opt.planUrl,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(body),signal});
      return response.json();
    };
    const modal=root.VPFacadeInventory.open(inventory,item.value,send,id=>{
      const current=list[select.selectedIndex];
      if(item.raw!==current?.raw||item.scope!==current.scope){info.textContent="Modell geändert. Bilanz neu öffnen.";return}
      activate(id,!!item.value.scene.layers);
    });
    const close=()=>modal.close();
    signal.addEventListener("abort",close,{once:true});
    modal.addEventListener("close",()=>signal.removeEventListener("abort",close),{once:true});
  };
  let visible=true,busy=false,list=[],prior=[];
  function draw(){
    bar.hidden=!visible||!list.length;
    if(bar.hidden)return;
    const item=list[select.selectedIndex];
    inventory.hidden=!!item.error||!(item.value?.scene?.type||item.value?.scene?.layers);
    inventory.disabled=busy||opt.locked();
    select.disabled=busy;
    bar.classList.toggle("vp-finish-only",!!item.hostId&&!!item.row.study.rules.floorCategory&&!item.error&&list.length===1);
    const state=item.value?.scene?.layers;
    const functions=item.value?.scene?.functions;
    functionSelect.hidden=!functions||!F.available(state);
    if(!functionSelect.hidden){
      if(!functionSelect.options.length)for(const id of F.ids)functionSelect.add(new Option(F.catalog[id].title,id));
      functionSelect.value=functions[item.value.active].selected;
      functionSelect.disabled=busy||!!item.error||opt.locked();
    }
    layer.hidden=!state;
    if(state){
      if(layer.source!==item){
        layer.source=item;
        layer.replaceChildren(...shells.ids(state).map(id=>new Option(shells.catalog[id].name,id)));
      }
      layer.value=shells.id(state);layer.disabled=busy||!!item.error||opt.locked();
    }
    finish.hidden=!item.hostId&&!item.hall&&!item.tower&&!item.curves&&!item.special;
    if(!finish.hidden){
      if(finish.source!==item){
        finish.source=item;
        finish.setAttribute("aria-label",item.special?"Sonderhaut wechseln":item.curves?"Freiformfassade wechseln":item.tower?"Hochhausfassade wechseln":item.hall?"Hallenfassade wechseln":item.row.study.rules.floorCategory?"Fassadensystem wechseln":"Wohnfassade wechseln");
        const ids=systemsFor(item);
        finish.replaceChildren(...ids.map(id=>{
          const v=item.value.scene[id],title=item.hostId&&id==="existing"?v.product.title:v.product.name;
          const blocked=item.special?root.VPFacadeSpecial.model(item.value.scene,id).blocked:
            item.curves?root.VPFacadeCurves.report(item.value.scene,id).blocked:v.blocked;
          const option=new Option(title+(blocked?" · gesperrt":""),id);
          option.disabled=!!blocked;
          return option;
        }));
      }
      finish.value=item.value.active;
      finish.disabled=busy||!!item.error||opt.locked();
    }
    for(const button of buttons){
      button.hidden=!finish.hidden||!!state&&!shells.isPrimary(state);
      const active=button.dataset.facadeSystem===item.value?.active;
      button.disabled=busy||active||!!item.error||opt.locked();
      button.setAttribute("aria-pressed",String(active&&!item.error));
    }
    const name=state&&!shells.isPrimary(state)?(item.arena?"Stadion":state.mode==="park"?"Parkhausstudie":"Geschlossene Einheit"):
      item.value?.scene?.[item.value.active]?.product.name;
    const fn=functions?.[item.value?.active]?.selected;
    const note=fn&&fn!=="off"?(functionSelect.hidden?" · Aktive Systeme pausiert":" · "+F.catalog[fn].name):"";
    info.textContent=busy?"Wechsel wird übernommen …":item.error||name+(state?" · "+shells.catalog[shells.id(state)].name:"")+note;
  }
  function sync(force=false){
    const rows=opt.rows().filter(row=>row.study?.rules?.facadeDesign&&(!opt.activeStudy||row.id===opt.activeStudy()));
    if(!force&&rows.length===prior.length&&rows.every((r,i)=>r===prior[i].row&&r.study.rules.facadeDesign===prior[i].raw)){
      draw();return;
    }
    prior=rows.map(row=>({row,raw:row.study.rules.facadeDesign}));
    list=opt.facadeBodies?resolve(rows,opt.facadeBodies()):entries(rows);
    const old=select.value;
    select.replaceChildren(...list.map(item=>new Option(item.label,item.scope||item.row.id)));
    if(old&&list.some(item=>item.scope===old))select.value=old;
    draw();
  }
  select.onchange=draw;
  async function activate(id,outer=false){
    const item=list[select.selectedIndex];
    if(busy||opt.locked()||!item||item.error)return;
    const selected=outer==="functions"?item.value.scene.functions[item.value.active].selected:
      outer?shells.id(item.value.scene.layers):item.value.active;
    if(selected===id)return;
    if(opt.facadeBodies){
      sync(true);
      const current=list[select.selectedIndex];
      if(current?.error||current?.raw!==item.raw||current.scope!==item.scope)return;
    }
    busy=true;draw();
    let failure;
    try{
      const linework=switchRows(opt.rows(),item,id,outer);
      if(await opt.save({linework})===false)throw Error("Fassadenwechsel nicht übernommen.");
      opt.onSwitched?.(linework.find(row=>row.id===item.row.id));
    }catch(error){failure=error}
    finally{
      busy=false;
      if(!signal.aborted){
        sync(true);
        if(failure)info.textContent=failure.message;
      }
    }
  }
  finish.onchange=()=>activate(finish.value);
  layer.onchange=()=>activate(layer.value,true);
  functionSelect.onchange=()=>activate(functionSelect.value,"functions");
  for(const button of buttons)button.onclick=()=>activate(button.dataset.facadeSystem);
  signal.addEventListener("abort",()=>bar.remove(),{once:true});
  bar.hidden=true;
  return {sync,show(value){visible=value;draw()}};
}
root.VPFacadeProject={snapshot,matches,entries,resolve,bind,switchRows,build,addToEditor,controls,plates,margins};
})(globalThis);
