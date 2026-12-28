from __future__ import annotations

import hashlib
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


@cad_bp.route("/library/recipes", methods=["GET", "PUT"])
def building_recipes():
    """Only forward a verified project's CAD grants. Library keys stay in CAD."""
    write = request.method == "PUT"
    try:
        context = require_project_access(project_id=request.args.get("chunk_project_id"),
                                         capability="command" if write else "view")
    except EditorAccessError as error:
        return access_error_response(error)
    grant = request.headers.get("X-Recipe-Access", "")
    model = request.headers.get("X-CAD-Access", "")
    parts = grant.split(".")
    mode = "rw" if context.can_command and context.can_edit and not context.read_only else "ro"
    if (context.public or context.demo or not context.core_project_id or len(parts) != 5
            or parts[1] != context.core_project_id or parts[2] not in ("ro", mode)
            or (write and (parts[2] != "rw" or not model.startswith("rw.")))):
        return jsonify(message="Kein Zugriff auf die Musterbibliothek."), 403
    if write and (not request.is_json or not 0 < (request.content_length or 0) <= 8192):
        return jsonify(message="Ungültiges Rezept."), 413
    if len(request.query_string) > 512 or set(request.args) - {"id", "version", "chunk_project_id"}:
        return jsonify(message="Ungültiger Musterbezug."), 400
    from urllib.parse import urlencode
    from urllib.request import HTTPRedirectHandler, build_opener

    class NoRedirect(HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None

    url = _upstream_url("/api/v1/cad/library/recipes")
    selectors = {k: request.args[k] for k in ("id", "version") if k in request.args}
    if selectors:
        url += "?" + urlencode(selectors)
    upstream = Request(url, method=request.method, data=request.get_data() if write else None,
                       headers={"Content-Type": "application/json", "X-CAD-Access": model, "X-Recipe-Access": grant})
    try:
        try:
            result = build_opener(NoRedirect()).open(upstream, timeout=_timeout_seconds())
        except HTTPError as exc:
            result = exc
        with result:
            data = result.read(4194305)
            if len(data) <= 4194304 and result.headers.get_content_type() == "application/json":
                return Response(data, status=result.code, mimetype="application/json", headers={"Cache-Control": "no-store"})
    except (OSError, ValueError):
        pass
    return jsonify(message="Musterbibliothek derzeit nicht erreichbar."), 503


@cad_bp.post("/automation/plan/variants")
def automatic_plan_variants():
    """Forward only geometry and design parameters to the internal solver."""
    from urllib.request import Request, urlopen
    from urllib.error import HTTPError
    from flask import Response
    if not request.is_json or not request.content_length or request.content_length > 98304:
        message = "Ungültige oder zu große Anfrage."
        return jsonify(ok=False, message=message, error=dict(
            path="$", code="REQUEST_TOO_LARGE", message=message)), 413, {"Cache-Control": "no-store"}
    url = current_app.config.get("VECTOPLAN_EDITOR_AUTOMATIC_PLAN_INTERNAL_URL", "http://vectoplan-automatic-plan:5000").rstrip("/") + "/api/v1/variants"
    req = Request(url, method="POST", data=request.get_data(), headers={"Content-Type": "application/json"})
    try:
        try:
            upstream = urlopen(req, timeout=_timeout_seconds())  # nosec B310 - fixed internal endpoint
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
    message = "Planungsdienst derzeit nicht erreichbar."
    return jsonify(ok=False, message=message, error=dict(
        path="$", code="UNAVAILABLE", message=message)), 503, {"Cache-Control": "no-store"}


def number_slab(options):
    mm = options.get("slab", 200)
    if type(mm) is not int or not 100 <= mm <= 1000:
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
    if "measureVersion" in plan and (type(plan["measureVersion"]) is not int or plan["measureVersion"] != 1):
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
    """Match district and free volume levels by elevation, individual plans by floor order."""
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
    tops, placed = {}, used.copy()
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
                tops[row["id"]] = (base["id"], body.get("preview_base_mm", 0) + elevations[-1])
        by_height = body.get("mass") or re.match(r"design_q[a-z0-9]{11,32}_", row.get("id", ""))
        higher = [] if by_height else sorted(
            (s for s in floors if s["elevationMm"] > base["elevationMm"]), key=lambda s: s["elevationMm"])
        ids = [base["id"]]
        for i in range(1, spec["count"]):
            elevation = base["elevationMm"] + (elevations[i] if len(elevations)>1 else i * spec["rise"])
            if by_height:
                if body.get("mass"):
                    elevation += body.get("preview_base_mm", 0)
                level = next((s for s in floors if abs(s["elevationMm"] - elevation) < .01), None)
            else:
                # Inserting an unrelated intermediate floor must not retarget
                # existing room, roof and quantity references.
                previous = by_id[ids[-1]]
                bound = spec.get("levelIds") or []
                level = by_id.get(bound[i]) if i < len(bound) and bound[0] == base["id"] else None
                if level is None or level["elevationMm"] <= previous["elevationMm"]:
                    level = next((s for s in higher if s["elevationMm"] > previous["elevationMm"]), None)
            if level is None:
                if len(floors) >= 1000:
                    raise ValueError
                n = 1 + sum(s["elevationMm"] > 0 for s in floors)
                while f"upper_floor_{n}" in by_id:
                    n += 1
                previous = by_id[ids[-1]]
                if elevation <= previous["elevationMm"]:
                    elevation = previous["elevationMm"] + previous["heightMm"]
                level = dict(id=f"upper_floor_{n}", name=f"{n}. Obergeschoss", source="automatic",
                             elevationMm=elevation, heightMm=spec["rise"], floorBuildUpMm=160, displayMode="white")
                floors.append(level)
                by_id[level["id"]] = level
            if by_height:
                placed.add(level["id"])
            elif len(elevations)>1 and level.get("source")=="automatic" and level["id"] not in placed:
                elevation = base["elevationMm"] + elevations[i]
                if not any(s is not level and abs(s["elevationMm"]-elevation)<1 for s in floors):
                    level.update(elevationMm=elevation, heightMm=spec["rise"])
                placed.add(level["id"])
            ids.append(level["id"])
        spec["levelIds"] = ids
        if plan.get("measureVersion") == 1:
            if (plan.get("metrics", {}).get("stale")
                    or plan["options"].get("count", spec["count"]) != spec["count"]
                    or plan["options"].get("rise", spec["rise"]) != spec["rise"]):
                _invalidate_evaluation(plan)
            # A generated proposal assumed a particular finished floor height.
            # A project may bind it to a different build-up at any level.
            builds = spec.get("floorBuildUps") or []
            limit = max(0, spec["rise"] - 2150)
            for i, level_id in enumerate(ids):
                actual = builds[i] if i < len(builds) else None
                if actual is None:
                    actual = by_id[level_id].get("floorBuildUpMm")
                if actual is None:
                    actual = 160 if i else 170
                assumed = 160 if i else plan["options"].get("buildup", 170)
                if min(actual, limit) != min(assumed, limit):
                    _invalidate_evaluation(plan)
                    break
        used.update(ids)
    for row in model.get("bodies", []):
        body = row["body"]
        links = body.get("roof_link") or []
        if len(links)==1 and links[0]["id"] in tops:
            storey, height = tops[links[0]["id"]]
            row["storey"] = storey
            body["preview_base_mm"] = height - (body.get("roof_config") or {}).get("bearing_mm", 0)
    floors[:] = [s for s in floors if s.get("source") != "automatic" or s["id"] in used
                 or s.get("dimensions") or s.get("siteAreas")]


def _create_plan(model, spec):
    if not isinstance(spec, dict):
        raise ValueError
    ring, plan = spec["ring"], spec["automatic"]
    if isinstance(ring, list) and 3 <= len(ring) <= 128 and isinstance(plan, dict) and plan.get("measureVersion") == 1:
        # Keep the placement origin. Consecutive duplicates or a repeated
        # closure would produce a zero-length edge in CAD's free_points_mm.
        ring = [p for i, p in enumerate(ring) if not i or p != ring[i-1]]
        if ring[0] == ring[-1]:
            ring.pop()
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


_REPORT_FIELDS = ("score", "features", "buildingMetrics", "programReport")


def _invalidate_evaluation(plan):
    if plan.get("measureVersion") == 1:
        for key in _REPORT_FIELDS:
            plan.pop(key, None)
        metrics = plan.setdefault("metrics", {})
        metrics["stale"] = True
        metrics.pop("cost", None)


def _edit_drafting(model, command):
    floors = {s["id"]: s for s in model["building"]["storeys"]}
    if "floorBuildUp" in command:
        change = command["floorBuildUp"]
        mm = change["mm"]
        if type(mm) is not int or not 0 <= mm <= 1000:
            raise ValueError
        level = floors[change["storey"]]
        # _link_plan_storeys checks the effective finish after the edit.
        # Explicit per-building finishes override the shared storey value.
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
    _check_site_space(model.get("linework", []), rows)
    model["linework"] = rows


def _interiors_overlap(a, b):
    """Shared edges and corners are valid, even with opposite winding."""
    def side(p, q, r):
        return (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])

    edges_a = list(zip(a, a[1:] + a[:1]))
    edges_b = list(zip(b, b[1:] + b[:1]))
    for p, q in edges_a:
        for r, s in edges_b:
            if side(p,q,r)*side(p,q,s)<0 and side(r,s,p)*side(r,s,q)<0:
                return True

    # Without a proper crossing the order of the horizontal intersections
    # cannot change between consecutive vertex ordinates.
    def cuts(edges, y):
        return sorted(x+(u-x)*(y-z)/(v-z) for (x,z),(u,v) in edges if (z>y)!=(v>y))

    heights = sorted({p[1] for p in a+b})
    for low, high in zip(heights, heights[1:]):
        y = (low+high)/2
        u, v = cuts(edges_a, y), cuts(edges_b, y)
        i = j = 0
        while i+1<len(u) and j+1<len(v):
            if min(u[i+1],v[j+1]) - max(u[i],v[j]) > 1e-6:
                return True
            if u[i+1] < v[j+1]:
                i += 2
            else:
                j += 2
    return False


