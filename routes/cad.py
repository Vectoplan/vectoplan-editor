from __future__ import annotations

import json
import logging
import uuid
import re

from .access_context import EditorAccessError, access_error_response, require_project_access
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen  # nosec B310 - fixed configured service URL

from flask import Blueprint, Response, current_app, jsonify, request


LOGGER = logging.getLogger(__name__)

CAD_PROXY_PREFIX = "/editor/api/cad"
CAD_ROOF_CALCULATION_PATH = "/api/v1/cad/automation/roof/calculate"
MAX_REQUEST_BYTES = 2 * 1024 * 1024
MAX_RESPONSE_BYTES = 20 * 1024 * 1024

cad_bp = Blueprint("editor_cad", __name__, url_prefix=CAD_PROXY_PREFIX)


def _upstream_url(path: str = CAD_ROOF_CALCULATION_PATH) -> str:
    base_url = str(
        current_app.config.get(
            "VECTOPLAN_EDITOR_CAD_SERVICE_INTERNAL_URL",
            "http://vectoplan-cad:5000",
        )
        or ""
    ).strip()
    parsed = urlsplit(base_url)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("CAD service URL is invalid.")
    return urljoin(base_url.rstrip("/") + "/", path.lstrip("/"))


def _timeout_seconds() -> float:
    try:
        return max(
            1.0,
            min(
                120.0,
                float(current_app.config.get("VECTOPLAN_EDITOR_CAD_AUTOMATION_TIMEOUT_SECONDS", 30.0)),
            ),
        )
    except (TypeError, ValueError):
        return 30.0


def _read_limited(response: Any) -> bytes:
    payload = response.read(MAX_RESPONSE_BYTES + 1)
    if len(payload) > MAX_RESPONSE_BYTES:
        raise ValueError("CAD response exceeds the configured size limit.")
    return payload


def _proxy_response(payload: bytes, status: int, content_type: str | None) -> Response:
    return Response(payload, status=status, content_type=content_type or "application/json")


@cad_bp.post("/automation/plan/variants")
def automatic_plan_variants():
    """Forward only geometry and design parameters to the internal solver."""
    from urllib.request import Request, urlopen
    from urllib.error import HTTPError
    from flask import Response
    if not request.is_json or not request.content_length or request.content_length > 98304:
        return jsonify(ok=False, message="Ungültige oder zu große Anfrage."), 413
    url = "http://vectoplan-automatic-plan:5000/api/v1/variants"
    req = Request(url, method="POST", data=request.get_data(), headers={"Content-Type": "application/json"})
    try:
        try:
            upstream = urlopen(req, timeout=12)  # nosec B310 - fixed internal endpoint
        except HTTPError as exc:
            if exc.code not in (400, 413, 422, 429):
                raise
            upstream = exc
        with upstream:
            data = upstream.read(4194305)
            if len(data) <= 4194304 and upstream.headers.get_content_type() == "application/json":
                return Response(data, status=upstream.code, mimetype="application/json", headers={"Cache-Control": "no-store"})
    except OSError:
        pass
    return jsonify(ok=False, message="Grundrissdienst derzeit nicht erreichbar."), 503


def number_slab(options):
    mm = options.get("slab", 200)
    if type(mm) is not int or not 100 <= mm <= 400:
        raise ValueError
    return mm


def _plan_options(plan, ring):
    if (not isinstance(plan, dict) or plan.get("schema") != "vp-floor/1" or not isinstance(plan.get("options"), dict)
            or not isinstance(ring, list) or not 3 <= len(ring) <= 128):
        raise ValueError
    def point(v):
        return isinstance(v, list) and len(v) == 2 and all(type(n) in (float, int) and abs(n) <= 1e10 for n in v)
    if not all(map(point, ring)):
        raise ValueError
    x, z = ring[0]
    points = plan["outline"]["points"]
    if len(points) != len(ring) or not all(map(point, points)):
        raise ValueError
    if not all(any(abs(a-x-u)<.1 and abs(b-z-v)<.1 for u,v in points) for a,b in ring):
        raise ValueError
    if not all(isinstance(plan[k], list) and len(plan[k]) <= 720 for k in ("walls","windows","doors","units","cores")):
        raise ValueError
    options = plan["options"]
    count, rise = options["count"], options["rise"]
    if (type(count) is not int or type(rise) is not int or not 1 <= count <= 120
            or not 2200 <= rise <= 8000 or count*(rise+number_slab(options)) > 120000):
        raise ValueError
    return options


