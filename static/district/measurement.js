// District D1. Convert proposal / saved shapes into the same local check input.
// Contour extraction only. Area unions and the residential wall offset live in Python.
(function(root) {
"use strict";
const requireValid = (ok, message) => { if (!ok) throw Error(message); };
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const formKinds = new Set(["office", "school", "tower"]);

function levels(count, step) {
  requireValid(Number.isSafeInteger(count) && count >= 1 && count <= 120 &&
    Number.isSafeInteger(step) && step > 0 && step * count <= 500000, "Geschossraster prüfen.");
  return Array.from({length:count}, (_,i) => ({
    id:i ? "og"+i : "eg", elevationMm:i*step, topMm:(i+1)*step
  }));
}

function relative(point, origin) {
  requireValid(Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
    Array.isArray(origin) && origin.length === 2 && origin.every(Number.isSafeInteger),
    "Lokalen Bezugspunkt in Millimetern angeben.");
  return [point[0]-origin[0], point[1]-origin[1]];
}

function signedArea(ring) {
  return ring.reduce((sum,[x,z],i) => {
    const [u,v] = ring[(i+1)%ring.length];
    return sum+x*v-z*u;
  },0)/2;
}

function wire(points, hole=false) {
  const ring = points.map(p => p.map(Math.round));
  const area = signedArea(ring);
  requireValid(ring.length >= 3 && ring.length <= 128 && area !== 0 &&
    new Set(ring.map(String)).size === ring.length, "Kontur im Millimeterraster prüfen.");
  if ((area < 0) !== hole) ring.reverse();
  const first = ring.reduce((j,[x,z],i) => x < ring[j][0] || x === ring[j][0] && z < ring[j][1] ? i : j, 0);
  return ring.slice(first).concat(ring.slice(0,first));
}

// Insert T-junctions before rounding rotated wings. Otherwise a shared bridge
// endpoint may sit a fraction of a millimetre off its neighbour's long edge.
function noded(points, candidates) {
  return points.flatMap(([x,z],i) => {
    const [X,Z] = points[(i+1)%points.length];
    const dx = X-x, dz = Z-z, length = Math.hypot(dx,dz);
    const inside = new Map();
    for (const p of candidates) {
      const px=p[0]-x, pz=p[1]-z;
      const along=(px*dx+pz*dz)/length;
      // VPRecipes rounds coordinates to 0.01 mm.
      if (along > .02 && along < length-.02 && Math.abs(px*dz-pz*dx) <= length*.02)
        inside.set(String(p), {along,p});
    }
    return [[x,z], ...[...inside.values()].sort((a,b) => a.along-b.along).map(v => v.p)];
  });
}

function cleanSection(points) {
  const ring = points.slice(0,-1);
  // Remove only intermediate points on triangulated side faces.
  for (let i=ring.length-1; i>=0 && ring.length>3; i--) {
    const [x,z]=ring[(i+ring.length-1)%ring.length], [u,v]=ring[i], [X,Z]=ring[(i+1)%ring.length];
    if (Math.abs((u-x)*(Z-z)-(v-z)*(X-x)) <= .001*Math.hypot(X-x,Z-z) &&
        (u-x)*(u-X)+(v-z)*(v-Z) <= 0) ring.splice(i,1);
  }
  return ring;
}

function contains(ring, [x,z]) {
  let inside = false;
  for (let i=0; i<ring.length; i++) {
    const [a,b]=ring[i], [c,d]=ring[(i+1)%ring.length];
    if ((b>z)!==(d>z) && a+(c-a)*(z-b)/(d-b)>x) inside=!inside;
  }
  return inside;
}

function meshSlices(body, grid, origin, key) {
  const M = root.CadMesh;
  requireValid(M, "Für bearbeitete Körper wird die gemeinsame CAD-Schnittfunktion benötigt.");
  const mesh = M.validate(body.mesh_mm);
  const links = new Map();
  for (const f of mesh.faces) for (const [a,b] of M.pairs(f)) {
    const edge=M.key(a,b);
    links.set(edge,(links.get(edge)||0)+1);
  }
  requireValid([...links.values()].every(n => n===2), "Offener oder mehrdeutiger Formkörper.");
  const base = body.preview_base_mm;
  const [lo,hi]=M.bounds(mesh.vertices)[1].map(y => y+base);
  const active = grid.filter(l => l.elevationMm >= lo && l.elevationMm < hi);
  requireValid(active.length && active[0].elevationMm === lo && active.at(-1).topMm === hi,
    "Körperhöhe passt nicht zu den Geschossen. Ebenenbezug prüfen.");
  // A non-vertical edge can change the projected outline between floor cuts.
  // Never publish that sampled projection as an exact prismatic envelope.
  const sampled = M.edges(mesh).some(([i,j]) => {
    const [x,y,z] = mesh.vertices[i], [X,Y,Z] = mesh.vertices[j];
    return y!==Y && (x!==X || z!==Z);
  });
  const result = [];
  for (const level of active) {
    const paths = M.section(mesh,level.elevationMm-base);
    requireValid(paths.length && paths.every(p=>p.closed), "Geschosskontur ist nicht geschlossen.");
    const rings = paths.map(p => cleanSection(p.points.map(q => relative(q,origin))));
    // Only nested inner rings are holes. Distinct solids must have separate
    // feature keys, so that a changing mesh cannot renumber their bindings.
    rings.sort((a,b)=>Math.abs(signedArea(b))-Math.abs(signedArea(a)));
    const [outer,...holes]=rings;
    requireValid(holes.every(h=>contains(outer,h[0])), "Getrennte Körper benötigen eigene Teilkennungen.");
    const previous=result.at(-1);
    const polygon={outer:wire(outer),holes:holes.map(h=>wire(h,true))};
    if (previous && equal(polygon,previous.polygon)) previous.levelIds.push(level.id);
    else result.push({key,outer,holes,polygon,levelIds:[level.id],sampled,
      locked:!!body.feature?.fixed,source:body.feature?.modified ? "manual" : "existing"});
  }
  if (result.length>1) for (const p of result) p.key += "--"+p.levelIds[0];
  return result;
}

function assemble(id, use, grid, slices, basis) {
  requireValid(slices.length && slices.length <= 128,"Anzahl der Gebäudeteile prüfen.");
  const parts = slices.map(slice => {
    const adjacent = slices.filter(t => t!==slice && t.levelIds.some(l => slice.levelIds.includes(l)));
    const outer=wire(noded(slice.outer,adjacent.flatMap(t=>t.outer)));
    return {
      id:id+"--"+slice.key, levelIds:slice.levelIds, source:slice.source, locked:slice.locked,
      footprint:{outer, holes:slice.holes.map(h=>wire(h,true))}
    };
  });
  requireValid(parts.every(p=>/^[a-zA-Z0-9_-]{1,60}$/.test(p.id)) &&
    new Set(parts.map(p=>p.id)).size===parts.length, "Eindeutige kurze Teilkennungen erforderlich.");
  parts.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if (slices.some(s=>s.sampled)) basis="sampled";
  return {levels:grid, building:{id,use,basis,parts}};
}

function recipeGrid(recipe) {
  requireValid(formKinds.has(recipe?.kind) && !recipe.op && (recipe.version == null || recipe.version===1),
    "Für dieses Muster ist keine belastbare D1-Geschossbilanz verfügbar.");
  const [count,rise]=root.VPRecipes.defaults[recipe.kind];
  return levels(recipe.count??count, recipe.rise??rise);
}

function fromRecipe(id, recipe, {originXZ=[0,0]}={}) {
  const grid = recipeGrid(recipe), form = root.VPRecipes.forms(recipe);
  const slices = recipe.volumes || recipe.kind==="tower"
    ? form.parts.flatMap(p=>meshSlices(p.body,grid,originXZ,p.key))
    : form.zones.map(z => {
      const active=grid.filter(l => l.elevationMm>=z.base && l.elevationMm<z.top);
      requireValid(active.length && active[0].elevationMm===z.base && active.at(-1).topMm===z.top,
        "Musterteil ohne eindeutige Ebenen.");
      return {key:z.key, outer:z.ring.map(p=>relative(p,originXZ)),
        holes:(z.holes||[]).map(h=>h.map(p=>relative(p,originXZ))),
        levelIds:active.map(l=>l.id),source:"generated",locked:false};
    });
  return assemble(id,recipe.kind,grid,slices,"recipe");
}

function fromFeatures(id, bodies, {originXZ=[0,0]}={}) {
  const F = root.VPFeatures;
  const rows = bodies.map(b=>F.recipeDatum(b));
  const anchors = rows.filter(b=>b.feature?.recipe);
  requireValid(anchors.length===1, "Genau ein Ursprungsmuster je Gebäude erforderlich.");
  const {scope,recipe,revision}=anchors[0].feature;
  requireValid(rows.every(b=>b.feature.scope===scope && b.feature.version===1 &&
    b.feature.revision===revision) && new Set(rows.map(b=>b.feature.key)).size===rows.length,
    "Vermischte oder doppelte Modellstände.");
  const grid = recipeGrid(recipe);
  if (recipe.stage==="form" && root.CadMesh) {
    requireValid(rows.every(b=>b.role==="body"), "Unvollständige Formkörper.");
    const slices=rows.flatMap(b=>meshSlices(b,grid,originXZ,b.feature.key));
    return assemble(id,recipe.kind,grid,slices,"cad");
  }
  // With technical members there is no closed building skin to slice. A
  // regenerated form is safe only while every member still matches.
  const expected = new Map(F.initial(rows).map(b=>[b.feature.key,b]));
  requireValid(expected.size===rows.length && rows.every(b=>{
    const ref=expected.get(b.feature.key);
    return ref && !b.feature.modified && ref.role===b.role &&
      ref.preview_base_mm===b.preview_base_mm && ref.height_mm===b.height_mm &&
      equal(ref.mesh_mm?.vertices,b.mesh_mm?.vertices) && equal(ref.mesh_mm?.faces,b.mesh_mm?.faces);
  }), "Geänderte Bauteile erfordern einen aktuellen Formstand.");
  const result=fromRecipe(id,recipe,{originXZ});
  // No reliable mapping from an individual locked technical member to one wing.
  if (rows.some(b=>b.feature.fixed)) result.building.parts.forEach(p=>{p.locked=true;});
  return result;
}

function residentialSchedule(plan, count) {
  const schedule=Array(count).fill(plan), used=new Set();
  for (const change of plan?.overrides??[]) {
    requireValid(Array.isArray(change?.levels) && change.levels.length && change.value?.options,
      "Geschossvariante prüfen.");
    for (const i of change.levels) {
      requireValid(Number.isInteger(i) && i>0 && i<count && !used.has(i),
        "Geschossvariante nicht eindeutig zugeordnet.");
      used.add(i);
      schedule[i]=change.value;
    }
  }
  return schedule;
}

function fromWallPlan(id, use, body, {originXZ=[0,0], unitIdsByLevel, axisWallMm}={}) {
  requireValid((["house","complex"].includes(use)||body.automatic?.program?.schema==="vp-room-program/1") && body.role==="building" &&
    Array.isArray(body.free_points_mm) && !body.mesh_mm && !body.preview_base_mm &&
    !body.shear_x_mm && !body.shear_z_mm && !body.twist_deg && !body.slope_mm &&
    (body.top_pct??100)===100,
    "Gebäude mit Grundriss auf der Bezugsebene erforderlich.");
  const options=body.automatic?.options || {};
  const {count,rise}=body.storeys || {};
  const slab=options.slab??200;
  requireValid((rise==null || Number.isSafeInteger(rise) && rise>0) &&
    Number.isSafeInteger(slab) && slab>0, "Lichte Höhe und Deckenstärke prüfen.");
  const clear=rise??body.height_mm/count-slab;
  const grid=levels(count,clear+slab);
  const schedule=residentialSchedule(body.automatic,count);
  const wall=axisWallMm??options.wall??365;
  let height=0;
  for (const [i,floor] of schedule.entries()) {
    const o=floor?.options??options, thickness=o.slab??slab;
    requireValid(Number.isSafeInteger(thickness) && thickness>=100 && thickness<=1000 &&
      (o.rise==null || o.rise===clear) && (axisWallMm!=null || o.wall==null || o.wall===wall),
      "Geschossvariante mit abweichender Höhe oder Wandstärke prüfen.");
    if (!body.automatic?.program && floor!==body.automatic && floor?.outline)
      requireValid(equal(floor.outline,body.automatic.outline),
        "Geänderte Wohnkontur als eigenen Gebäudeteil übergeben.");
    grid[i].elevationMm=height;
    height+=clear+thickness;
    grid[i].topMm=height;
  }
  // Saved Editor bodies can have the clear height as height_mm. A CAD brush
  // already includes the slab. The storey specification determines the pitch.
  requireValid((options.count==null || options.count===count) &&
    (options.rise==null || options.rise===clear) && clear>0 &&
    [height,clear*count,(clear+slab)*count].includes(body.height_mm),
    "Geschosshöhe und Wohnvorlage stimmen nicht überein.");
  const parts=[],base=body.free_points_mm[0];
  const project=(ring,hole=false)=>wire(ring.map(p=>relative(p.map((v,k)=>v+base[k]),originXZ)),hole);
  for(const [i,floor] of schedule.entries()){
    const contour=floor?.outline||body.automatic?.outline;
    const footprint={outer:floor===body.automatic||!contour?wire(body.free_points_mm.map(p=>relative(p,originXZ))):project(contour.points),
      holes:(contour?.holes||[]).map(h=>project(h,true))};
    const last=parts.at(-1);
    if(last&&equal(last.footprint,footprint))last.levelIds.push(grid[i].id);
    else parts.push({id:id+(i?"--level"+i:"--main"),source:"existing",locked:false,levelIds:[grid[i].id],footprint});
  }
  const building={id,use,basis:"wallAxis",axisWallMm:wall,parts};
  if (unitIdsByLevel!=null) building.housing={unitIdsByLevel:structuredClone(unitIdsByLevel)};
  else if (use==="complex" && schedule.every(f=>Array.isArray(f?.units)) &&
           schedule.some(f=>f.units.length)) {
    const counts=schedule.map(f=>f.units.length);
    building.housing=counts.every(n=>n===counts[0]) ? {unitsPerLevel:counts[0]} :
      {templateCountsByLevel:Object.fromEntries(grid.map((l,i)=>[l.id,counts[i]]))};
  }
  return {levels:grid,building};
}

function fromResidential(id,use,body,options){
  requireValid(["house","complex"].includes(use),"Wohngebäude mit Grundriss auf der Bezugsebene erforderlich.");
  return fromWallPlan(id,use,body,options);
}

// District expects finished non-residential footprints. Facade instead reads
// the wall axes and each individual opening from the same programme body.
function programmeEnvelope(entry){
  const b=entry.building,outer=b.parts[0].footprint.outer;
  if(["house","complex"].includes(b.use))return entry;
  requireValid(outer.length===4,"Rechteckige Außenachsen des Raumprogramms prüfen.");
  const normals=outer.map(([x,z],i)=>{
    const [u,v]=outer[(i+1)%4],len=Math.hypot(u-x,v-z);
    return [(v-z)/len,(x-u)/len];
  });
  b.parts[0].footprint.outer=wire(outer.map((p,i)=>{
    const a=normals[(i+3)%4],c=normals[i],dot=a[0]*c[0]+a[1]*c[1];
    requireValid(Math.abs(dot)<.002,"Rechteckige Außenachsen des Raumprogramms prüfen.");
    return p.map((x,k)=>x+(a[k]+c[k])*b.axisWallMm/(2*(1+dot)));
  }));
  delete b.axisWallMm;
  b.basis="cad";
  return entry;
}

function combine(entries) {
  requireValid(entries.length>0, "Keine bilanzierbaren Gebäude.");
  requireValid(new Set(entries.map(e=>e.building.id)).size===entries.length,
    "Gebäude mehrfach zugeordnet.");
  const grid=entries.reduce((longest,e)=>e.levels.length>longest.length?e.levels:longest,[]);
  requireValid(entries.every(e=>equal(e.levels,grid.slice(0,e.levels.length))),
    "Unterschiedliche Höhenraster erfordern getrennte Gebäudebezüge.");
  return {levels:grid,buildings:entries.map(e=>e.building)};
}

// Assemble a fresh check without changing the saved study. The caller owns
// the site datum, current revision, identifiers, rates and site constraints.
function checkRequest(context, measured) {
  const {runId,baseRevision,frame,site,parking,modelId,divisionLines=[],garages=[],ramps=[]}=context;
  requireValid(modelId && runId && Number.isSafeInteger(baseRevision) && frame && site && parking,
    "Projektbezug, Modell und Studienparameter erforderlich.");
  return structuredClone({
    schema:"vp-district/1",operation:"check",runId,baseRevision,frame,site,parking,
    rules:{mode:"study",municipalityStatus:"unknown"},
    model:{id:modelId,levels:measured.levels,buildings:measured.buildings,divisionLines,garages,ramps}
  });
}

function fromProposal(variant, {ids, pattern, originXZ=[0,0], plans={}, params={}}) {
  const {rules,metrics,buildings}=variant;
  requireValid(Array.isArray(ids) && ids.length===buildings.length && new Set(ids).size===ids.length,
    "Stabile Gebäudekennungen für den Vorschlag erforderlich.");
  const rise=Math.round(rules.rise*1000), count=metrics.floors;
  return combine(buildings.map((row,i)=>{
    const id=ids[i], use=rules.kind;
    if (use==="house" || use==="complex") {
      const [{body}]=root.VPDraft.siteBodies([row],use,count,rise,rules);
      if (Object.hasOwn(plans,id)) body.automatic=plans[id];
      return fromResidential(id,use,body,{originXZ});
    }
    const selected=pattern??rules.pattern;
    requireValid(selected, "Muster für den Entwurf ausdrücklich auswählen.");
    const {path,ring,depth,partyEdges}=row;
    return fromRecipe(id,{kind:use,count,rise,pattern:selected,params,path,ring,depth,partyEdges},{originXZ});
  }));
}

function fromCad(model, outlineId, options={}) {
  requireValid(model?.format==="vectoplan-cad-model/1","Unbekanntes CAD-Modell.");
  const sites=model.linework.filter(row=>row.id===outlineId && row.type==="district" && row.study);
  requireValid(sites.length===1,"Eindeutige Quartierskontur auswählen.");
  const [site]=sites;
  const copies=model.bodies.map(({id,body,storey})=>({
    primitive:{primitive_ref:id,metadata:{...body,storey_id:storey}}
  }));
  return fromDraft(site,{localCopies:copies},null,options);
}

// Select ownership before editing positions. In a legacy study, membership may
// itself depend on the unedited position of a hole in the previous green zone.
function fromDraft(site, state, api, options={}) {
  const owned=root.VPDraft.siteMembers(site,state.localCopies);
  const originXZ=options.originXZ??site.ring[0];
  const groups=new Map(), entries=[], anchors=new Map();
  for (const {primitive} of state.localCopies) {
    const id=primitive.primitive_ref;
    if (!owned.has(id)) continue;
    if (state.hiddenElementRefs?.has(id)) {
      const feature=primitive.metadata.feature;
      if (feature?.recipe) anchors.set(feature.scope,feature);
      continue;
    }
    const b={...primitive.metadata,...state.studioEdits?.get(id)};
    if (b.role==="roof" && !b.feature) continue;
    const points=state.pointGeometryOverrides?.get(id)?.points_mm;
    const moved=state.elementEdits?.has(id);
    if (moved) requireValid(api?.transform && api.toPlan && api.fromPlan,
      "Aktuelle CAD-Transformation erforderlich.");
    if (b.feature) {
      requireValid(!points,"Für geänderte Punkte das aktualisierte Netz bereitstellen.");
      if (moved) {
        const M=root.CadMesh;
        requireValid(M && b.mesh_mm,"Aktuelles Bauteilnetz erforderlich.");
        const source={primitive_ref:id,primitive_type:"polygon",metadata:b,
          geometry:{points_mm:M.footprint(b.mesh_mm).map(p=>api.toPlan(p))}};
        b.mesh_mm=M.map(b.mesh_mm,([x,y,z])=>{
          const [u,v]=api.fromPlan(api.transform(api.toPlan([x,z]),source));
          return [u,y,v];
        });
        b.feature={...b.feature,modified:true};
      }
      if (!groups.has(b.feature.scope)) groups.set(b.feature.scope,[]);
      groups.get(b.feature.scope).push(b);
    } else if (b.role==="building") {
      const ring=points??b.free_points_mm;
      b.free_points_mm=moved?ring.map(p=>api.fromPlan(api.transform(api.toPlan(p),primitive))):ring;
      const entry=fromWallPlan(id,site.study.rules.kind,b,{originXZ,
        unitIdsByLevel:options.units?.[id],axisWallMm:options.axisWallMm});
      if(b.automatic?.program)programmeEnvelope(entry);
      if (points || moved || state.studioEdits?.has(id)) entry.building.parts[0].source="manual";
      entries.push(entry);
    }
  }
  for (const [scope,bodies] of groups) {
    const anchor=anchors.get(scope);
    if (anchor && !bodies.some(b=>b.feature.recipe) && anchor.revision===bodies[0].feature.revision)
      bodies[0].feature={...bodies[0].feature,recipe:anchor.recipe};
    if(bodies.some(b=>b.feature.recipe?.planFrame)){
      const hostId=scope.replace(/^site_(.+)_(\d+)$/,(_,token,i)=>"design_"+token+"_"+(2*Number(i)));
      requireValid(entries.some(e=>e.building.id===hostId),"Grundriss zum Randtragwerk fehlt.");
      continue;
    }
    entries.push(fromFeatures(scope,bodies,{originXZ}));
  }
  return combine(entries);
}

const api=Object.freeze({fromRecipe,fromFeatures,fromResidential,fromWallPlan,fromProposal,fromCad,fromDraft,combine,checkRequest});
if (typeof module!=="undefined" && module.exports) module.exports=api;
else root.VPDistrictMeasurement=api;
})(globalThis);