def _check_site_space(previous, rows):
    """Detect newly introduced overlaps without requiring a legacy repair first."""
    sites = {r["id"]:r for r in rows if r.get("study")}
    # A study must be removed explicitly together with its owned bodies.
    if any(r.get("study") and r["id"] not in sites for r in previous):
        raise ValueError
    if len(sites)<2:
        return
    before = {r["id"]:r for r in previous}
    lots = {}
    for row in rows:
        if row["type"]=="parcel":
            match = re.fullmatch(r"lot-(q[a-z0-9]{11,32})-\d+", row["id"])
            if match:
                lots.setdefault(match[1], []).append(row)
    active = []
    for key, site in sites.items():
        plots = lots.get(_site_token(site), [])
        if site["type"]=="district":
            plots = [site, *plots]
        elif not plots:
            plots = [z for z in site["study"]["zones"] if z["type"]=="green"]
        for plot in plots:
            ring = plot["ring"]
            changed = before.get(plot.get("id"), {}).get("ring") != ring
            xs, ys = zip(*ring)
            active.append((min(xs), min(ys), max(xs), max(ys), key, changed, ring))
    active.sort(key=lambda t:t[0])
    for i, (_, y0, x1, y1, key, changed, ring) in enumerate(active):
        for j in range(i+1, len(active)):
            left, bottom, _, top, other, edited, shape = active[j]
            if left>=x1:
                break
            if key!=other and (changed or edited) and bottom<y1 and top>y0 and _interiors_overlap(ring, shape):
                raise ValueError("Quartiere überschneiden sich.")