def _link_plan_storeys(model):
    """Reuse project storeys by position above the base, without changing user elevations."""
    building = model.get("building") or {}
    floors = building.get("storeys") or []
    if not floors:
        return
    by_id = {s["id"]: s for s in floors}
    used = {row.get("storey") for row in model.get("bodies", [])}
    used.update(g.get("storey") for g in model.get("emptyGroups", []))
    used.update(g.get("storey") for g in model.get("linework", []))
    used.update(row[0] for row in model.get("cuts", []))
    used.add(building.get("activeStoreyId"))
    tops, placed = {}, set()
    for row in model.get("bodies", []):
        body = row.get("body") or {}
        spec = body.get("storeys")
        base = by_id.get(row.get("storey"))
        if not (body.get("automatic") or body.get("path_mm") or body.get("mass")) or not spec or not base:
            continue
        if not 1 <= spec["count"] <= 120:
            raise ValueError
        elevations = [0]
        plan = body.get("automatic") or {}
        if body.get("mass") and body.get("mesh_mm"):
            elevations = [i * spec["rise"] for i in range(spec["count"] + 1)]
        if plan.get("options") and not body.get("mesh_mm"):
            for i in range(spec["count"]):
                variant = next((v["value"] for v in plan.get("overrides", []) if i in v["levels"]), plan)
                slab = variant["options"].get("slab", 200)
                if type(slab) is not int or not 100 <= slab <= 1000:
                    raise ValueError
                elevations.append(elevations[-1] + spec["rise"] + slab)
            body["height_mm"] = elevations[-1]
            if row.get("id"):
                tops[row["id"]] = body.get("preview_base_mm", 0) + elevations[-1]
        higher = sorted((s for s in floors if s["elevationMm"] > base["elevationMm"]),
                        key=lambda s: s["elevationMm"])
        ids = [base["id"]]
        for i in range(1, spec["count"]):
            if i <= len(higher):
                level = higher[i-1]
            else:
                if len(floors) >= 1000:
                    raise ValueError
                n = 1 + sum(s["elevationMm"] > 0 for s in floors)
                while f"upper_floor_{n}" in by_id:
                    n += 1
                elevation = base["elevationMm"] + (elevations[i] if len(elevations)>1 else i * spec["rise"])
                previous = by_id[ids[-1]]
                if elevation <= previous["elevationMm"]:
                    elevation = previous["elevationMm"] + previous["heightMm"]
                level = dict(id=f"upper_floor_{n}", name=f"{n}. Obergeschoss", source="automatic",
                             elevationMm=elevation, heightMm=spec["rise"], floorBuildUpMm=160, displayMode="white")
                floors.append(level)
                by_id[level["id"]] = level
            if len(elevations)>1 and level.get("source")=="automatic" and level["id"] not in placed:
                elevation = base["elevationMm"] + elevations[i]
                if not any(s is not level and abs(s["elevationMm"]-elevation)<1 for s in floors):
                    level.update(elevationMm=elevation, heightMm=spec["rise"])
                placed.add(level["id"])
            ids.append(level["id"])
        spec["levelIds"] = ids
        used.update(ids)
    for row in model.get("bodies", []):
        body = row["body"]
        links = body.get("roof_link") or []
        if len(links)==1 and links[0]["id"] in tops:
            body["preview_base_mm"] = tops[links[0]["id"]] - (body.get("roof_config") or {}).get("bearing_mm", 0)
    floors[:] = [s for s in floors if s.get("source") != "automatic" or s["id"] in used]


def _create_plan(model, spec):
    if not isinstance(spec, dict):
        raise ValueError
    ring, plan = spec["ring"], spec["automatic"]
    options = _plan_options(plan, ring)
    floors = model["building"]["storeys"]
    floor = min(floors, key=lambda row: abs(row["elevationMm"]))
    count, rise = options["count"], options["rise"]
    kind = {"housing":"residential", "house":"residential", "office":"office", "industrial":"industrial"}.get(options["kind"], "standard")
    center = [sum(v[i] for v in ring) / len(ring) for i in range(2)]
    base = spec.get("base",0) - floor["elevationMm"]
    if not -20000 <= base <= 100000:
        raise ValueError
    body = dict(design="box", width_mm=2000, depth_mm=2000, height_mm=count*(rise+number_slab(options)),
                radius_mm=0, turn_deg=0, sides=64, shear_x_mm=0, shear_z_mm=0,
                twist_deg=0, top_pct=100, slope_mm=0, preview_base_mm=base,
                material_ref="concrete", preview_color=options["color"], role="building",
                label="Gebäude", building_outline=True, center_mm=center, free_points_mm=ring,
                storeys=dict(count=count, rise=rise, kind=kind), automatic=plan)
    if spec.get("path"):
        path = spec["path"]
        if (not isinstance(path,list) or not 2 <= len(path) <= 64 or not 10 <= spec["depth"] <= 80000
                or not all(isinstance(p,list) and len(p)==2 and all(type(v) is int and abs(v)<=1e10 for v in p) for p in path)):
            raise ValueError
        body.update(path_mm=path, path_width_mm=spec["depth"])
    ref="design_"+uuid.uuid4().hex
    model["bodies"].append(dict(id=ref, storey=floor["id"], body=body))
    roof=spec.get("roof")
    if roof is not None:
        if not isinstance(roof,dict) or roof.get("role")!="roof" or roof.get("design")!="box":
            raise ValueError
        roof["roof_link"]=[dict(id=ref,index=1)]
        roof["preview_base_mm"]-=floor["elevationMm"]
        model["bodies"].append(dict(id="design_"+uuid.uuid4().hex,storey=floor["id"],body=roof))


