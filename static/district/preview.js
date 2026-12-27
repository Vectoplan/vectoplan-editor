// Read-only District check adapter. The caller supplies the transport and owns
// the project's revision. No global fetch, generated assets or CAD writes.
(function(root) {
"use strict";
const schema = "vp-district/1";
const id = value => typeof value === "string" && /^[A-Za-z0-9_-]{1,60}$/.test(value);
const count = n => Number.isSafeInteger(n) && n >= 0;
const area = n => Number.isFinite(n) && n >= 0;
const ring = points => Array.isArray(points) && points.length >= 3 && points.every(
  p => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger)
);
const polygon = p => ring(p?.outer) && Array.isArray(p.holes) && p.holes.every(ring);
const statuses = new Set(["passed", "failed", "open", "notApplicable"]);

function requireValid(value) {
  if (!value) throw Error("Unvollständige oder unpassende District-Daten.");
}

function envelope(input) {
  requireValid(input?.schema === schema && input.operation === "check" &&
    id(input.runId) && count(input.baseRevision) && id(input.frame?.id) &&
    input.frame.unit === "mm" && input.frame.up === "Y" && id(input.model?.id) &&
    Array.isArray(input.model.levels) && Array.isArray(input.model.buildings));
  return structuredClone(input);
}

// Derive display data from the actual checked slices, never from a recipe box.
function readVariant(request, response, underground=false) {
  requireValid(response?.ok === true && response.schema === schema &&
    response.operation === "check" && response.runId === request.runId &&
    response.baseRevision === request.baseRevision && response.frameId === request.frame.id &&
    Array.isArray(response.variants) && response.variants.length === 1);
  const variant = response.variants[0];
  requireValid(variant?.id === request.model.id);
  const {geometry:g, parking:p, checks} = variant;
  const levels = [...request.model.levels].sort((a,b) => a.elevationMm - b.elevationMm);
  const parts = request.model.buildings.flatMap(b => b.parts);
  requireValid(levels.length && Array.isArray(g?.sections) && g.sections.length === levels.length &&
    Array.isArray(g.floorAreasM2) && g.floorAreasM2.length === levels.length &&
    [g.groundContactM2, g.projectionM2, g.undergroundProjectionM2,
      g.combinedProjectionM2, g.totalFloorAreaM2, g.overlapM2].every(area));
  levels.forEach((level,i) => {
    const s = g.sections[i];
    const expected = parts.filter(b => b.levelIds.includes(level.id)).map(b => b.id).sort();
    requireValid(s?.levelId === level.id && s.elevationMm === level.elevationMm &&
      s.topMm === level.topMm && area(s.areaM2) && s.areaM2 === g.floorAreasM2[i] &&
      area(s.perimeterM) && Array.isArray(s.contours) && s.contours.every(polygon) &&
      (s.areaM2 === 0) === (s.contours.length === 0) &&
      Array.isArray(s.partIds) && s.partIds.length === expected.length &&
      [...s.partIds].sort().every((key,k) => key === expected[k]));
  });
  // Python rounds each individual area and the unrounded sum to 6 decimals.
  const sum = g.floorAreasM2.reduce((a,b) => a+b, 0);
  const union = g.projectionM2 + g.undergroundProjectionM2 - g.overlapM2;
  requireValid(Math.abs(g.totalFloorAreaM2 - sum) <= (levels.length + 1) * 1e-6 &&
    g.groundContactM2 === g.floorAreasM2[0] && g.floorAreasM2.every(v => v <= g.projectionM2) &&
    g.overlapM2 <= Math.min(g.projectionM2, g.undergroundProjectionM2) &&
    Math.abs(g.combinedProjectionM2 - union) <= 3e-6);
  const placed = request.model.garages.reduce((n,garage) => n + garage.bayIds.length, 0);
  requireValid(p?.target === request.parking.target && count(p.placedUnderground) &&
    (underground ? p.verificationStatus==="study" && count(p.verifiedUnderground) :
      p.placedUnderground===placed && p.verifiedUnderground===0 && p.verificationStatus==="open") &&
    p.required === null && p.requirementStatus === "open");
  const known = new Set([request.site.id, ...parts.map(part => part.id),
    ...request.model.buildings.map(b => b.id),
    ...request.model.garages.map(garage => garage.id), ...request.model.ramps.map(ramp => ramp.id)]);
  requireValid(Array.isArray(checks) && checks.every(c =>
    id(c?.code) && known.has(c.objectId) && statuses.has(c.status)));
  if (variant.balance || request.parking.studyRates || request.model.buildings.some(b=>b.basis || b.housing))
    checkBalance(request,variant);
  return structuredClone(variant);
}

function checkBalance(request,variant) {
  const {balance:report,geometry:g}=variant;
  const buildings=new Map(request.model.buildings.map(b=>[b.id,b]));
  requireValid(Array.isArray(report?.buildings) && report.buildings.length===buildings.size &&
    area(report.siteAreaM2) && report.siteAreaM2>0 &&
    area(report.projectionRatio) && area(report.floorAreaRatio) &&
    ["modelled","estimated"].includes(report.geometryStatus) &&
    (report.units===null || count(report.units)));
  const conflicts=new Set();
  for (const c of variant.checks.filter(c=>c.code==="BUILDINGS_OVERLAP")) {
    requireValid(c.status==="failed" && c.objectId!==c.otherId &&
      [c.objectId,c.otherId].every(key=>buildings.get(key)?.parts.some(p=>p.levelIds.includes(c.levelId))));
    conflicts.add(c.objectId);
    conflicts.add(c.otherId);
  }
  const floorTotals=new Map(g.sections.map(s=>[s.levelId,0]));
  let total=0, units=0, unknown=false, sampled=false;
  for (const row of report.buildings) {
    const b=buildings.get(row.id);
    requireValid(b && b.use===row.use && row.basis===(b.basis??"outline") &&
      row.axisWallMm===(b.axisWallMm??0) && area(row.totalFloorAreaM2) &&
      row.geometryStatus===(row.basis==="sampled"?"estimated":"modelled") &&
      Array.isArray(row.levelIds) && Array.isArray(row.floorAreasM2));
    buildings.delete(row.id);
    const used=new Set(b.parts.flatMap(p=>p.levelIds));
    const active=g.sections.filter(s=>used.has(s.levelId));
    requireValid(Array.isArray(row.projectionContours) && row.projectionContours.length &&
      row.projectionContours.every(polygon) && Array.isArray(row.sections) &&
      row.sections.length===active.length && row.sections.every((s,i)=>{
        const keys=b.parts.filter(p=>p.levelIds.includes(active[i].levelId)).map(p=>p.id).sort();
        return s.levelId===active[i].levelId && area(s.perimeterM) &&
          Array.isArray(s.contours) && s.contours.length && s.contours.every(polygon) &&
          Array.isArray(s.partIds) && s.partIds.length===keys.length &&
          [...s.partIds].sort().every((key,k)=>key===keys[k]);
      }));
    requireValid(area(row.projectionM2) && row.projectionM2<=g.projectionM2 &&
      row.projectionM2<=row.totalFloorAreaM2 &&
      (report.buildings.length!==1 || row.projectionM2===g.projectionM2) &&
      row.groundContactM2===(used.has(g.sections[0].levelId)?row.floorAreasM2[0]:0) &&
      row.floorAreasM2.length===active.length && row.levelIds.length===active.length &&
      active.every((s,i)=>s.levelId===row.levelIds[i] && area(row.floorAreasM2[i]) &&
        row.floorAreasM2[i]<=s.areaM2 && row.floorAreasM2[i]<=row.projectionM2) &&
      Math.abs(row.floorAreasM2.reduce((a,b)=>a+b,0)-row.totalFloorAreaM2)<=(active.length+1)*1e-6);
    row.levelIds.forEach((key,i)=>floorTotals.set(key,floorTotals.get(key)+row.floorAreasM2[i]));
    requireValid(row.units===null || count(row.units));
    if (b.use==="house") requireValid(row.units===1 && (b.housing || row.unitStatus==="estimated"));
    if (b.housing?.unitIdsByLevel)
      requireValid(row.unitStatus==="declared" &&
        row.units===new Set(Object.values(b.housing.unitIdsByLevel).flat()).size);
    else if (b.use==="complex") {
      if (b.housing?.unitsPerLevel)
        requireValid(row.unitStatus==="estimated" && row.units===b.housing.unitsPerLevel*active.length);
      else if (b.housing?.templateCountsByLevel)
        requireValid(row.unitStatus==="estimated" &&
          row.units===Object.values(b.housing.templateCountsByLevel).reduce((a,v)=>a+v,0));
      else requireValid(row.unitStatus==="open" && row.units===null);
    } else if (b.use!=="house") requireValid(row.unitStatus==="notApplicable" && row.units===0);
    if (row.units===null) unknown=true;
    else units+=row.units;
    if (row.basis==="sampled") sampled=true;
    total+=row.totalFloorAreaM2;
  }
  const tolerance=(report.buildings.length+1)*1e-6;
  requireValid(report.geometryStatus===(sampled?"estimated":"modelled") &&
    (conflicts.size || (Math.abs(total-g.totalFloorAreaM2)<=tolerance &&
      g.sections.every(s=>Math.abs(floorTotals.get(s.levelId)-s.areaM2)<=tolerance))) &&
    report.units===(conflicts.size || unknown?null:units));
  const study=report.studyParking;
  requireValid(Array.isArray(study?.byUse) &&
    (study.spaces===null ? study.status==="open" : study.status==="estimated" && count(study.spaces)));
  const uses=new Set(request.model.buildings.map(b=>b.use));
  let spaces=0, open=false;
  for (const row of study.byUse) {
    const group=report.buildings.filter(b=>b.use===row.use);
    const housing=row.use==="house" || row.use==="complex";
    const missing=group.some(b=>conflicts.has(b.id) || b.units===null);
    const quantity=group.reduce((sum,b)=>sum+(housing?b.units:b.totalFloorAreaM2/100),0);
    requireValid(uses.delete(row.use) && row.rate===(request.parking.studyRates?.[row.use]??null) &&
      row.basis===(housing?"dwelling":"100m2") &&
      (missing ? row.quantity===null : area(row.quantity) && Math.abs(row.quantity-quantity)<=tolerance) &&
      (missing || row.rate===null ? row.spaces===null : count(row.spaces)));
    if (row.spaces===null) open=true;
    else spaces+=row.spaces;
  }
  requireValid(!uses.size && study.spaces===(open?null:spaces));
}

function createPreview(send, currentRevision) {
  let latest = 0;
  function invalidate() { latest++; }
  async function check(input) {
    const ticket = ++latest;
    const request = envelope(input);
    const stale = () => ticket !== latest || request.baseRevision !== currentRevision();
    if (stale()) return null;
    let response;
    try {
      response = await send(structuredClone(request));
    } catch (error) {
      if (stale()) return null;
      throw error;
    }
    if (stale()) return null;
    if (response?.ok === false && response.schema === schema) {
      const error = Error(response.error?.message || "District-Prüfung fehlgeschlagen.");
      error.path = response.error?.path;
      error.code = response.error?.code;
      throw error;
    }
    return readVariant(request, response);
  }
  return {check, invalidate};
}

function readArchitecture(request,v){
  const cfg=request.search.architecture, a=v.architecture;
  if(!cfg){requireValid(!a);return;}
  const t=a?.totals, sun=a?.sun;
  const az=(cfg.sunAzimuthDeg??180)*Math.PI/180;
  const [nx,nz]=request.frame.northXZ, norm=Math.hypot(nx,nz);
  const fields=["floorM2","deepM2","narrowM2","notchM2","setbackM2","smallSetbackM2","overhangM2",
    "coreM2","bayM2","facadeM2","alignedM2","sunFacingM2"];
  requireValid(a?.focus===(cfg.focus??"layout") && a.buildings?.length===v.model.buildings.length &&
    sun?.altitudeDeg===(cfg.sunAltitudeDeg??35) && sun?.azimuthDeg===(cfg.sunAzimuthDeg??180) &&
    Math.abs(sun.directionXZ[0]-(nx*Math.cos(az)+nz*Math.sin(az))/norm)<1e-8 &&
    Math.abs(sun.directionXZ[1]-(nz*Math.cos(az)-nx*Math.sin(az))/norm)<1e-8 &&
    Array.isArray(sun.shadow) && sun.shadow.every(polygon) &&
    Array.isArray(sun.missingHeights) && sun.missingHeights.every(id) &&
    t && fields.every(k=>area(t[k])) && [t.deepPct,t.narrowPct,t.gridPct,t.bayPct].every(n=>area(n)&&n<=100) &&
    Math.abs(t.floorM2-v.geometry.totalFloorAreaM2)<.0001 &&
    [t.sunlitM2,t.exposedM2,t.shadowM2].every(area) && t.exposedM2<=v.balance.siteAreaM2+.0001 &&
    Math.abs(t.sunlitM2+t.shadowM2-t.exposedM2)<.0001 &&
    Math.abs(t.gridPct*t.facadeM2/100-t.alignedM2)<.0001+t.facadeM2*1e-7 &&
    ["bay","deep","narrow"].every(k=>Math.abs(t[k+"Pct"]*t.floorM2/100-t[k+"M2"])<.0001+t.floorM2*1e-7));
  const buildings=new Map(v.balance.buildings.map(b=>[b.id,b]));
  let cores=0,open=0,bays=0;
  for(const row of a.buildings){
    const measured=buildings.get(row.buildingId), m=row.metrics, d=row.dimensions;
    requireValid(measured && buildings.delete(row.buildingId) && row.use===measured.use &&
      d && ["housing","office","education","hall"].includes(d.profile) &&
      ["lifts","depthMm","moduleMm","minBayMm","minSetbackMm","lobbyMm","sampleDepthMm"].every(k=>
        count(d[k]) && (cfg[k]==null || cfg[k]===d[k])) && d.moduleMm>0 &&
      (cfg.profile==null || cfg.profile==="auto" || cfg.profile===d.profile) &&
      fields.every(k=>area(m[k])) && Math.abs(m.floorM2-measured.totalFloorAreaM2)<.00001 &&
      Math.abs(["north","east","south","west"].reduce((s,k)=>s+row.orientationM2[k],0)-m.facadeM2)<.0001 &&
      m.bayM2+m.coreM2<=m.floorM2+.0001 && m.alignedM2<=m.facadeM2 &&
      Array.isArray(row.notes) && Array.isArray(row.bands) && Array.isArray(row.cores) && Array.isArray(row.missing));
    let next=0, n=0;
    for(const band of row.bands){
      requireValid(band.fromLevel===next && count(band.toLevel) && band.toLevel>=next &&
        Array.isArray(band.facades) && band.facades.length && band.facades.every(f=>
          [f.start,f.end].every(p=>p.length===2 && p.every(Number.isSafeInteger)) &&
          count(f.modules) && f.modules>0 && typeof f.aligned==="boolean" &&
          (f.moduleMm==null || v.quarter?.uses.some(u=>u.buildingIds.includes(row.buildingId) &&
            u.dimensions?.moduleMm===f.moduleMm)) &&
          Math.abs(Math.hypot(f.end[0]-f.start[0],f.end[1]-f.start[1])-f.modules*(f.moduleMm??d.moduleMm)-f.residualMm)<.001) &&
        ["deep","narrow","notches","setbacks","smallSetbacks","overhangs","bays"].every(k=>
          Array.isArray(band[k]) && band[k].every(polygon)));
      n+=(band.toLevel-next+1)*band.bays.length;
      next=band.toLevel+1;
    }
    requireValid(next===measured.levelIds.length && n===row.bayCount &&
      row.coreStatus===(next===1?"notNeeded":row.missing.length?"open":"proposed") &&
      (next===1 || row.missing.length || row.cores.some(k=>k.toLevel===next-1)));
    for(const k of row.cores)requireValid(count(k.toLevel) && k.toLevel>0 && k.toLevel<next &&
      k.levelIds.length===k.toLevel+1 && k.levelIds.every((key,i)=>measured.levelIds[i]===key) &&
      k.shafts.length===d.lifts && [k.footprint,k.stairs,k.lobby,...k.shafts].every(polygon) &&
      area(k.entryDistanceM));
    cores+=row.cores.length;
    open+=row.missing.length;
    bays+=n;
  }
  requireValid(!buildings.size && cores===t.coreCount && open===t.openCores && (!cfg.requireCore || !open) &&
    bays===t.bayCount && fields.every(k=>Math.abs(a.buildings.reduce((n,b)=>n+b.metrics[k],0)-t[k])<.0001));
}


function checkComparison(request,v){
  const c=v.objectives.comparison, cfg=request.search.composition??{};
  const diff=request.program.map(p=>{
    const total=v.placements.filter(o=>o.programId===p.id).reduce((s,o)=>
      s+v.balance.buildings.find(b=>b.id===o.buildingId).totalFloorAreaM2,0);
    return Math.abs(total-p.targetFloorAreaM2)/p.targetFloorAreaM2*100;
  });
  const wall=v.geometry.sections.reduce((sum,s)=>sum+s.perimeterM*(s.topMm-s.elevationMm)/1000,0);
  const edges=v.geometry.sections.reduce((sum,s)=>sum+s.perimeterM,0);
  const total=v.geometry.totalFloorAreaM2;
  requireValid(c?.priority===(cfg.priority??"area") && Math.abs(c.tolerancePct-(cfg.tolerancePct??2))<1e-6 &&
    c.withinTolerance===(c.errorPct<=c.tolerancePct) && c.facadeDepthMm===(cfg.facadeDepthMm??6000) &&
    [c.errorPct,c.sumErrorPct,c.nearFacadeM2,c.nearFacadePct,c.facadeM2,c.courtFacadeM2,c.edgeLengthM,
     c.clearM2,c.largestClearM2,c.openCourtM2,c.largestCourtM2].every(area) &&
    Math.abs(c.errorPct-Math.max(...diff))<.000001+v.placements.length*.0001/Math.min(...request.program.map(p=>p.targetFloorAreaM2)) &&
    c.sumErrorPct>=c.errorPct && Math.abs(wall-c.facadeM2)<.001 && Math.abs(edges-c.edgeLengthM)<.001 &&
    c.courtFacadeM2<=c.facadeM2 && c.projectionM2===v.geometry.projectionM2 &&
    c.nearFacadeM2<=total+.00001 && c.nearFacadePct<=100 &&
    Math.abs(c.nearFacadeM2-total*c.nearFacadePct/100)<.00001+total*1e-8 &&
    c.largestClearM2<=c.clearM2 && c.clearM2<=v.objectives.unreservedSurfaceM2+.00001 &&
    c.largestCourtM2<=c.largestClearM2 && c.largestCourtM2<=c.openCourtM2 && c.openCourtM2<=c.clearM2 &&
    (v.reservation?area(c.basementOverlapM2) && area(c.basementOverlapPct) &&
      c.basementOverlapPct<=100 && c.basementOverlapM2<=c.projectionM2+.00001 &&
      Math.abs(c.basementOverlapPct*c.projectionM2/100-c.basementOverlapM2)<.00001+c.projectionM2*1e-8:
      c.basementOverlapM2===null && c.basementOverlapPct===null));
}

function checkGeneratedBlocks(request,program,p,b){
  const cfg=request.search.composition??{}, d=p.design, blocks=d.blocks, min=request.constraints?.minWingMm??6000;
  const gross=blocks.reduce((a,t)=>a+t.widthMm*t.depthMm*t.storeys/1e6,0);
  requireValid(request.search.families.includes("composition") &&
    (!program.families || program.families.includes("composition")) &&
    blocks.length>=(cfg.minBlocks??2) && blocks.length<=(cfg.maxBlocks??Math.max(5,cfg.minBlocks??2)) &&
    ["grow","move","resize"].includes(p.parameters.generation) &&
    count(p.parameters.attempt) && p.parameters.attempt>0 &&
    blocks.every(t=>id(t.id) && t.locked===false && t.axisDeg===0 && count(t.fromLevel) &&
      count(t.storeys) && t.storeys>0 && t.fromLevel+t.storeys<=d.storeys &&
      [t.xMm,t.zMm,t.widthMm,t.depthMm].every(Number.isFinite) &&
      Math.min(t.widthMm,t.depthMm)>=min-1e-5) &&
    Math.abs(gross-p.parameters.grossBlockAreaM2)<.00001 &&
    b.parts.every((o,i)=>o.source==="generated" && o.locked===(p.fixedEdge && i===0)));
  if(cfg.heights==="uniform")requireValid(blocks.every(t=>t.storeys===d.storeys));
  if(cfg.requireCube)requireValid(blocks.some(t=>{
    const height=Array.from({length:t.storeys},(_,i)=>request.constraints?.storeyHeightsMm?.[i+t.fromLevel]??
      request.constraints?.storeyHeightMm??3000).reduce((a,b)=>a+b,0);
    return t.widthMm===height && t.depthMm===height;
  }));
  const angle=d.axisDeg*Math.PI/180, cos=Math.cos(angle), sin=Math.sin(angle);
  for(const part of b.parts){
    for(const ring of [part.footprint.outer,...part.footprint.holes])for(const [x,z] of ring){
      const u=x-d.originMm[0], w=z-d.originMm[1];
      const a=u*cos+w*sin, h=w*cos-u*sin;
      requireValid(blocks.some(t=>Math.min(Math.abs(a-t.xMm),Math.abs(a-t.xMm-t.widthMm))<.72) &&
        blocks.some(t=>Math.min(Math.abs(h-t.zMm),Math.abs(h-t.zMm-t.depthMm))<.72));
    }
  }
}

// Validate a detached D2 result before it can replace the last usable plan.
function checkGarage(request,v){
  const cfg=request.parking.garage, g=v.garage;
  const {garages,ramps}=v.model;
  if(!cfg){
    requireValid(!g && !garages.length && !ramps.length);
    return;
  }
  const b=garages[0],r=ramps[0],s=g?.section,m=g?.metrics;
  const same=(a,b)=>Array.isArray(a) && Array.isArray(b) && a.length===b.length && a.every((x,i)=>x===b[i]);
  const line=edge=>Array.isArray(edge) && edge.length===2 && edge.every(pt=>pt.length===2 && pt.every(Number.isFinite));
  const floor=cfg.floorYMm??-3000, top=-(cfg.coverMm??250), base=floor-(cfg.baseMm??250);
  const soffit=top-(cfg.deckMm??300), clearance=cfg.clearanceMm??2100;
  requireValid(g && s && m && garages.length===1 && ramps.length===1 && id(g.levelId) && id(g.rampId) &&
    g.mode===(v.quarter?.garden?.garageFit?.selected?"manual":cfg.mode??"buildings") &&
    g.levelId===b.id && g.rampId===r.id && r.garageId===b.id &&
    g.accessId===v.access.id && (!cfg.accessId || cfg.accessId===g.accessId) &&
    r.accessId===g.accessId && same(r.endXZ,v.reservation.endXZ) &&
    v.reservation.modeledBasements===(v.underground?.levels.length??1) && v.reservation.areaEstimateSpaces===null &&
    (v.underground || v.parking.placedUnderground===0) && b.bayIds.length===0 &&
    b.floorYMm===floor && b.soffitYMm===soffit && soffit-floor>=clearance &&
    polygon(b.footprint) && b.deckOpenings.every(polygon) &&
    g.envelope.includeInQuantities===false && g.envelope.bottomYMm===base && g.envelope.topYMm===top &&
    JSON.stringify(g.envelope.footprint)===JSON.stringify(b.footprint) &&
    g.base.bottomYMm===base && g.base.topYMm===floor && polygon(g.base.footprint) &&
    g.deck.bottomYMm===soffit && g.deck.topYMm===top && g.deck.contours.every(polygon) &&
    g.walls.segments.every(line) && g.walls.openings.length && g.walls.openings.every(line) &&
    g.terrainOpenings.every(polygon) && g.terrainSurface.every(polygon) && g.interior.contours.every(polygon) &&
    g.aisle.yMm===floor && g.aisle.clearTopYMm===floor+clearance && polygon(g.aisle.footprint) && line(g.aisle.connectionXZ) &&
    g.aisle.widthMm===(cfg.aisleWidthMm??6000) && g.aisle.lengthMm===(cfg.landingMm??6000) &&
    [m.areaM2,m.deckM2,m.openingM2,m.remainingM2,g.envelope.volumeM3].every(area) &&
    m.areaM2===v.geometry.undergroundProjectionM2 && m.overlapM2===v.geometry.overlapM2 &&
    Math.abs(m.deckM2+m.openingM2-m.areaM2)<.000003 && m.remainingM2<=m.areaM2 &&
    m.clearHeightMm===soffit-floor && s.baseYMm===base && s.topYMm===top &&
    s.floorYMm===floor && s.soffitYMm===soffit && s.clearanceMm===clearance && r.clearanceMm===clearance &&
    s.lengthMm===v.reservation.lengthMm && s.lengthMm===(request.parking.rampLengthMm??20000) &&
    s.gradePct>0 && s.gradePct<=(cfg.maxGradePct??20)+1e-6 && s.landingMm===g.aisle.lengthMm);
  const a=s.stations, c=g.clearance;
  const validMesh=(mesh,topKey,baseKey)=>mesh.verticesMm.length===4*a.length &&
    a.every((t,i)=>[t.leftXZ,t.rightXZ,t.rightXZ,t.leftXZ].every(([x,z],k)=>
      same(mesh.verticesMm[4*i+k],[x,t[k<2?topKey:baseKey],z]))) &&
    mesh.faces.length===4*a.length-2 && mesh.faces.every(f=>f.length===4 && new Set(f).size===4 &&
      f.every(i=>count(i)&&i<mesh.verticesMm.length));
  const apron=cfg.apronMm??3000, ease=cfg.transitionMm??2000;
  const grade=100*(floor-v.access.yMm)/(s.lengthMm-apron-ease);
  const profile=[[0,0],...(apron?[[apron,0]]:[]),[apron+ease,grade],[s.lengthMm-ease,grade],[s.lengthMm,0]];
  requireValid(a.length>=4 && a[0].atMm===0 && a[0].yMm===v.access.yMm &&
    a.at(-1).atMm===s.lengthMm && a.at(-1).yMm===floor &&
    a.every((t,i)=>count(t.atMm) && (!i || t.atMm>a[i-1].atMm && t.yMm<=a[i-1].yMm) &&
      line([t.leftXZ,t.rightXZ]) && Number.isFinite(t.gradePct) && t.gradePct<=0 &&
      Math.abs(t.clearTopYMm-t.yMm-clearance)<.00001 && Math.abs(t.yMm-t.bottomYMm-(cfg.baseMm??250))<.00001) &&
    same(a.at(-1).leftXZ,g.aisle.connectionXZ[0]) && same(a.at(-1).rightXZ,g.aisle.connectionXZ[1]) &&
    validMesh(g.rampMesh,"yMm","bottomYMm") && validMesh(g.clearanceMesh,"clearTopYMm","yMm") &&
    r.profile.length===profile.length && r.profile.every((p,i)=>p.atMm===profile[i][0] &&
      Math.abs(p.gradePct-profile[i][1])<1e-8) && Math.abs(grade+s.gradePct)<1e-6 &&
    c.code==="RAMP_CLEARANCE" && c.objectId===r.id &&
    (c.status==="notApplicable" && !s.roofIntervalsMm.length || c.status==="passed" &&
      c.actualMm>=clearance && c.requiredMm===clearance && Math.abs(c.stationMm-s.roofIntervalsMm[0][0])<.001) &&
    v.checks.some(k=>k.code===c.code && k.objectId===c.objectId && k.status===c.status && k.actualMm===c.actualMm) &&
    g.cores.length===(v.architecture?.totals.coreCount??0) &&
    g.cores.every(k=>["reserved","open"].includes(k.status) && polygon(k.footprint) &&
      v.architecture?.buildings.some(b=>b.buildingId===k.buildingId && b.cores[k.coreIndex])));
}

function checkSurface(request,v){
  const cfg=request.parking.surface,s=v.surface;
  if(request.parking.demand){
    const d=v.demand;
    requireValid(d && d.required===null && d.municipalStatus==="unknown" && count(d.subtotal) &&
      (d.status==="study"?count(d.spaces) && d.spaces===d.subtotal:d.status==="incomplete" && d.spaces===null) &&
      d.items.length===request.parking.demand.items.length && d.items.every((item,i)=>
        item.programId===request.parking.demand.items[i].programId && area(item.raw)));
  }else requireValid(!v.demand);
  if(!cfg){requireValid(!s);return;}
  requireValid(s && ["study","blocked"].includes(s.status) && s.level==="surface" &&
    s.target===request.parking.target && s.accessId===(cfg.accessId??v.access.id) &&
    s.exitId===(cfg.exitId??s.accessId) && s.flow===(cfg.flow??"twoWay") &&
    s.profile.scope==="surfaceStudy" && s.profile.municipalStatus==="unknown" &&
    Array.isArray(s.bays) && s.bays.length===s.placed && s.placed<=240 &&
    s.verified===s.bays.filter(b=>b.verified).length && s.connected===s.bays.filter(b=>b.connected).length &&
    s.visitorCount===s.bays.filter(b=>b.visitor).length &&
    s.accessibleCount===s.bays.filter(b=>b.accessible && b.verified).length &&
    s.shortfall===Math.max(0,s.target-s.verified) && s.free.every(polygon) &&
    s.islands.length===(cfg.islands?.length??0) && s.islands.every(p=>id(p.id)&&polygon(p.footprint)));
  requireValid(s.alternatives.length<=24 && s.alternatives.every(row=>
    ["parallel","cross","spine","loop"].includes(row.pattern) && (cfg.angles??[45,60,90]).includes(row.angleDeg) &&
    count(row.placed) && count(row.verified) && row.verified<=row.placed && Number.isInteger(row.offsetMm) &&
    count(row.phaseMm) && area(row.pavedM2)) && (!s.placed || s.alternatives.some(row=>
      ["pattern","angleDeg","offsetMm","phaseMm","placed","verified","pavedM2"].every(k=>s[k]===row[k]))));
  checkNetwork(s,cfg,out=>request.site.access.find(a=>a.id===(out?s.exitId:s.accessId)));
}

function checkNetwork(s,cfg,getGate,level="surface",y=0,reachable=true){
  const point=p=>Array.isArray(p) && p.length===2 && p.every(Number.isSafeInteger);
  const line=p=>Array.isArray(p) && p.length>=2 && p.every(point);
  const lanes=new Set(s.lanes.map(l=>l.id)),edges=new Map(s.edges.map(e=>[e.id,e]));
  requireValid(edges.size===s.edges.length && lanes.size===s.lanes.length &&
    s.lanes.every(l=>id(l.id) && polygon(l.footprint) && line(l.axis) && l.widthMm===(cfg.aisleMm??6000) &&
      l.level===level && l.yMm===y && l.directions.length && l.directions.every(n=>n===1||n===-1)) &&
    s.edges.every(e=>id(e.id) && lanes.has(e.fromLane) && lanes.has(e.toLane) && line(e.axis) && count(e.lengthMm)));
  const same=(a,b)=>a[0]===b[0] && a[1]===b[1];
  const route=(p,b,out,transfer=false)=>{
    if(p===null)return true;
    if(!point(p.anchorXZ) || !point(p.atXZ) || !count(p.lengthMm) ||
       (!transfer && (!line(p.manoeuvre) || !same(p.atXZ,out?p.manoeuvre.at(-1):p.manoeuvre[0]))) ||
       !p.edgeIds.every(key=>edges.has(key)))return false;
    const gate=getGate(out);
    const path=p.edgeIds.map(key=>edges.get(key));
    const lane=s.lanes.find(l=>l.id===b.laneId);
    if(!gate || !lane?.directions.includes(p.sign))return false;
    const start=path[0]?.axis[0]??p.anchorXZ,end=path.at(-1)?.axis.at(-1)??p.anchorXZ;
    return same(p.anchorXZ,out?start:end) &&
      (out?end:start).every((x,i)=>Math.abs(x-(gate.from[i]+gate.to[i])/2)<=.5) &&
      path.every((e,i)=>!i || same(path[i-1].axis.at(-1),e.axis[0]) && path[i-1].toLane===e.fromLane) &&
      (!path.length || b.laneId===(out?path[0].fromLane:path.at(-1).toLane));
  };
  requireValid(new Set(s.bays.map(b=>b.id)).size===s.placed && s.bays.every(b=>
    id(b.id) && lanes.has(b.laneId) && polygon(b.footprint) && polygon(b.mouth) &&
    [45,60,90].includes(b.angleDeg) && b.angleDeg===s.angleDeg &&
    b.widthMm===(b.accessible?Math.max(3500,cfg.widthMm??2500):cfg.widthMm??2500) &&
    b.lengthMm===(cfg.lengthMm??5000) && route(b.inbound,b,false) && route(b.outbound,b,true) &&
    (!b.connected || same(b.inbound.manoeuvre.at(-1),b.outbound.manoeuvre[0])) &&
    b.connected===!!(reachable && b.inbound && b.outbound) && b.verified===!b.conflicts.length &&
    (!b.verified || b.connected && !b.dimensions.conflicts.length && b.widthMm>=b.dimensions.minWidthMm &&
      b.lengthMm>=5000 && b.dimensions.minAisleMm<=(cfg.aisleMm??6000)) &&
    (!b.visitor || b.verified)));
  return route;
}

function checkBasements(request,v){
  const cfg=request.parking.underground, study=v.underground;
  if(!cfg){requireValid(!study);return;}
  const garage=request.parking.garage, car=study.vehicle, layout=cfg.layout??{};
  const maximum=cfg.levels??request.parking.maxBasements, h=cfg.storeyHeightMm??3000;
  const n=study.levels.length, minimum=request.search.joint?.minBasements??maximum;
  requireValid(n>=minimum && n<=maximum);
  const same=(a,b)=>a?.length===b?.length && a.every((k,j)=>k===b[j]);
  const pose=([x,z],y)=>[x,y,z];
  requireValid(n>=1 && n<=4 && study.levels.length===n && study.links.length===n &&
    new Set(study.links.map(l=>l.id)).size===n && new Set(study.levels.map(l=>l.id)).size===n &&
    study.storeyHeightMm===h && car.heightMm===(cfg.vehicleHeightMm??1650) &&
    car.verticalMarginMm===(cfg.verticalMarginMm??100) && car.groundClearanceMm===(cfg.groundClearanceMm??160));
  let canEnter=true,canExit=true,route;
  for(const [i,s] of study.levels.entries()){
    const before=study.levels[i-1], l=study.links[i], spec=cfg.links?.find(c=>c.fromLevel===i);
    const floor=v.garage.section.floorYMm-i*h;
    requireValid(s.number===i+1 && s.id===(i?"ug"+(i+1):v.garage.levelId) &&
      s.floorYMm===floor && s.soffitYMm===(i?before.slab.bottomYMm:v.garage.section.soffitYMm) &&
      s.clearHeightMm===s.soffitYMm-floor && s.slab.topYMm===floor && s.slab.contours.every(polygon) &&
      s.slab.bottomYMm===floor-(garage.baseMm??250) && s.free.every(polygon) &&
      s.zones.every(z=>id(z.id) && polygon(z.footprint) && z.bottomYMm>=floor && z.topYMm===s.soffitYMm) &&
      s.arrival===l.id && id(l.id) && l.fromLevel===(before?.id??"street") && l.toLevel===s.id &&
      l.direction===(spec?.direction??"both") && l.down===(!l.conflicts.length && ["both","down"].includes(l.direction)) &&
      l.up===(!l.conflicts.length && ["both","up"].includes(l.direction)));
    if(l.kind==="none"){
      requireValid(i>0 && !l.up && !l.down && !l.axis.length && !l.inbound && !l.outbound);
    }else{
      requireValid(l.axis.length>1 && l.axis.every(p=>p.length===3 && p.every(Number.isSafeInteger)) &&
        same(l.axis.at(-1),pose(s.gateXZ,floor)) && (l.conflicts.length ||
        (l.probe.underbody.reserveMm>0 && (l.probe.roof===null || l.probe.roof.reserveMm>=0))));
      if(i){
        requireValid(["curve","straight"].includes(l.kind) && ["auto",l.kind].includes(spec?.kind??"auto") &&
          l.innerGradePct<=(garage.maxGradePct??20)+.00001 && l.widthMm>=l.minWidthMm &&
          polygon(l.footprint) && before.slab.openingM2>0 && l.mesh.verticesMm.length===4*l.axis.length &&
          l.mesh.faces.every(f=>f.length===4 && f.every(j=>count(j) && j<l.mesh.verticesMm.length)) &&
          l.inbound.sign===-1 && l.outbound.sign===1 && same(l.inbound.atXZ,l.outbound.atXZ) &&
          same(l.axis[0],pose(l.inbound.atXZ,before.floorYMm)) &&
          route(l.inbound,l,false,true) && route(l.outbound,l,true,true));
      }else requireValid(l.kind==="entry" && l.id===v.garage.rampId && same(s.gateXZ,v.reservation.endXZ));
    }
    canEnter=canEnter && l.down && !!s.lanes.length;
    canExit=canExit && l.up && !!s.lanes.length;
    const next=study.links[i+1],selected=s.comparisons.filter(r=>r.chosen);
    requireValid(s.comparisons.length<=4 && s.comparisons.every(r=>[r.upper,r.lower].every(count) &&
      r.total===r.upper+r.lower && area(r.pavedM2)) && (!s.comparisons.length ||
      selected.length===1 && selected[0].kind===next.kind && selected[0].upper===s.verified &&
      same(selected[0].headXZ,next.inbound.atXZ) && (i+2<n || selected[0].lower===study.levels[i+1].verified)));
    requireValid(s.canEnter===canEnter && s.canExit===canExit && s.placed===s.bays.length && s.placed<=240 &&
      s.verified===s.bays.filter(b=>b.verified).length && s.connected===s.bays.filter(b=>b.connected).length &&
      s.visitorCount===s.bays.filter(b=>b.visitor).length && s.accessibleCount===s.bays.filter(b=>b.verified&&b.accessible).length &&
      s.bays.every(b=>b.level===s.id && b.id.startsWith(s.id+"-bay-") &&
        (canEnter || b.conflicts.includes("TG_NO_IN")) && (canExit || b.conflicts.includes("TG_NO_OUT"))));
    route=checkNetwork(s,{aisleMm:garage.aisleWidthMm,...layout},()=>({from:s.gateXZ,to:s.gateXZ}),
      s.id,floor,canEnter && canExit);
  }
  const t=study.totals;
  requireValid(["placed","connected","verified","visitorCount","accessibleCount"].every(k=>
    t[k]===study.levels.reduce((sum,s)=>sum+s[k],0)) &&
    t.placed===v.parking.placedUnderground && t.verified===v.parking.verifiedUnderground &&
    t.surfaceVerified===(v.surface?.verified??0) && t.combinedVerified===t.surfaceVerified+t.verified &&
    t.target===request.parking.target && t.shortfall===Math.max(0,t.target-t.combinedVerified));
}

// The check adapter above deliberately remains limited to one concrete model.
function checkQuarter(request,v){
  const cfg=request.search.quarter,q=v.quarter;
  if(!cfg){requireValid(!q);return;}
  const near=(a,b)=>Math.abs(a-b)<.00002;
  const ringArea=r=>Math.abs(r.reduce((s,[x,y],i)=>s+x*r[(i+1)%r.length][1]-y*r[(i+1)%r.length][0],0))/2e6;
  const measure=p=>ringArea(p.outer)-p.holes.reduce((n,h)=>n+ringArea(h),0);
  const canonical=r=>{
    const n=r.findIndex(([x,z])=>r.every(([a,b])=>x<a || x===a && z<=b));
    return JSON.stringify([...r.slice(n),...r.slice(0,n)]);
  };
  const shapeKey=p=>JSON.stringify([canonical(p.outer),...p.holes.map(canonical).sort()]);
  const point=p=>Array.isArray(p) && p.length===2 && p.every(Number.isSafeInteger);
  const bayIds=new Set(),parts=new Set(v.model.buildings.flatMap(b=>b.parts.map(p=>p.id)));
  for(const s of [v.surface,...(v.underground?.levels??[])])for(const b of s?.bays??[])
    if(b.verified)bayIds.add((b.level??"surface")+"/"+b.id);
  const m=v.joint.metrics,p=q.parking;
  requireValid(q.uses.length===cfg.uses.length && q.outdoor.length===cfg.outdoor.length &&
    p.verified===bayIds.size && p.verified===m.verified);
  const floors=v.geometry.floorAreasM2.map(()=>0);
  let total=0,assigned=0;
  q.uses.forEach((u,i)=>{
    const original=cfg.uses[i],program=request.program.find(x=>x.id===u.programId);
    const buildings=v.placements.filter(b=>b.programId===program.id).map(b=>b.buildingId);
    const actual=v.model.buildings.filter(b=>buildings.includes(b.id)).flatMap(b=>b.parts.filter((a,j)=>
      !original.parts || original.parts.includes(["podium","towerA","towerB"][j])).map(a=>a.id));
    const walks=v.walks.filter(w=>buildings.includes(w.buildingId));
    const n=u.assigned.length;
    requireValid(u.id===original.id && u.name===original.name.trim() && u.use===original.use &&
      original.programId===u.programId && u.targetM2===(original.targetM2??program.targetFloorAreaM2) &&
      u.existing===(original.existing??false) && buildings.join()===u.buildingIds.join() &&
      actual.length===u.partIds.length && u.partIds.every(id=>actual.includes(id) && parts.delete(id)) &&
      u.markers.length && u.markers.every(t=>point(t.atXZ) && count(t.topMm)) &&
      u.entrances.length===walks.length && u.entrances.every((e,k)=>e.walkId===walks[k].id &&
        e.buildingId===walks[k].buildingId && e.atXZ.join()===walks[k].axis.at(-1).join()) &&
      u.floorAreasM2.length===floors.length && u.floorAreasM2.every(area) &&
      Math.abs(u.actualM2-u.floorAreasM2.reduce((a,b)=>a+b,0))<=(floors.length+1)*1e-6 &&
      near(u.differenceM2,u.actualM2-u.targetM2) &&
      (original.parking.category?original.parking.category===u.basis.category &&
        Object.entries(original.parking.quantities).every(([k,n])=>n===u.basis.quantities[k]):u.basis.category==="project") &&
      count(u.demand) && u.demand===u.basis.rounded && u.demand===(original.parking.spaces??u.basis.rounded) &&
      u.assigned.every(k=>bayIds.delete(k.level+"/"+k.bayId)) && n<=u.demand &&
      u.surface===u.assigned.filter(k=>k.level==="surface").length && u.underground===n-u.surface &&
      u.shortfall===u.demand-n);
    u.floorAreasM2.forEach((a,i)=>floors[i]+=a);
    total+=u.demand;assigned+=n;
  });
  requireValid(!parts.size && floors.every((n,i)=>near(n,v.geometry.floorAreasM2[i])) &&
    total===p.demand && total<=request.parking.target && assigned===p.assigned &&
    assigned===Math.min(total,m.verified) && p.reserve===bayIds.size && p.shortfall===total-assigned);
  let allocated=0,missing=0,distance=0;
  q.outdoor.forEach((z,i)=>{
    const src=cfg.outdoor[i];
    const w=src.widthMm,d=src.depthMm;
    const trim=src.form==="L"?Math.floor(w/2)*Math.floor(d/2):
      src.form==="chamfer"?2*Math.floor(Math.min(w,d)/4)**2:0;
    requireValid(z.id===src.id && z.kind===src.kind && z.locked===!!src.footprint &&
      z.useIds.join()===src.useIds.join() && z.required===(src.required??true) &&
      z.groundOnly===(src.groundOnly??false) && area(z.requestedM2) && area(z.areaM2) &&
      (z.form??"rectangle")===(src.form??"rectangle") &&
      near(z.requestedM2,z.locked?measure(src.footprint):(w*d-trim)/1e6) &&
      area(z.deckM2) && z.deckM2<=z.areaM2 && (!z.groundOnly || !z.deckM2));
    if(z.status==="placed"){
      const buildings=new Set(q.uses.filter(u=>z.useIds.includes(u.id)).flatMap(u=>u.buildingIds));
      requireValid(point(z.atXZ) && polygon(z.footprint) && z.areaM2===z.requestedM2 &&
        near(z.areaM2,measure(z.footprint)) && (!z.locked || shapeKey(z.footprint)===shapeKey(src.footprint)) &&
        z.links.every(l=>buildings.delete(l.buildingId) &&
          v.walks.some(w=>w.id===l.walkId && l.buildingId===w.buildingId && w.widthMm===l.widthMm) &&
          l.axis.length>=2 && l.axis.every(point) && polygon(l.footprint) &&
          count(l.lengthMm) && count(l.fromEntranceMm) && l.fromEntranceMm>=l.lengthMm &&
          l.fromEntranceMm<=(src.maxWalkMm??1000000)) && !buildings.size);
      distance+=z.links.reduce((s,l)=>s+l.fromEntranceMm,0);
    }else requireValid(["noSpace","noPath"].includes(z.status) && !z.required && !z.areaM2 &&
      !z.footprint && !z.links.length);
    allocated+=z.areaM2;missing+=z.requestedM2-z.areaM2;
  });
  requireValid(near(q.allocatedM2,allocated) && area(q.remainingM2) &&
    near(q.remainingM2+allocated,v.joint.landscape.openM2) && near(m.missingOutdoorM2,missing) &&
    near(m.outdoorWalkM,distance/1000));
  const c=cfg.garden,g=q.garden;
  requireValid(!!c===!!g);
  if(!c)return;
  const {green,network:n,trees,court,garageFit:fit}=g;
  const ids=new Set(v.walks.map(w=>w.id));
  requireValid(g.requestedTrees===(c.trees??0) && trees.length<=g.requestedTrees &&
    g.crownMm===(c.crownMm??5000) && g.rootMm===(c.rootMm??3000) &&
    trees.length+m.missingTrees===g.requestedTrees && (!c.requireTrees || !m.missingTrees) &&
    trees.every((t,i)=>point(t.atXZ) && typeof t.inGreen==="boolean" && count(t.soilClearMm) &&
      count(t.clearMm) && 2*t.soilClearMm+1>=g.rootMm && 2*t.clearMm+1>=g.crownMm &&
      trees.slice(0,i).every(u=>Math.hypot(u.atXZ[0]-t.atXZ[0],u.atXZ[1]-t.atXZ[1])+.00001>=Math.max(g.rootMm,g.crownMm))) &&
    green.widthMm===(c.greenWidthMm??4000) && green.minimumM2===(c.minGreenM2??0) &&
    green.contours.every(polygon) && green.areaM2===m.greenM2 && green.areaM2>=green.minimumM2 &&
    area(green.includedM2) && area(green.additionalM2) && near(green.areaM2,green.includedM2+green.additionalM2) &&
    area(g.remainingM2) && near(g.remainingM2+green.additionalM2,q.remainingM2) &&
    n.entrances===ids.size && n.branches===q.outdoor.reduce((s,z)=>s+z.links.length,0) &&
    n.groups.length===m.pathGroups && n.groups.every(s=>area(s.areaM2) && s.walkIds.every(id=>ids.delete(id))) && !ids.size &&
    area(n.sharedM2) && near(n.areaM2,v.objectives.walkAreaM2) && n.streetPoints.every(point) &&
    n.uniqueAxisM===m.networkM && n.uniqueAxisM<=n.routeM && area(n.routeM) &&
    !!court===!!c.court && !!fit===!!c.fitGarage);
  if(court){
    const yard=q.outdoor.find(z=>z.id===c.court.outdoorId),buildings=new Set(v.model.buildings.map(b=>b.id));
    const sides=new Set(["x+","x-","z+","z-"]);
    requireValid(yard?.footprint && yard.required && yard.id===court.outdoorId && court.automatic===!yard.locked &&
      court.minSides===(c.court.minSides??3) && court.sides>=court.minSides && court.sides===m.courtSides &&
      court.edges.length===court.sides && court.coveragePct===m.courtCoveragePct &&
      Math.abs(court.edges.reduce((s,e)=>s+e.coveragePct,0)/4-court.coveragePct)<.0011 &&
      court.edges.every(e=>sides.delete(e.side) && buildings.delete(e.buildingId) && e.coveragePct>=25 && e.coveragePct<=100));
  }
  if(fit){
    const src=c.fitGarage,b=fit.original,target=request.parking.target+fit.reserve;
    requireValid(fit.maxSurface===src.maxSurface && fit.reserve===(src.reserve??0) &&
      fit.minimumUnderground===Math.max(0,target-fit.maxSurface) && count(fit.selected) &&
      fit.trials.length<=(src.attempts??6) && fit.selected<=fit.trials.length &&
      polygon(fit.originalFootprint) && near(measure(fit.originalFootprint),b.areaM2) &&
      (request.parking.garage.mode!=="manual" || shapeKey(request.parking.garage.footprint)===shapeKey(fit.originalFootprint)) &&
      count(b.verified) && b.verified===b.surface+b.underground && area(fit.savedAreaM2) && area(fit.savedM3) &&
      near(b.areaM2-v.garage.metrics.areaM2,fit.savedAreaM2) && near(b.excavationM3-m.excavationM3,fit.savedM3) &&
      fit.trials.every(t=>area(t.areaM2) && (t.accepted?t.verified===t.surface+t.underground &&
        t.surface<=fit.maxSurface && t.verified>=target:!!t.reason)));
    const picked=fit.selected?fit.trials[fit.selected-1]:b;
    requireValid(picked.areaM2===v.garage.metrics.areaM2 && picked.verified===m.verified &&
      picked.surface===m.surface && picked.underground===m.underground && picked.excavationM3===m.excavationM3 &&
      (!fit.selected || (picked.accepted && !fit.unmet && !m.blockedLevels && fit.savedAreaM2>0)));
  }
}

function checkUrban(request,v){
  const c=request.search.quarter?.urban,u=v.urban;
  requireValid(Boolean(c)===Boolean(u));
  if(!c)return;
  const {costs:b,facades:s,exposure:e}=u,m=v.joint.metrics,q=v.quarter,a=c.costs;
  const near=(x,y,n=.00002)=>Number.isFinite(x) && Number.isFinite(y) && Math.abs(x-y)<n;
  const point=p=>Array.isArray(p) && p.length===2 && p.every(Number.isSafeInteger);
  const sum=arr=>arr.reduce((x,y)=>x+y,0);
  const land=v.joint.landscape.siteM2;
  const ids=new Set(v.model.buildings.map(b=>b.id));
  const uses=q.uses.filter(t=>!t.existing),outdoor=q.outdoor.filter(z=>z.footprint);
  requireValid(near(u.coveragePct,100*(m.projectionM2+v.joint.landscape.areasM2.existing)/land) &&
    near(u.floorRatio,m.floorM2/land) && u.floorRatio===m.floorRatio && u.coveragePct===m.coveragePct &&
    u.heightMm===v.model.levels.at(-1).topMm && m.heightMm===u.heightMm &&
    b.uses.length===uses.length && b.uses.every((r,i)=>{
      const t=uses[i],rate=a.byUse?.[t.id]??a;
      return t.id===r.useId && r.grossM2===t.actualM2 && r.efficiencyPct===rate.efficiencyPct &&
        r.rate===rate.buildingM2 && near(r.usableM2,r.grossM2*r.efficiencyPct/100) && near(r.eur,r.grossM2*r.rate,.0051);
    }));
  const green=sum(outdoor.filter(z=>z.kind==="green").map(z=>z.areaM2));
  const qty={landM2:land,basementM2:(v.garage?.metrics.areaM2??0)*m.basements,excavationM3:m.excavationM3,
    pavingM2:m.pavingM2+q.allocatedM2-green,greenM2:green+(q.garden?.green.additionalM2??0),tree:q.garden?.trees.length??0};
  requireValid(Object.keys(b.items).length===6 && Object.entries(qty).every(([k,n])=>{
    const r=b.items[k];return near(r.quantity,n) && r.rate===a[k] && near(r.eur,r.quantity*r.rate,.0051);
  }));
  const build=sum(b.uses.map(t=>t.eur))+sum(Object.keys(qty).filter(k=>k!=="landM2").map(k=>b.items[k].eur));
  requireValid(near(build,b.constructionEur,.001) && b.contingencyPct===(a.contingencyPct??0) &&
    near(b.contingencyEur,build*b.contingencyPct/100,.0051) && near(b.totalEur,build+b.contingencyEur+b.items.landM2.eur,.001) &&
    b.totalEur===m.estimatedEur && near(b.newGrossM2,sum(b.uses.map(t=>t.grossM2))) &&
    b.usableM2===m.netM2 && near(b.usableM2,sum(b.uses.map(t=>t.usableM2))) &&
    near(b.eurPerUsableM2,b.totalEur/b.usableM2,.0051) && m.eurPerUsableM2===b.eurPerUsableM2 &&
    b.budgetEur===(c.limits?.budgetEur??0) && (!b.budgetEur || b.totalEur<=b.budgetEur));
  requireValid(s.samples.length>0 && s.samples.length<=240 && s.positions===v.joint.landscape.sun.samples.length &&
    s.reachMm===(c.sightMm??25000) && s.samples.every(t=>ids.has(t.buildingId) && point(t.atXZ) && count(t.yMm) &&
      count(t.sunCount) && t.sunCount<=s.positions && typeof t.facing==="boolean" &&
      (t.facing?point(t.endXZ) && t.buildingId!==t.oppositeId && (t.oppositeId===null || ids.has(t.oppositeId)):t.endXZ===null)) &&
    near(s.facingPct,100*s.samples.filter(t=>t.facing).length/s.samples.length) &&
    near(s.directSunPct,100*sum(s.samples.map(t=>t.sunCount))/s.positions/s.samples.length) &&
    m.facingPct===s.facingPct && m.facadeSunPct===s.directSunPct && m.outdoorSunPct===e.meanPct &&
    e.areas.length===(outdoor.length||1) && e.areas.every((t,i)=>t.outdoorId===(outdoor[i]?.id??null) &&
      near(t.areaM2,outdoor[i]?.areaM2??m.usableM2) && t.sunlitM2.length===s.positions &&
      t.sunlitM2.every(n=>area(n) && n<=t.areaM2+.00001)) &&
    near(e.meanSunlitM2,sum(e.areas.map(t=>sum(t.sunlitM2)))/s.positions) &&
    near(e.meanPct*sum(e.areas.map(t=>t.areaM2))/100,e.meanSunlitM2,1e-5+land*1e-8));
  const limits=c.limits??{};
  requireValid(m.floorRatio>=(limits.minFloorRatio??0) && m.coveragePct<=(limits.maxCoveragePct??100) &&
    m.facingPct<=(limits.maxFacingPct??100) && m.outdoorSunPct>=(limits.minSunPct??0) &&
    m.heightMm<=(limits.maxHeightMm??500000));
  const total=sum(Object.values(c.weights)),target=sum(uses.map(t=>t.targetM2*(a.byUse?.[t.id]??a).efficiencyPct/100))*
    (1+(request.search.joint.tolerancePct??request.search.composition?.tolerancePct??2)/100);
  const values={area:Math.min(100,100*b.usableM2/target),cost:100*a.referenceEurM2/(a.referenceEurM2+b.eurPerUsableM2),
    open:100*u.freeSoilM2/land,sun:(e.meanPct+s.directSunPct)/2,privacy:100-s.facingPct};
  requireValid(near(u.referenceUsableM2,target) && near(u.freeSoilM2,Math.max(0,m.naturalM2-
    sum(outdoor.filter(z=>z.kind!=="green").map(t=>t.areaM2-t.deckM2)))) &&
    Object.keys(u.objectives).length===5 && Object.entries(values).every(([k,x])=>{
      const t=u.objectives[k];return t.weight===c.weights[k] && near(t.points,x) && near(t.contribution,x*t.weight/total);
    }) && near(u.score,sum(Object.values(u.objectives).map(t=>t.contribution))) && m.urbanScore===u.score);
  const yards=c.courts?.outdoorIds??[];
  requireValid(u.courts.length===yards.length && u.courts.every((y,i)=>{
    const used=new Set(ids),sides=new Set(["x+","x-","z+","z-"]);
    return y.outdoorId===yards[i] && y.minSides===(c.courts.minSides??2) && y.sides>=y.minSides &&
      y.sides===y.edges.length && y.edges.every(p=>used.delete(p.buildingId) && sides.delete(p.side));
  }) && u.links.length===Math.max(0,yards.length-1) && u.links.every((l,i)=>l.fromId===yards[i] &&
    l.toId===yards[i+1] && polygon(l.footprint) && l.axis.length>=2 && l.axis.every(point) &&
    l.widthMm===(request.constraints?.pathWidthMm??1500) && count(l.lengthMm)) &&
    !!u.road===!!c.road && (!c.road || (u.road.accessId===c.road.accessId && polygon(u.road.footprint) &&
      u.road.widthMm===c.road.widthMm && u.road.depthMm<=c.road.depthMm && u.road.axes.length &&
      u.road.axes.every(a=>a.length===2 && a.every(point)) && u.road.areaM2<=v.joint.landscape.areasM2.aisles+.00001)));
}

function checkJoint(request,result){
  const cfg=request.search.joint,report=result.search.joint;
  if(!cfg){requireValid(!report && result.variants.every(v=>!v.joint));return;}
  const near=(a,b)=>Math.abs(a-b)<.00002;
  const records=report.trace.filter(r=>r.id),byId=new Map(records.map(r=>[r.id,r]));
  const positions=cfg.sunPositions??[{azimuthDeg:120,altitudeDeg:25},{azimuthDeg:180,altitudeDeg:45},{azimuthDeg:240,altitudeDeg:25}];
  const benefit=new Set(["floorM2","naturalM2","largestOpenM2","sunlitM2","verified","usableM2","bayPct",
    "courtSides","courtCoveragePct","greenM2","urbanScore","floorRatio","netM2","outdoorSunPct","facadeSunPct"]);
  const tol=cfg.tolerancePct??request.search.composition?.tolerancePct??2;
  requireValid(report.priority===(cfg.priority??"balanced") && report.tolerancePct===tol &&
    report.maxEvaluations===(cfg.maxEvaluations??10) && report.evaluated===report.trace.length &&
    report.evaluated<=report.maxEvaluations && byId.size===records.length &&
    report.feasible===records.filter(r=>!r.failures.length).length &&
    report.pareto===records.filter(r=>["returned","size","similar","limit"].includes(r.status)).length &&
    report.feasible>=report.pareto && report.refined<=report.evaluated &&
    records.filter(r=>r.status==="returned").length===result.variants.length);
  const winner=result.variants[0]?.joint.metrics;
  for(const [i,v] of result.variants.entries()){
    const j=v.joint,m=j.metrics,r=byId.get(v.id),l=j.landscape,a=l.areasM2,sun=l.sun;
    const levels=v.underground?.levels??[];
    if(v.surface && v.underground && request.parking.surface.priority==="target"){
      requireValid(v.surface.residualTarget===Math.max(0,request.parking.target-m.underground));
      if(v.surface.placed)requireValid(count(v.surface.untrimmedVerified) &&
        v.surface.untrimmedVerified>=m.surface && v.surface.untrimmedVerified<=240);
      if(v.surface.omitted)requireValid(!v.surface.residualTarget && !request.parking.surface.visitors &&
        !request.parking.surface.accessible && !v.surface.placed && !v.surface.lanes.length && !v.surface.pavedM2);
    }else requireValid(v.surface?.residualTarget==null && !v.surface?.omitted);
    const base=levels.at(-1)?.slab.bottomYMm??v.garage?.base.bottomYMm??0;
    requireValid(j.rank===i+1 && r?.status==="returned" && !r.failures.length &&
      r.family===v.family && r.lots===v.lots.length &&
      report.criteria.every(k=>area(m[k])) && Object.keys(m).every(k=>
        area(m[k]) && m[k]===r.metrics[k] && near(j.delta[k],m[k]-winner[k])) &&
      j.decisive===(report.criteria.find(k=>j.delta[k])??null) &&
      near(m.floorM2,v.geometry.totalFloorAreaM2) && near(m.projectionM2,v.geometry.projectionM2) &&
      near(m.errorPct,v.quarter?Math.max(...v.quarter.uses.map(u=>100*Math.abs(u.differenceM2)/u.targetM2)):
        100*v.objectives.maxRelativeError) && near(m.excessPct,Math.max(0,m.errorPct-tol)) &&
      m.walkM===v.objectives.walkLengthM && m.surface===(v.surface?.verified??0) &&
      m.underground===v.parking.verifiedUnderground && m.verified===m.surface+m.underground &&
      m.shortfall===Math.max(0,request.parking.target-m.verified) &&
      m.basements===(v.reservation?.modeledBasements??0) &&
      m.garageOpenCores===(v.garage?.cores.filter(c=>c.status==="open").length??0) &&
      m.openCores===(v.architecture?.totals.openCores??0)+m.garageOpenCores &&
      m.blockedLevels===levels.filter(s=>!s.canEnter || !s.canExit).length &&
      near(m.excavationM3,-base*(v.garage?.metrics.areaM2??0)/1000));
    if(i){
      const prev=result.variants[i-1].joint.metrics;
      const k=report.criteria.find(key=>m[key]!==prev[key]);
      requireValid(!k || (benefit.has(k)?m[k]<prev[k]:m[k]>prev[k]));
    }
    if(j.change){
      const c=j.change,ref=byId.get(c.parentId);
      requireValid(ref && v.placements.some(p=>p.buildingId===c.buildingId && !p.fixedEdge && !p.pinned) &&
        (["core","walk","sun","parking","underground","open"].includes(c.trigger) ||
          (v.urban && ["raise","lower"].includes(c.trigger) && c.toStoreys===v.placements.find(p=>p.buildingId===c.buildingId)?.storeys &&
           c.toStoreys-c.fromStoreys===(c.trigger==="raise"?1:-1))) &&
        Number.isSafeInteger(c.dxMm) && Number.isSafeInteger(c.dzMm) &&
        Object.keys(m).every(k=>near(c.delta[k],m[k]-ref.metrics[k])));
    }
    requireValid(near(l.siteM2,v.balance.siteAreaM2) && Object.values(a).every(area) &&
      near(Object.values(a).reduce((x,y)=>x+y,0),l.siteM2) && near(a.natural+a.deck,l.openM2) &&
      near(m.pavingM2,a.walk+a.ramp+a.aisles+a.bays) && near(m.naturalM2,a.natural) && near(m.deckM2,a.deck) &&
      l.usableWidthMm===(cfg.usableWidthMm??4000) && l.largestUsableM2<=l.usableM2+.00001 &&
      m.largestOpenM2===l.largestUsableM2 && m.usableM2===l.usableM2 && l.usableM2<=l.openM2+.00001 &&
      ["natural","deck","usable","largest","islands"].every(k=>l.contours[k].every(polygon)) &&
      sun.samples.length===positions.length && sun.samples.every((s,k)=>s.shadow.every(polygon) &&
        s.azimuthDeg===positions[k].azimuthDeg%360 && s.altitudeDeg===positions[k].altitudeDeg &&
        area(s.sunlitM2) && area(s.shadedM2) && near(s.sunlitM2+s.shadedM2,l.usableM2)) &&
      near(sun.meanSunlitM2,sun.samples.reduce((a,s)=>a+s.sunlitM2,0)/positions.length) &&
      m.sunlitM2===sun.meanSunlitM2 && (!cfg.requireParking || !m.shortfall) &&
      (!cfg.requireProgram || !m.excessPct) && m.naturalM2>=(cfg.minNaturalM2??0) &&
      m.largestOpenM2>=(cfg.minOpenM2??0));
  }
}

function readSearch(request, result) {
  requireValid(request?.schema===schema && request.operation==="generate" &&
    result?.ok===true && result.schema===schema && result.operation==="generate" &&
    result.runId===request.runId && result.baseRevision===request.baseRevision &&
    result.frameId===request.frame.id && ["complete","budget"].includes(result.search?.status) &&
    result.search.seed===request.search.seed && result.search.maxCandidates===request.search.maxCandidates &&
    count(result.search.tested) && result.search.tested<=request.search.maxCandidates &&
    Array.isArray(result.search.diagnostics) && Array.isArray(result.variants) &&
    result.variants.length<=request.search.maxVariants);
  const seen=new Set();
  const automatic=request.search.families.includes("composition");
  if(request.search.architecture){
    const report=result.search.architecture;
    requireValid(report?.focus===(request.search.architecture.focus??"layout") &&
      count(report.assessed) && report.assessed<=32 && report.assessed>=result.variants.length &&
      count(report.buildings) && report.buildings>=report.assessed && report.buildings<=96);
  }else requireValid(!result.search.architecture);
  if(automatic){
    const a=result.search.composition;
    requireValid(a && [a.tested,a.unique,a.refined,a.compared].every(count) &&
      a.refined<=a.unique && a.unique<=a.tested && a.tested<=result.search.tested &&
      a.compared+(result.search.joint?.evaluated??0)>=result.variants.length);
  }else requireValid(!result.search.composition);
  const {mode,pattern="auto"}=request.subdivision;
  const samePoint=(a,b)=>a?.length===2 && a[0]===b[0] && a[1]===b[1];
  if(request.constraints?.boundaryMm)
    requireValid(Array.isArray(result.search.buildable) && result.search.buildable.every(polygon));
  for (const v of result.variants) {
    const mixed=v.family==="mixed";
    requireValid(id(v.id) && !seen.has(v.id) && v.model?.id===v.id &&
      (mixed?request.search.mixFamilies===true:v.family==="composition" || request.search.families.includes(v.family)) &&
      !v.checks.some(c=>c.status==="failed"));
    seen.add(v.id);
    const q={...request,operation:"check",model:v.model};
    readVariant(q,{...result,operation:"check",variants:[v]},!!request.parking.underground);
    const keys=new Set(v.model.buildings.map(b=>b.id));
    const lots=new Map(v.lots.map(l=>[l.id,l]));
    const slots=new Set(keys), paths=new Map();
    const parts=v.model.buildings.flatMap(b=>b.parts);
    const levels=v.model.levels, rise=request.constraints?.storeyHeightMm??3000;
    requireValid(levels.every((l,i)=>l.elevationMm===(i?levels[i-1].topMm:0) &&
      l.topMm-l.elevationMm===(request.constraints?.storeyHeightsMm?.[i]??rise)) &&
      new Set(parts.map(p=>p.id)).size===parts.length);
    const volume=v.geometry.sections.reduce((sum,s)=>sum+s.areaM2*(s.topMm-s.elevationMm)/1000,0);
    requireValid(area(v.objectives.volumeM3) && Math.abs(v.objectives.volumeM3-volume)<.00001);
    for (const b of v.model.buildings) {
      for (const part of b.parts) {
        const start=levels.findIndex(l=>l.id===part.levelIds[0]);
        requireValid(start>=0 && id(part.id) && polygon(part.footprint) &&
          part.levelIds.every((key,i)=>levels[start+i]?.id===key));
        if (start===0) paths.set(part.id,b.id);
      }
    }
    requireValid(lots.size===v.lots.length && lots.size>0 && lots.size<=request.subdivision.maxLots &&
      (request.subdivision.mode==="optimize" || lots.size===request.subdivision.maxLots) &&
      v.lots.every(l=>id(l.id) && polygon(l.footprint) && area(l.areaM2) && l.buildingIds.length &&
        l.buildingIds.every(k=>keys.delete(k))) && !keys.size &&
      Math.abs(v.lots.reduce((a,l)=>a+l.areaM2,0)-v.balance.siteAreaM2)<=(lots.size+1)*1e-6);
    const lines=v.model.divisionLines;
    requireValid(Array.isArray(lines) && lines.length===lots.size-1 &&
      new Set(lines.map(l=>l.id)).size===lines.length);
    if (mode==="fixed") {
      requireValid(v.pattern==="fixed" && lines.every((l,i)=>{
        const fixed=request.subdivision.lines[i];
        return fixed.id===l.id && samePoint(l.from,fixed.from) && samePoint(l.to,fixed.to);
      }));
    } else {
      requireValid(lots.size===1 ? v.pattern==="undivided" && pattern!=="rows" :
        (v.pattern==="strips" || (v.pattern==="rows" && lots.size>=3)) &&
        (pattern==="auto" || pattern===v.pattern));
    }
    requireValid((new Set(v.placements.map(p=>p.family)).size>1)===mixed &&
      request.program.every(x=>{
        const list=v.placements.filter(p=>p.programId===x.id);
        const total=list.reduce((sum,p)=>sum+p.targetM2,0);
        const ordinals=new Set(list.map(p=>p.design?.repeat));
        return list.length && ordinals.size===list.length &&
          list.every(p=>count(p.design?.repeat) && p.design.repeat<list.length) &&
          (x.pins??[]).every(pin=>ordinals.has(pin.repeat)) &&
          Math.abs(total-x.targetFloorAreaM2)<=(list.length+1)*1e-6;
      }));
    for (const p of v.placements) {
      const b=v.model.buildings.find(o=>o.id===p.buildingId);
      const program=request.program.find(x=>x.id===p.programId);
      requireValid(b && program && b.use===program.use && slots.delete(p.buildingId) &&
        (mixed || p.family===v.family) && (p.family==="composition" || (request.search.families.includes(p.family) &&
        (!program.families || program.families.includes(p.family)))) &&
        lots.get(p.lotId)?.buildingIds.includes(p.buildingId) && area(p.targetM2) &&
        p.storeys>=program.storeys[0] && p.storeys<=program.storeys[1] &&
        new Set(b.parts.flatMap(o=>o.levelIds)).size===p.storeys);
      const bases=b.parts.filter(o=>paths.has(o.id));
      const d=p.design;
      const pin=program.pins?.find(o=>o.repeat===d.repeat);
      requireValid(d.family===p.family && d.storeys===p.storeys && p.pinned===Boolean(pin) &&
        Array.isArray(d.originMm) && d.originMm.length===2 && d.originMm.every(Number.isFinite) &&
        Number.isFinite(d.axisDeg));
      if(p.family==="composition"){
        const ids=new Set(d.blocks.map(o=>o.id));
        const groups=p.parameters.blockIdsByPart;
        const measured=v.balance.buildings.find(o=>o.id===p.buildingId);
        if(!pin)checkGeneratedBlocks(request,program,p,b);
        else requireValid(pin.family==="composition" && pin.storeys===d.storeys &&
          pin.axisDeg===d.axisDeg && samePoint(pin.originMm,d.originMm) &&
          d.blocks.length>0 && ids.size===d.blocks.length && d.blocks.length===pin.blocks.length &&
          p.parameters.blockCount===d.blocks.length && d.blocks.every((o,k)=>{
            const ref=pin.blocks[k];
            return id(o.id) && ["id","xMm","zMm","widthMm","depthMm","fromLevel","storeys"].every(key=>o[key]===ref[key]) &&
              o.locked===(ref.locked??false) && o.axisDeg===(ref.axisDeg??0);
          }) && b.parts.every(o=>o.locked && o.source==="manual"));
        requireValid(ids.size===d.blocks.length && p.parameters.blockCount===ids.size && bases.length>0 &&
          groups.length===b.parts.length && groups.every((keys,i)=>keys.length>0 && keys.every(key=>{
            const block=d.blocks.find(o=>o.id===key);
            return block && b.parts[i].levelIds.every(l=>levels.slice(block.fromLevel,block.fromLevel+block.storeys).some(x=>x.id===l));
          })) && d.blocks.every(o=>groups.some(keys=>keys.includes(o.id))) &&
          Math.abs(measured.totalFloorAreaM2-p.parameters.mergedFloorAreaM2)<.00001);
        continue;
      }
      requireValid(area(d.widthMm) && area(d.depthMm) &&
        typeof d.mirrored==="boolean" && count(d.variation) && d.variation<=2);
      if(pin) requireValid(b.parts.every(o=>o.locked) &&
        ["family","storeys","mirrored","variation","bridgeLevel"].every(k=>d[k]===pin[k]) &&
        ["widthMm","depthMm","axisDeg"].every(k=>Math.abs(d[k]-pin[k])<=1e-6) &&
        pin.originMm.every((n,i)=>Math.abs(n-d.originMm[i])<=1e-6));
      if(p.family==="towers"){
        const [podium,a,c]=b.parts;
        requireValid(request.search.quarter && b.parts.length===3 && bases.length===1 && podium===bases[0] &&
          podium.levelIds.length+a.levelIds.length===p.storeys &&
          a.levelIds[0]===levels[podium.levelIds.length].id && a.levelIds.join()===c.levelIds.join());
      }else if (p.family==="twins") {
        const bridge=b.parts.find(o=>!paths.has(o.id));
        requireValid(b.parts.length===3 && bases.length===2 && bases.every(o=>o.levelIds.length===p.storeys) &&
          d.bridgeLevel===(pin?.bridgeLevel??request.search.bridgeLevel??1) &&
          bridge.levelIds.length===1 && bridge.levelIds[0]===levels[d.bridgeLevel]?.id);
      } else {
        const stacked=["podium","offset"].includes(p.family);
        requireValid(bases.length===1 && (p.family==="terrace"?b.parts.length>=2:b.parts.length===(stacked?2:1)) &&
          b.parts.reduce((n,o)=>n+o.levelIds.length,0)===p.storeys);
      }
    }
    requireValid(!slots.size && v.walks.every(w=>paths.get(w.partId)===w.buildingId && paths.delete(w.partId) &&
      w.accessId===v.access.id && polygon(w.footprint) && w.lotIds.length && w.lotIds.every(k=>lots.has(k))) && !paths.size);
    const reserve=request.parking.reserveCorridor??(request.parking.allowUnderground && request.parking.target>0);
    requireValid(reserve ? v.reservation?.status===(request.parking.garage?"modeled":"estimated") && polygon(v.reservation.footprint) &&
      v.reservation.accessId===v.access.id : v.reservation===null);
    if(automatic)checkComparison(request,v);
    readArchitecture(request,v);
    checkGarage(request,v);
    checkSurface(request,v);
    checkBasements(request,v);
    checkQuarter(request,v);
    checkUrban(request,v);
  }
  checkJoint(request,result);
  return structuredClone(result);
}

const api = Object.freeze({schema, createPreview, readSearch});
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.VPDistrictPreview = api;
})(globalThis);