def _site_token(row):
    match = re.fullmatch(r"outline-(q[a-z0-9]{11,32})", row["id"])
    return match[1] if match else None


def _site_members(model, site):
    from math import dist
    token = _site_token(site)
    holes = [hole for z in site["study"]["zones"] for hole in z.get("holes", []) if len(hole) == 4]
    def belongs(row):
        b = row["body"]
        feature = b.get("feature")
        if feature:
            return bool(token and row["id"].startswith("design_" + token + "_")
                        and feature["scope"].startswith("site_" + token + "_"))
        if token:
            return (row["id"].startswith("design_" + token + "_")
                    and (b.get("role") == "building" or b.get("role") == "roof" and not b.get("roof_link")))
        if b.get("role") != "building" or re.match(r"design_q[a-z0-9]{11,32}_",row["id"]):
            return False
        # Older studies have no token. Match only intact generated footprints.
        return (row["storey"] == site["storey"] and len(b.get("path_mm", [])) == 2
                and re.fullmatch(r"(Haus|Wohnanlage) \d+", b.get("label", ""))
                and len(b.get("free_points_mm", [])) == 4
                and any(all(any(dist(p,q) < 240 for q in h) for p in b["free_points_mm"]) for h in holes))
    return {row["id"] for row in model["bodies"] if belongs(row)}