def _edit_drafting(model, command):
    floors = {s["id"]: s for s in model["building"]["storeys"]}
    if "floorBuildUp" in command:
        change = command["floorBuildUp"]
        mm = change["mm"]
        if type(mm) is not int or not 0 <= mm <= 1000:
            raise ValueError
        level = floors[change["storey"]]
        level["floorBuildUpMm"] = mm
        if level.get("source") == "automatic":
            level["source"] = "local"
        return
    rows = command["linework"]
    ids = set()
    if not isinstance(rows, list) or len(rows) > 3000:
        raise ValueError
    for r in rows:
        fields = {"id", "type", "storey", "a", "b"}
        if r["type"] in ("parcel","alignment","district"):
            fields.add("ring")
            if not isinstance(r["ring"],list) or not (2 if r["type"]=="alignment" else 3) <= len(r["ring"]) <= 256:
                raise ValueError
            for point in r["ring"]:
                if not isinstance(point,list) or len(point)!=2 or not all(type(v) is int and abs(v)<=10**9 for v in point):
                    raise ValueError
        if "study" in r and r["type"] in ("district","alignment"):
            fields.add("study")
            study=r["study"]
            if set(study)!={"zones","metrics","rules"} or not isinstance(study["zones"],list) or len(study["zones"])>2500:
                raise ValueError
            for key in ("metrics","rules"):
                if not isinstance(study[key],dict) or any(v is not None and type(v) not in (str,int,float,bool) for v in study[key].values()):
                    raise ValueError
            for zone in study["zones"]:
                if zone["type"] not in ("green","drive","garage","ramp","underground","parking"):
                    raise ValueError
                for path in [zone["ring"],*zone.get("holes",[])]:
                    if not 3<=len(path)<=4000 or not all(len(p)==2 and all(type(n) is int and abs(n)<=10**9 for n in p) for p in path):
                        raise ValueError
        if set(r) != fields or r["storey"] not in floors:
            raise ValueError
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,80}", r["id"]) or r["id"] in ids:
            raise ValueError
        ids.add(r["id"])
        if r["type"] not in ("line", "line3d", "guide", "circle", "ellipse", "rect", "parcel", "district", "alignment"):
            raise ValueError
        for p in (r["a"], r["b"]):
            if not isinstance(p, list) or len(p) != 3 or any(type(v) is not int or abs(v) > 10**9 for v in p):
                raise ValueError
    model["linework"] = rows


def _site_token(row):
    match = re.fullmatch(r"outline-(q[a-z0-9]{11,32})", row["id"])
    return match[1] if match else None


def _site_members(model, site):
    from math import dist
    token = _site_token(site)
    holes = [hole for z in site["study"]["zones"] for hole in z.get("holes", []) if len(hole) == 4]
    def belongs(row):
        b = row["body"]
        if b.get("role") != "building":
            return False
        if token:
            return row["id"].startswith("design_" + token + "_")
        # Older studies have no token. Match only intact generated footprints.
        return (row["storey"] == site["storey"] and len(b.get("path_mm", [])) == 2
                and re.fullmatch(r"(Haus|Wohnanlage) \d+", b.get("label", ""))
                and len(b.get("free_points_mm", [])) == 4
                and any(all(any(dist(p,q) < 240 for q in h) for p in b["free_points_mm"]) for h in holes))
    return {row["id"] for row in model["bodies"] if belongs(row)}


def _remove_site(model, site, members):
    token = _site_token(site)
    if any(row["id"] in members and row.get("group") in model.get("lockedGroups", []) for row in model["bodies"]):
        raise ValueError
    def keep(row):
        supports = {s["id"] for s in row["body"].get("roof_link", [])}
        return row["id"] not in members and not (supports and supports <= members)
    def parcel(row):
        if row["type"] != "parcel" or row["storey"] != site["storey"]:
            return False
        if token:
            return row["id"].startswith("lot-" + token + "-")
        if not re.fullmatch(r"lot-[a-z0-9]{7,10}-\d+", row["id"]):
            return False
        rings = [site["ring"]] if site["type"] == "district" else [
            v["ring"] for v in site["study"]["zones"] if v["type"] == "green"]
        def inside(x, y, ring):
            odd = False
            for (a,b),(c,d) in zip(ring, ring[1:]+ring[:1]):
                t = max(0, min(1, ((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2 or 1)))
                if (x-a-t*(c-a))**2+(y-b-t*(d-b))**2 < 9:
                    return True
                if (b>y) != (d>y) and x < a+(c-a)*(y-b)/(d-b):
                    odd = not odd
            return odd
        return all(any(inside(*p, ring) for ring in rings) for p in row["ring"])
    model["linework"] = [r for r in model["linework"] if r is not site and not parcel(r)]
    model["bodies"] = [r for r in model["bodies"] if keep(r)]


def _create_site(model, spec):
    """Validate the entire batch before sending a single revision to Core."""
    level=spec["storey"]
    floor=next((s for s in model["building"]["storeys"] if s["id"]==level),None)
    items=spec["buildings"]
    remove=spec.get("remove") is True
    if not floor or not isinstance(items,list) or len(items)>80 or remove!= (len(items)==0):
        raise ValueError
    parcels=spec["parcels"]
    if not isinstance(parcels,list) or len(parcels) not in (0,len(items)) or any(
            row["type"]!="parcel" or row["storey"]!=level for row in parcels):
        raise ValueError
    outline=spec.get("outline")
    if outline is not None and (outline["storey"]!=level or outline["type"] not in ("district","alignment")):
        raise ValueError
    lines = model.get("linework", [])
    sketch = spec.get("sketch")
    prior=next((r for r in lines if r["id"]==sketch and r["storey"]==level),None)
    if remove and not (prior and prior.get("study")):
        raise ValueError
    if sketch is not None:
        if not prior or not outline or prior["type"]!=outline["type"]:
            raise ValueError
        if prior.get("study"):
            _remove_site(model,prior,_site_members(model,prior))
            if remove:
                return
            lines=model["linework"]
        elif sketch.startswith("sketch-"):
            lines=[r for r in lines if r is not prior]
        else:
            raise ValueError
    token=_site_token(outline) if outline else None
    if token and (not outline.get("study") or any(not row["id"].startswith("lot-"+token+"-") for row in parcels)):
        raise ValueError
    _edit_drafting(model,{"linework":lines+parcels+([outline] if outline else [])})
    for i,entry in enumerate(items):
        source=entry["body"]
        path,ring,depth=source["path_mm"],source["free_points_mm"],source["path_width_mm"]
        count,rise=source["storeys"]["count"],source["storeys"]["rise"]
        if (len(ring)!=4 or len(path)!=2 or not all(isinstance(p,list) and len(p)==2 and
                all(type(n) is int and abs(n)<=10**9 for n in p) for p in path+ring)
                or type(depth) is not int or not 1000<=depth<=80000 or type(count) is not int or not 1<=count<=30
                or type(rise) is not int or not 100<=rise<=20000 or count*rise>120000):
            raise ValueError
        import math
        if not 1000<=math.dist(*path)<=100000 or any(abs(math.dist(ring[j],ring[j+1])-depth)>3 for j in (0,2)):
            raise ValueError
        ref=f"design_{token}_{i*2}" if token else "design_"+uuid.uuid4().hex
        group="site_"+uuid.uuid4().hex
        house=entry.get("kind","house" if "roof" in entry else "complex")=="house"
        name=("Haus " if house else "Wohnanlage ")+str(i+1)
        base=dict(design="box",width_mm=2000,depth_mm=2000,radius_mm=0,turn_deg=0,sides=64,
                  shear_x_mm=0,shear_z_mm=0,twist_deg=0,top_pct=100,slope_mm=0,material_ref="concrete",
                  center_mm=[(a+b)/2 for a,b in zip(*path)])
        body=dict(base,role="building",label=name,building_outline=True,free_points_mm=ring,path_mm=path,
                  path_width_mm=depth,preview_base_mm=0,height_mm=count*rise,
                  preview_color="#e6dbc9" if house else "#c5d3d5",storeys=dict(count=count,rise=rise,kind="residential"))
        if "automatic" in source:
            options=_plan_options(source["automatic"],ring)
            if options["count"]!=count or options["rise"]!=rise:
                raise ValueError
            body["automatic"]=source["automatic"]
        model["bodies"].append(dict(id=ref,storey=level,body=body,group=group if "roof" in entry else "",name=name))
        if "roof" in entry:
            settings=entry["roof"].get("roof_config",{})
            pitch,overhang=settings.get("pitch",30),settings.get("overhang",500)
            if type(pitch) not in (int,float) or not 5<=pitch<=80 or type(overhang) is not int or not 0<=overhang<=2000:
                raise ValueError
            slope=math.tan(math.radians(pitch))
            bearing=round(overhang*slope)
            height=200+bearing+round(depth*.5*slope)
            axis=[(b-a)/math.dist(*path) for a,b in zip(*path)]
            extended=[[round(x+sign*u*overhang) for x,u in zip(p,axis)] for p,sign in zip(path,(-1,1))]
            eaves=[]
            for j,p in enumerate(ring):
                end=int(j<2)
                eaves.append([round(x+extended[end][k]-path[end][k]+(x-path[end][k])*2*overhang/depth)
                              for k,x in enumerate(p)])
            verts=[[x,y,z] for y in (0,200) for x,z in eaves]+[[x,height,z] for x,z in reversed(extended)]
            faces=[[0,1,2,3],[1,0,4,8,5],[2,1,5,6],[3,2,6,9,7],[0,3,7,4],[4,7,9,8],[5,8,9,6]]
            roof=dict(base,height_mm=height,role="roof",label="Satteldach",preview_base_mm=count*rise-bearing,
                      preview_color="#b7644a",mesh_mm=dict(vertices=verts,faces=faces),roof_link=[dict(id=ref,index=1)],
                      roof_config=dict(type="gable",axis="auto",ring=ring,pitch=pitch,depth=200,overhang=overhang,bearing_mm=bearing,close=True))
            model["bodies"].append(dict(id="design_"+uuid.uuid4().hex,storey=level,body=roof,group=group,name=name))
    if len(model["bodies"])>5000:
        raise ValueError


def _edit_roof(body, patch):
    cfg = body["roof_config"]
    if body["role"] != "roof" or type(patch["pv"]) is not bool:
        raise ValueError
    geometry = patch.get("geometry")
    if geometry is not None:
        new = geometry["roof_config"]
        if (cfg["type"]=="fitted" or cfg.get("grade") or new["ring"]!=cfg["ring"]
                or new["type"] not in ("flat","gable","hipped","half_hipped","pent","mansard","trapezoid",
                                       "butterfly","pyramid","barrel","sawtooth")
                or not 0 <= new["pitch"] <= 80 or not 0 < geometry["height_mm"] <= 120000
                or not -20000 <= geometry["preview_base_mm"] <= 100000
                or abs(geometry["preview_base_mm"]+new["bearing_mm"]-body["preview_base_mm"]-cfg["bearing_mm"])>.01):
            raise ValueError
        mesh = geometry["mesh_mm"]
        points,faces=mesh["vertices"],mesh["faces"]
        if (not 3<=len(points)<=50000 or not 1<=len(faces)<=50000 or
                not all(isinstance(p,list) and len(p)==3 and all(type(n) in (float,int) and abs(n)<1e10 for n in p)
                        and 0<=p[1]<=geometry["height_mm"]+.01 for p in points) or
                not all(isinstance(f,list) and len(f)>=3 and all(type(v) is int and 0<=v<len(points) for v in f) for f in faces)):
            raise ValueError
        for key in ("mesh_mm","height_mm","center_mm","preview_base_mm"):
            body[key]=geometry[key]
        body["roof_config"]=dict(cfg,type=new["type"],pitch=new["pitch"],bearing_mm=new["bearing_mm"])
        if body.get("solar") and cfg["type"]!=new["type"]:
            body["solar"].update(faceIndices=None,selectedFaces=[])
        if body.get("label") in ("Dach","Flachdach","Satteldach","Walmdach","Krüppelwalm","Pultdach","Mansarddach",
                                 "Trapezdach","Schmetterling","Zeltdach","Tonnendach","Sheddach"):
            body["label"]=str(patch["label"])[:80]
    if not patch["pv"]:
        body.pop("solar",None)
    elif not body.get("solar"):
        body["solar"]=dict(schemaVersion="vplib-roof-solar.v1",module=dict(packageId="cad-custom",revision="1",
            label="PV-Modul",widthM=1.134,lengthM=1.722,thicknessM=.035,powerWp=440),
            edgeMarginM=.3,gapM=.02,flatTiltDeg=10,flatAzimuthDeg=180,selectedFaces=[],faceIndices=None,targetAreaM2=None)


def _reshape(model, target, command):
    """Edit a straight building axis and its own roof in one model revision."""
    import math
    body = target["body"]
    patch = command["reshape"]
    path, ring, width = patch["path"], patch["ring"], patch["depth"]
    tr = target.get("transform") or {}
    if (body["role"] != "building" or len(body["path_mm"]) != 2 or body.get("mesh_mm")
            or tr.get("rotation") or tr.get("skewX") or tr.get("scaleX",1)!=1 or tr.get("scaleY",1)!=1
            or len(path)!=2 or len(ring)!=4 or type(width) is not int or not 1000<=width<=80000
            or not all(isinstance(p,list) and len(p)==2 and all(type(n) in (float,int) and abs(n)<=1e9 for n in p)
                       for p in path+ring)):
        raise ValueError
    length = math.dist(*path)
    if not 999 <= length <= 100001:
        raise ValueError
    ux, uz = [(b-a)/length for a,b in zip(*path)]
    corners = [[x-uz*d,z+ux*d] for x,z in path for d in (-width/2,width/2)]
    if not all(min(math.dist(p,c) for p in ring)<3 for c in corners) or any(
            min(abs(math.dist(ring[j-1],p)-v) for v in (length,width))>3 for j,p in enumerate(ring)):
        raise ValueError
    if body.get("automatic") and "automatic" not in command and not command.get("removePlan"):
        raise ValueError
    roofs = [row["body"] for row in model["bodies"] if any(
        link["id"]==target["id"] for link in row["body"].get("roof_link") or [])]
    if roofs:
        roof = roofs[0]
        if len(roofs)!=1 or len(roof["roof_link"])!=1:
            raise ValueError
        sx,sz = model.get("planScale") or [1,-1]
        world = [[x+tr.get("translateX",0)/sx,z+tr.get("translateY",0)/sz] for x,z in ring]
        geom = patch["roof"]
        contour = geom["roof_config"]["ring"]
        if len(contour)!=4 or any(min(math.dist(c,p) for p in contour)>.01 for c in world):
            raise ValueError
        roof["roof_config"]["ring"] = contour
        _edit_roof(roof,dict(geometry=geom,pv=bool(roof.get("solar")),label=roof["label"]))
    body.update(path_mm=path,free_points_mm=ring,path_width_mm=width,
                center_mm=[(a+b)/2 for a,b in zip(*path)])


def _edit_body(model: dict, command: dict) -> None:
    """Apply one metric WorldEdit command to the server's copy of this revision."""
    rows = model["bodies"]
    target = next((r for r in rows if r["id"] == command["id"]), None)
    if not target or target.get("group") in model.get("lockedGroups", []):
        raise ValueError
    body = target["body"]
    if "wallHatch" in command:
        if body.get("role") != "wall" or command["wallHatch"] not in ("masonry", "spz", "concrete", "cross", "light", "timber", "steel"):
            raise ValueError
        body["wallHatch"] = command["wallHatch"]
        return
    if command.get("deleteBuilding") is True:
        if body.get("role") != "building" or not body.get("storeys"):
            raise ValueError
        def keep(row):
            sources = {f["id"] for f in row["body"].get("roof_link") or []}
            return row is not target and sources != {target["id"]}
        for site in model.get("linework", []):
            if site.get("study") and _site_members(model,site)=={target["id"]}:
                _remove_site(model,site,{target["id"]})
                return
        model["bodies"] = [row for row in rows if keep(row)]
        return
    if command.get("removePlan") is True:
        body.pop("automatic",None)
    if "reshape" in command:
        _reshape(model,target,command)
    if "roofUpdate" in command:
        _edit_roof(body, command["roofUpdate"])
        if not any(k in command for k in ("dx","dy","dz","color")):
            return
    if "automatic" in command:
        plan = command["automatic"]
        options = _plan_options(plan, body["free_points_mm"])
        if (options["count"] != command.get("count",body["storeys"]["count"]) or
                options["rise"] != body["storeys"]["rise"] or body.get("mesh_mm")):
            raise ValueError
        body["automatic"] = plan
        body["preview_color"] = options.get("color", body.get("preview_color", "#e5ddd0"))
        if not any(k in command for k in ("dx","dy","dz","count","height","color")):
            return

    def mm(name, default=0):
        value = command.get(name, default)
        if type(value) is not int or abs(value) > 1000000:
            raise ValueError
        return value

    dx, dy, dz = mm("dx"), mm("dy"), mm("dz")
    old = body["height_mm"]
    delta = 0
    if "color" in command:
        if not re.fullmatch(r"#[a-fA-F0-9]{6}", command["color"]):
            raise ValueError
        body["preview_color"] = command["color"]
        if body.get("automatic"):
            body["automatic"]["options"]["color"] = command["color"]
    if "count" in command or "height" in command:
        if body.get("roof_config") or not old:
            raise ValueError
        floors = body.get("storeys")
        if floors:
            if "height" in command or not 1 <= mm("count") <= 120:
                raise ValueError
            floors["count"] = mm("count")
            if body.get("automatic"):
                body["automatic"]["options"]["count"] = floors["count"]
            height = floors["count"] * (floors["rise"] + (number_slab(body["automatic"]["options"]) if body.get("automatic") else 0))
        else:
            height = mm("height")
        if not 100 <= height <= (120000 if floors or body.get("mesh_mm") else 20000):
            raise ValueError
        if abs(body.get("slope_mm", 0)) >= height:
            raise ValueError
        delta = height - old
        body["height_mm"] = height
        for vertex in body.get("mesh_mm", {}).get("vertices", []):
            vertex[1] *= height / old
    if not (dx or dy or dz or delta):
        if "color" not in command and "reshape" not in command and not command.get("removePlan"):
            raise ValueError
        return
    if body.get("roof_link") or body.get("route_ref"):
        raise ValueError  # change position via the support or detach in CAD
    sx, sz = model.get("planScale") or [1, -1]
    for row in rows:
        item = row["body"]
        sources = {f["id"] for f in item.get("roof_link") or []}
        linked = target["id"] in sources
        if row is not target and not linked and item.get("route_ref") != target["id"]:
            continue
        if linked and len(sources) > 1:
            raise ValueError  # changing just one member needs a new roof contour
        lift = delta if linked else 0
        if linked and delta and body.get("mass"):
            # A terrace roof moves with its own face, not the highest tower.
            mesh = body["mesh_mm"]
            try:
                heights = [mesh["vertices"][i][1] for ref in item["roof_link"]
                           for i in mesh["faces"][ref["index"]]]
            except (IndexError, KeyError, TypeError) as exc:
                raise ValueError("Dachauflage neu verknüpfen.") from exc
            if not heights or max(heights)-min(heights) > .01:
                raise ValueError("Geneigte Auflage in CAD anpassen.")
            lift = delta * max(heights) / height
        base = item.get("preview_base_mm", 0) + dy + lift
        if not -20000 <= base <= 100000:
            raise ValueError
        item["preview_base_mm"] = base
        if not (dx or dz):
            continue
        if linked:
            # Roof contours are absolute world coordinates. Keep the saved link
            # and PV face order intact, without forcing a fresh roof calculation.
            for pair in [item["center_mm"], *item["roof_config"]["ring"]]:
                pair[0] += dx
                pair[1] += dz
            for vertex in item["mesh_mm"]["vertices"]:
                vertex[0] += dx
                vertex[2] += dz
        else:
            transform = row.get("transform") or {}
            transform["translateX"] = transform.get("translateX", 0) + dx * sx
            transform["translateY"] = transform.get("translateY", 0) + dz * sz
            row["transform"] = transform


@cad_bp.route("/projects/<project_id>/worlds/<world_id>/scene", methods=["GET", "POST"])
def project_scene(project_id: str, world_id: str) -> Response:
    """The editor session binds the project. CAD verifies the separate grant."""
    write = request.method == "POST"
    try:
        context = require_project_access(project_id=project_id, world_id=world_id, capability="command" if write else "view")
    except EditorAccessError as error:
        return access_error_response(error)
    grant = request.headers.get("X-CAD-Access", "")
    core_id = context.core_project_id
    if (context.public or context.demo or not re.fullmatch(r"[a-zA-Z0-9_-]{1,240}", core_id)
            or (grant.startswith("rw.") and (context.read_only or not context.can_edit or not context.can_command))
            or (write and not grant.startswith("rw."))
            or not re.fullmatch(r"r[ow]\.[0-9]{1,12}\.[a-f0-9]{64}", grant)):
        return jsonify(ok=False, error="scene_access_denied"), 403
    if write:
        if not request.content_length or request.content_length > 1024 * 1024:
            return jsonify(ok=False, error="command_size"), 413
        command = request.get_json(silent=True)
        if not isinstance(command, dict) or type(command.get("revision")) is not int:
            return jsonify(ok=False, error="invalid_command"), 400
    try:
        url = _upstream_url(f"/api/v1/cad/core/projects/{core_id}/cad-model")
        upstream = Request(url, headers={"Accept": "application/json", "X-CAD-Access": grant})
        with urlopen(upstream, timeout=_timeout_seconds()) as result:  # nosec B310
            data = json.loads(_read_limited(result))
        if not isinstance(data, dict) or data.get("ok") is not True or type(data.get("revision")) is not int:
            raise ValueError("Invalid CAD scene")
        if write:
            if command["revision"] != data["revision"]:
                return jsonify(ok=False, error="revision_conflict"), 409
            try:
                model = data["model"]
                drawing = "floorBuildUp" in command or "linework" in command
                if "createPlan" in command or "createSite" in command or drawing:
                    if model is None:
                        model = dict(format="vectoplan-cad-model/1", bodies=[], cuts=[], planScale=[1,-1],
                                     building=dict(activeStoreyId="ground_floor", storeys=[
                                         dict(id="ground_floor", name="Erdgeschoss", elevationMm=0, heightMm=2645, floorBuildUpMm=170)]))
                    if "createSite" in command:
                        _create_site(model,command["createSite"])
                    elif drawing:
                        _edit_drafting(model, command)
                    else:
                        _create_plan(model, command["createPlan"])
                else:
                    _edit_body(model, command)
                _link_plan_storeys(model)
                model["changeId"] = uuid.uuid4().hex
            except (TypeError, ValueError, KeyError, IndexError, ArithmeticError, AttributeError):
                return jsonify(ok=False, error="invalid_body_edit"), 422
            update = Request(url, method="PUT", headers={
                "Content-Type": "application/json", "X-CAD-Access": grant,
                "X-Vectoplan-Project-Id": context.app_project_id,
            }, data=json.dumps({"revision": data["revision"], "model": model}, allow_nan=False).encode())
            with urlopen(update, timeout=_timeout_seconds()) as result:  # nosec B310
                saved = json.loads(_read_limited(result))
            if saved.get("ok") is not True or saved.get("revision") != data["revision"] + 1:
                raise ValueError("Invalid CAD update")
            return jsonify(ok=True, revision=saved["revision"], filecloud=saved.get("filecloud"))
        tag = f"cad-{core_id}-{data['revision']}"
        if request.if_none_match.contains(tag):
            response = Response(status=304)
        else:
            model = data.get("model") or {}
            _link_plan_storeys(model)
            response = jsonify(revision=data["revision"], bodies=model.get("bodies", []),
                               linework=model.get("linework", []),
                               storeys=(model.get("building") or {}).get("storeys", []),
                               planScale=model.get("planScale"))
        response.set_etag(tag)
        response.cache_control.no_store = True
        return response
    except HTTPError as exc:
        return jsonify(ok=False, error="scene_access_failed"), exc.code if exc.code in (401, 403, 404, 409, 413, 422) else 502
    except (ValueError, URLError, TimeoutError, OSError):
        return jsonify(ok=False, error="scene_unavailable"), 502


@cad_bp.post("/automation/roof/calculate")
def calculate_roof() -> Response:
    raw_body = request.get_data(cache=True)
    if len(raw_body) > MAX_REQUEST_BYTES:
        return jsonify({
            "ok": False,
            "error": "roof_calculation_request_too_large",
            "message": "The roof calculation request is too large.",
        }), 413

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({
            "ok": False,
            "error": "invalid_roof_calculation_request",
            "message": "A JSON object is required.",
        }), 400

    try:
        upstream_request = Request(
            _upstream_url(),
            data=json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8"),
            headers={
                "Accept": "application/json",
                "Content-Type": "application/json; charset=utf-8",
                "User-Agent": "vectoplan-editor-cad-proxy/0.1",
            },
            method="POST",
        )
        with urlopen(upstream_request, timeout=_timeout_seconds()) as upstream:  # nosec B310
            return _proxy_response(
                _read_limited(upstream),
                int(getattr(upstream, "status", 200)),
                upstream.headers.get("Content-Type"),
            )
    except HTTPError as exc:
        try:
            return _proxy_response(
                _read_limited(exc),
                int(exc.code),
                exc.headers.get("Content-Type") if exc.headers else None,
            )
        except Exception:
            LOGGER.exception("Could not relay CAD roof validation response.")
    except (URLError, TimeoutError, ValueError, OSError):
        LOGGER.exception("CAD roof calculation proxy failed.")
    except Exception:
        LOGGER.exception("Unexpected CAD roof calculation proxy failure.")

    return jsonify({
        "ok": False,
        "error": "cad_roof_calculation_unavailable",
        "message": "The CAD roof calculation service is unavailable.",
    }), 502