def _remove_site(model, site, members):
    token = _site_token(site)
    def keep(row):
        supports = {s["id"] for s in row["body"].get("roof_link", [])}
        return row["id"] not in members and not (supports and supports <= members)
    locked = set(model.get("lockedGroups", []))
    if locked and any(row.get("group") in locked and not keep(row) for row in model["bodies"]):
        raise ValueError
    def parcel(row):
        if row["type"] != "parcel":
            return False
        if token:
            return row["id"].startswith("lot-" + token + "-")
        if row["storey"] != site["storey"]:
            return False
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


FEATURE_PROGRAMS = {
    "office":"Büro", "hall":"Halle", "culture":"Kulturbau", "school":"Schule",
    "university":"Universität", "conservatory":"Wintergarten", "tower":"Hochhaus", "stadium":"Stadion",
}


class SiteEditConflict(ValueError):
    """The source of a regenerated study has been edited independently."""


def _feature_digest(model, members):
    # Compare persisted CAD data, never renderer vertices or screen-space LOD.
    # Limit the digest to authored fields preserved by a CAD decode/encode.
    fields = ("feature", "mesh_mm", "height_mm", "preview_base_mm", "material_ref",
              "preview_color", "wallHatch", "label", "role", "opacity_pct")
    values = [
        [row["id"], row["storey"], row.get("transform"), [row["body"].get(k) for k in fields]]
        for row in model["bodies"] if row["id"] in members and row["body"].get("feature")
    ]
    if not values:
        return None
    data = json.dumps(sorted(values, key=lambda row:row[0]), sort_keys=True, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(data.encode()).hexdigest()


def _protect_site(model, site, members):
    study = site["study"]
    previous = study["rules"].get("featureDigest")
    if (study["metrics"].get("stale") or previous and _feature_digest(model, members) != previous):
        raise SiteEditConflict
    scopes, heads = set(), set()
    for row in model["bodies"]:
        if row["id"] not in members:
            continue
        feature = row["body"].get("feature")
        if not feature:
            continue
        if row.get("transform") or feature.get("modified") or feature.get("fixed"):
            raise SiteEditConflict
        scopes.add(feature["scope"])
        if feature.get("recipe"):
            heads.add(feature["scope"])
    if scopes != heads:
        raise SiteEditConflict


def _feature_rows(entry, token, index, level):
    """Validate one VPFeatures.bind group and derive all identities server-side."""
    parts, kind = entry["parts"], entry["kind"]
    if not token or kind not in FEATURE_PROGRAMS or not isinstance(parts, list) or not 1 <= len(parts) <= 5000:
        raise ValueError
    scope = f"site_{token}_{index}"
    def key(s):
        return isinstance(s,str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,60}", s)
    def coord(p,n):
        return isinstance(p,list) and len(p)==n and all(type(v) in (float,int) and abs(v)<1e10 for v in p)
    def size(v,lo,hi):
        return type(v) in (float,int) and lo<=v<=hi
    recipe = parts[0]["feature"]["recipe"]
    if not isinstance(recipe, dict):
        raise ValueError
    fixed_count = {"hall":2, "culture":2, "university":1, "conservatory":1, "stadium":4}
    min_rise = {"hall":3000, "culture":3000, "university":3650, "stadium":3500}
    systems = ("timber","steel","concrete")
    party = recipe.get("partyEdges",[])
    if (type(recipe.get("version")) is not int or recipe["version"]!=1 or recipe.get("kind")!=kind
            or recipe.get("stage") not in ("form","technical") or recipe.get("op")
            or recipe.get("pattern") not in ("standard","alternate","third","fourth")
            or recipe.get("roofSystem") not in systems
            or (recipe.get("system") not in systems and not
                (recipe.get("system")=="masonry" and
                 (kind in ("office","school") or isinstance(recipe.get("planFrame"),dict))))
            or not isinstance(recipe.get("params",{}),dict)
            or not isinstance(party,list) or any(type(i) is not int or i not in (0,2) for i in party)
            or len(party)!=len(set(party)) or party and kind not in ("office","hall","school")
            or type(recipe.get("count")) is not int or not 1<=recipe["count"]<=30
            or kind in fixed_count and recipe["count"]!=fixed_count[kind]
            or type(recipe.get("rise")) is not int or not min_rise.get(kind,2200)<=recipe["rise"]<=8000
            or recipe["count"]*recipe["rise"]>120000 or type(recipe.get("grid")) is not int
            or not size(recipe["grid"],2500,15000) or not size(recipe.get("depth"),1000,100000)
            or not isinstance(recipe.get("path"),list) or len(recipe["path"])!=2
            or not isinstance(recipe.get("ring"),list) or len(recipe["ring"])!=4
            or not all(coord(p,2) for p in recipe["path"]+recipe["ring"])
            or len(json.dumps(recipe,allow_nan=False))>65536):
        raise ValueError
    keys = set()
    for pos,body in enumerate(parts):
        f = body["feature"]
        if (type(f.get("version")) is not int or f["version"]!=1 or f["scope"]!=scope
                or type(f.get("revision")) is not int or f["revision"]!=1
                or not key(f["key"]) or not key(f["zone"]) or f["key"] in keys
                or pos and "recipe" in f or f.get("modified") or f.get("fixed")
                or not isinstance(f.get("dependencies",[]),list)
                or not all(key(v) for v in f.get("dependencies",[]))):
            raise ValueError
        keys.add(f["key"])
        role = body["role"]
        if (role not in ("body","slab","roof","wall","column","beam","area")
                or (recipe["stage"]=="form") != (role=="body")
                # The curved courtyard rim has a swept mesh and no straight axis.
                or ("member" not in f and (role=="column" or role=="beam" and not
                    (kind=="university" and f["key"]==f["zone"]+"-rim" and len(body["mesh_mm"]["vertices"])>8)))
                or not size(body.get("opacity_pct",100),0,100)
                or ("wallHatch" in body and (role!="wall" or body["wallHatch"] not in (*systems,"masonry","drywall")))
                or body["design"]!="box" or not coord(body["center_mm"],2)
                or not size(body["width_mm"],10,100000) or not size(body["depth_mm"],10,100000)
                or not size(body["height_mm"],.001,120000) or not size(body["preview_base_mm"],-20000,100000)
                or body["height_mm"]+body["preview_base_mm"]>120000.01
                or not isinstance(body["label"],str) or len(body["label"])>180
                or not key(body["material_ref"]) or not re.fullmatch(r"#[a-fA-F0-9]{6}",body["preview_color"])
                or any(k in body for k in ("automatic","storeys","mass","roof_link","route_ref",
                                           "roof_config","path_mm","free_points_mm"))
                or any(body[k]!=v for k,v in (("sides",4),("top_pct",100),("turn_deg",0),("radius_mm",0),
                                              ("twist_deg",0),("shear_x_mm",0),("shear_z_mm",0),("slope_mm",0)))):
            raise ValueError
        mesh = body["mesh_mm"]
        points,faces = mesh["vertices"],mesh["faces"]
        if (not isinstance(points,list) or not 4<=len(points)<=8192
                or not isinstance(faces,list) or not 4<=len(faces)<=8192
                or not all(coord(p,3) and 0<=p[1]<=body["height_mm"]+.01 for p in points)
                or not all(isinstance(face,list) and 3<=len(face)<=len(points)
                           and all(type(n) is int and 0<=n<len(points) for n in face)
                           and len(set(face))==len(face) for face in faces)):
            raise ValueError
        if "member" in f:
            member=f["member"]
            if (role not in ("beam","column") or not coord(member["a"],3) or not coord(member["b"],3)
                    or member["a"]==member["b"] or member["system"] not in ("steel","timber","concrete")
                    or not size(member["width"],1,10000) or not size(member["depth"],1,10000)):
                raise ValueError
        encoded = f["key"].replace("_","_u").replace("-","_d")
        yield dict(id=f"design_{token}_{index}_k_{encoded}",group=scope,storey=level,
                   name=FEATURE_PROGRAMS[kind]+" "+str(index+1),body=body)


def _create_site(model, spec):
    # Roll back removals even in callers that keep this working copy alive.
    draft = dict(model, bodies=list(model["bodies"]))
    _apply_site(draft, spec)
    model.update(bodies=draft["bodies"],linework=draft["linework"])


def _apply_site(model, spec):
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
    previous_hosts, previous_roofs = {}, {}
    prior=next((r for r in lines if r["id"]==sketch),None)
    if remove and not (prior and prior.get("study")):
        raise ValueError
    if sketch is not None:
        if not prior or not outline or prior["type"]!=outline["type"]:
            raise ValueError
        if prior.get("study"):
            members = _site_members(model,prior)
            if not remove:
                _protect_site(model,prior,members)
                for existing in model["bodies"]:
                    data = existing["body"]
                    if existing["id"] in members and data.get("role") == "building":
                        previous_hosts[existing["id"]] = data
                    links = data.get("roof_link") or []
                    if data.get("role") == "roof" and len(links) == 1 and links[0]["id"] in members:
                        previous_roofs.setdefault(links[0]["id"], []).append(existing)
            _remove_site(model,prior,members)
            if remove:
                return
            lines=model["linework"]
        elif sketch.startswith("sketch-"):
            lines=[r for r in lines if r is not prior]
        else:
            raise ValueError
    # Even an older client working on an upper storey creates a ground
    # site. Keep unrelated linework and any authored levels in place.
    base = min(model["building"]["storeys"], key=lambda f:abs(f.get("elevationMm", 0)))["id"]
    if level != base:
        level = base
        parcels = [dict(p,storey=level) for p in parcels]
        if outline:
            outline = dict(outline,storey=level)
    token=_site_token(outline) if outline else None
    if token and (not outline.get("study") or any(not row["id"].startswith("lot-"+token+"-") for row in parcels)):
        raise ValueError
    _edit_drafting(model,{"linework":lines+parcels+([outline] if outline else [])})
    for i,entry in enumerate(items):
        frame = None
        if "parts" in entry:
            if len(model["bodies"])+len(entry["parts"])+int("body" in entry)>5000:
                raise ValueError
            model["bodies"].extend(_feature_rows(entry,token,i,level))
            recipe=entry["parts"][0]["feature"]["recipe"]
            frame=recipe.get("planFrame")
            if frame is None:
                if "body" in entry:
                    raise ValueError
                continue
            if (not isinstance(frame,dict) or frame.get("version")!=1 or ("roof" in entry and recipe["kind"]!="office")
                    or not isinstance(entry.get("body"),dict) or recipe["stage"]!="technical"
                    or any(p["role"] not in ("column","beam") for p in entry["parts"])):
                raise ValueError
        source=entry["body"]
        path,ring,depth=source["path_mm"],source["free_points_mm"],source["path_width_mm"]
        count,rise=source["storeys"]["count"],source["storeys"]["rise"]
        # A shaped programme owns the real wall contour. The rectangular
        # placement envelope remains in the frame recipe for replay.
        shaped=frame is not None and frame.get("layers") and recipe.get("planOrigin")==ring[0]
        envelope=recipe["ring"] if shaped else ring
        if (len(envelope)!=4 or not 3<=len(ring)<=128 or len(path)!=2 or not all(isinstance(p,list) and len(p)==2 and
                all(type(n) is int and abs(n)<=10**9 for n in p) for p in path+ring)
                or type(depth) is not int or not 1000<=depth<=80000 or type(count) is not int or not 1<=count<=30
                or type(rise) is not int or not 100<=rise<=20000 or count*rise>120000):
            raise ValueError
        import math
        if not 1000<=math.dist(*path)<=100000 or any(abs(math.dist(envelope[j],envelope[j+1])-depth)>3 for j in (0,2)):
            raise ValueError
        if shaped:
            (x,y),(a,b)=path
            length=math.dist(*path)
            for u,v in ring:
                along=((u-x)*(a-x)+(v-y)*(b-y))/length
                across=((u-x)*(b-y)-(v-y)*(a-x))/length
                if not -3<=along<=length+3 or abs(across)>depth/2+3:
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
        if frame is not None:
            plan=body.get("automatic",{})
            if frame.get("sections")==2 and (
                    plan.get("options",{}).get("construction")!=recipe["system"] or
                    recipe["system"]!="masonry" and any(
                        p["feature"]["member"]["system"]!=recipe["system"] for p in entry["parts"])):
                raise ValueError
            if recipe["system"]=="masonry" and (
                    frame.get("sections")!=2 or plan.get("options",{}).get("construction")!="masonry"
                    or any(p["role"]!="beam" or p["feature"]["member"]["system"]!="concrete"
                           for p in entry["parts"])):
                raise ValueError
            if (not isinstance(plan.get("program"),dict) or not isinstance(plan.get("programReport"),dict)
                    or recipe["count"]!=count or recipe["path"]!=path or recipe["ring"]!=envelope
                    or recipe["depth"]!=depth or frame.get("clear")!=rise
                    or frame.get("slab")!=number_slab(plan["options"])
                    or recipe["rise"]!=rise+frame["slab"] or plan["program"].get("count")!=count):
                raise ValueError
            group=f"site_{token}_{i}"
            name=str(source.get("label","Raumprogramm"))[:100]
            body.update(label=name,height_mm=count*recipe["rise"],
                        material_ref={"steel":"steel","timber":"engineered_wood","concrete":"reinforced_concrete","masonry":"brick"}[recipe["system"]],
                        preview_color=plan["options"].get("color",body["preview_color"]))
            body["storeys"]["kind"]={"hall":"industrial"}.get(recipe["kind"],recipe["kind"])
            if source["storeys"].get("kind") in ("residential","house"):
                body["storeys"]["kind"]=source["storeys"]["kind"]
        model["bodies"].append(dict(id=ref,storey=level,body=body,group=group if frame or "roof" in entry else "",name=name))
        if "roof" in entry:
            settings=entry["roof"].get("roof_config",{})
            pitch,overhang=settings.get("pitch",18),settings.get("overhang",1000)
            if type(pitch) not in (int,float) or not 5<=pitch<=80 or type(overhang) is not int or not 0<=overhang<=2000:
                raise ValueError
            # Reuse an individually edited roof when the host and the requested
            # roof settings have not changed. Its links and identity stay valid.
            if ref in previous_roofs and ref in previous_hosts:
                before = prior["study"]["rules"]
                host = previous_hosts[ref]
                if (host.get("free_points_mm")==ring and host.get("height_mm")==body["height_mm"]
                        and before.get("pitch")==pitch and before.get("overhang")==overhang/1000):
                    model["bodies"].extend(dict(old,group=group,name=name) for old in previous_roofs[ref])
                    continue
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
            roof=dict(base,height_mm=height,role="roof",label="Satteldach",preview_base_mm=body["height_mm"]-bearing,
                      preview_color="#b7644a",mesh_mm=dict(vertices=verts,faces=faces),roof_link=[dict(id=ref,index=1)],
                      roof_config=dict(type="gable",axis="auto",ring=ring,pitch=pitch,depth=200,overhang=overhang,bearing_mm=bearing,close=True))
            model["bodies"].append(dict(id="design_"+uuid.uuid4().hex,storey=level,body=roof,group=group,name=name))
    if len(model["bodies"])>5000 or len({b["id"] for b in model["bodies"]})!=len(model["bodies"]):
        raise ValueError
    if token:
        fingerprint = _feature_digest(model,_site_members(model,outline))
        if fingerprint:
            outline["study"]["rules"]["featureDigest"] = fingerprint
        else:
            outline["study"]["rules"].pop("featureDigest",None)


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
    feature = body.get("feature")
    if (body.get("array_member") or {}).get("linked") and any(k in command for k in ("height","count","reshape")):
        # A profile edit requires CAD's array command to update every linked member.
        raise SiteEditConflict
    if feature and feature.get("fixed"):
        raise SiteEditConflict
    for site in model.get("linework", []):
        if not site.get("study"):
            continue
        token = _site_token(site)
        if token and target["id"].startswith("design_" + token + "_"):
            site["study"]["metrics"]["stale"] = True
    # A display-only command keeps the measured member intact. Existing
    # modifications and the site's replacement guard are retained.
    appearance_only = set(command) <= {"revision", "id", "color", "wallHatch"}
    if feature and not appearance_only:
        # A detached part is no longer a trusted section of the original
        # parametric member. Keep its recipe for conflict review.
        feature["modified"] = True
        if any(k in command for k in ("height","dx","dy","dz")):
            feature.pop("member",None)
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
        if any(row.get("group") in model.get("lockedGroups", []) and not keep(row) for row in rows):
            raise ValueError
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
        # A manual geometry patch may carry the entire previous evaluation.
        # Opening a leaf (openStates) or changing a finish colour is visual only.
        previous = body.get("automatic")
        if (previous and plan.get("measureVersion") == 1
                and all(previous.get(k) == plan.get(k) for k in _REPORT_FIELDS)
                and previous.get("metrics", {}).get("cost") == plan.get("metrics", {}).get("cost")
                and any(previous.get(k) != plan.get(k) for k in (
                    "outline", "walls", "windows", "doors", "rooms", "roomWalls", "roomDoors", "overrides"))):
            _invalidate_evaluation(plan)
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
            if floors["count"] != mm("count"):
                _invalidate_evaluation(body.get("automatic") or {})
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
        if not request.content_length or request.content_length > 6 * 1024 * 1024:
            return jsonify(ok=False, error="command_size"), 413
        command = request.get_json(silent=True)
        if request.content_length > 1024 * 1024:
            site = command.get("createSite") if isinstance(command,dict) else None
            entries = site.get("buildings") if isinstance(site,dict) else None
            if (not isinstance(entries,list) or not entries
                    or not all(isinstance(e,dict) and "parts" in e for e in entries)):
                return jsonify(ok=False, error="command_size"), 413
        if not isinstance(command, dict) or type(command.get("revision")) is not int:
            return jsonify(ok=False, error="invalid_command"), 400
    try:
        url = _upstream_url(f"/api/v1/cad/core/projects/{core_id}/cad-model")
        headers = {"Accept":"application/json","X-CAD-Access":grant}
        if getattr(context,"app_project_id",None):
            headers["X-Vectoplan-Project-Id"] = context.app_project_id
        if getattr(context,"chunk_project_id",None):
            headers.update({"X-Vectoplan-Chunk-Project-Id":context.chunk_project_id,
                            "X-Vectoplan-World-Id":context.world_id})
        upstream = Request(url, headers=headers)
        with urlopen(upstream, timeout=_timeout_seconds()) as result:  # nosec B310
            data = json.loads(_read_limited(result))
        if not isinstance(data, dict) or data.get("ok") is not True or type(data.get("revision")) is not int:
            raise ValueError("Invalid CAD scene")
        if write:
            if command["revision"] != data["revision"]:
                return jsonify(ok=False, error="revision_conflict"), 409
            ticket = request.headers.get("X-Vectoplan-Filecloud-Access")
            if command.get("retryDelivery") is True:
                if set(command) != {"revision","retryDelivery"}:
                    return jsonify(ok=False,error="invalid_command"),422
                retry = Request(url+"/delivery", method="POST", headers=headers, data=b"")
                if ticket:
                    retry.add_unredirected_header("X-Vectoplan-Filecloud-Access", ticket)
                with urlopen(retry, timeout=_timeout_seconds()) as result:
                    return jsonify(json.loads(_read_limited(result)))
            try:
                model = data["model"]
                drawing = "floorBuildUp" in command or "linework" in command
                if "createPlan" in command or "createSite" in command or "districtStudy" in command or drawing:
                    if model is None:
                        model = dict(format="vectoplan-cad-model/1", bodies=[], cuts=[], planScale=[1,-1],
                                     building=dict(activeStoreyId="ground_floor", storeys=[
                                         dict(id="ground_floor", name="Erdgeschoss", elevationMm=0, heightMm=2645, floorBuildUpMm=170)]))
                    if "districtStudy" in command:
                        if set(command) != {"revision", "districtStudy"} or not isinstance(command["districtStudy"], dict):
                            return jsonify(ok=False, error="invalid_district_command"), 422
                        model["districtStudy"] = command["districtStudy"]
                    elif "createSite" in command:
                        _create_site(model,command["createSite"])
                    elif drawing:
                        _edit_drafting(model, command)
                    else:
                        _create_plan(model, command["createPlan"])
                else:
                    _edit_body(model, command)
                _link_plan_storeys(model)
                model["changeId"] = uuid.uuid4().hex
                content = json.dumps({"revision": data["revision"], "model": model}, allow_nan=False,
                                     ensure_ascii=False, separators=(",", ":")).encode()
                if len(content)>8*1024*1024:
                    return jsonify(ok=False,error="cad_model_too_large",message="CAD-Modell über 8 MiB."),413
            except SiteEditConflict:
                return jsonify(ok=False,error="site_edit_conflict",
                               message="Einzeländerungen oder fixierte Bauteile zuerst im CAD abgleichen."),409
            except (TypeError, ValueError, KeyError, IndexError, ArithmeticError, AttributeError):
                return jsonify(ok=False, error="invalid_body_edit"), 422
            update = Request(url, method="PUT", headers={**headers, "Content-Type":"application/json"}, data=content)
            if ticket:
                update.add_unredirected_header("X-Vectoplan-Filecloud-Access", ticket)
            with urlopen(update, timeout=_timeout_seconds()) as result:  # nosec B310
                saved = json.loads(_read_limited(result))
            if saved.get("ok") is not True or saved.get("revision") != data["revision"] + 1:
                raise ValueError("Invalid CAD update")
            return jsonify(ok=True, revision=saved["revision"], filecloud=saved.get("filecloud"),
                           filecloudPending=bool(saved.get("filecloudPending")))
        tag = f"cad-{core_id}-{data['revision']}"
        if data.get("filecloudPending"):
            tag += "-pending"
        if request.if_none_match.contains(tag):
            response = Response(status=304)
        else:
            model = data.get("model") or {}
            _link_plan_storeys(model)
            response = jsonify(revision=data["revision"], filecloudPending=bool(data.get("filecloudPending")),
                               districtStudy=model.get("districtStudy"),
                               bodies=model.get("bodies", []),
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
