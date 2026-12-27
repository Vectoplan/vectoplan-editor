from types import SimpleNamespace
import routes.cad as routes
from test_cad_automation_proxy import _client, _FakeUpstream


def test_appearance_preserves_measured_feature():
    feature = dict(version=1, scope="manual_77", key="north", member={"id":"glass"})
    body = dict(design="box", role="wall", feature=feature, height_mm=3000, center_mm=[0,0])
    model = dict(bodies=[dict(id="wall",body=body)])
    for edit in (dict(color="#002244"), dict(wallHatch="steel")):
        routes._edit_body(model, dict(id="wall",revision=1,**edit))
        assert "modified" not in feature and feature["member"]["id"] == "glass"
    routes._edit_body(model, dict(id="wall",revision=2,dx=300,color="#002255"))
    assert feature["modified"] and "member" not in feature
    routes._edit_body(model, dict(id="wall",revision=3,color="#224466"))
    assert feature["modified"]


def test_scene_is_scoped_and_revalidated(monkeypatch):
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    client = _client()
    assert client.get(url).status_code == 401
    assert client.put(url).status_code == 405

    def authorize(*, project_id, world_id, capability):
        assert capability in {"command","view"}
        assert (project_id, world_id) == ("chunk-1", "world-1")
        return SimpleNamespace(core_project_id="core-1", public=False, demo=False, read_only=True)

    def upstream(request, timeout):
        assert request.full_url == "http://cad.internal:5000/api/v1/cad/core/projects/core-1/cad-model"
        assert request.get_method() == "GET"
        assert request.get_header("X-cad-access") == headers["X-CAD-Access"]
        return _FakeUpstream({"ok": True, "revision": 7, "model": {"bodies": [{"id": "test"}]}})

    monkeypatch.setattr(routes, "require_project_access", authorize)
    monkeypatch.setattr(routes, "urlopen", upstream)
    headers = {"X-CAD-Access": "ro.1234567890." + "a" * 64}
    assert client.post(url, headers=headers, json={"revision": 7}).status_code == 403
    assert client.get(url, headers={"X-CAD-Access": "rw.1234567890."+"b"*64}).status_code == 403
    response = client.get(url+"?core_project_id=other", headers=headers)
    assert response.json["bodies"] == [{"id": "test"}]
    assert response.cache_control.no_store
    headers["If-None-Match"] = response.headers["ETag"]
    assert client.get(url, headers=headers).status_code == 304


def test_world_edit_preserves_links_groups_and_uses_the_cad_revision(monkeypatch):
    import json
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    client = _client()
    headers = {"X-CAD-Access": "rw.1234567890." + "a" * 64}
    saved = []
    def authorize(**kwargs):
        assert kwargs["capability"] == "command"
        return SimpleNamespace(core_project_id="core-1", app_project_id="app", public=False,
                               demo=False, read_only=False, can_edit=True, can_command=True)
    def upstream(request, timeout):
        assert request.full_url.endswith("/core-1/cad-model")
        if request.get_method() == "GET":
            return _FakeUpstream({"ok": True, "revision": 7, "model": {"sceneLinks": [1], "bodies": [
                {"id": "a", "body": {"height_mm": 6000, "storeys": {"count": 2, "rise": 3000}}},
                {"id": "roof", "body": {"roof_link": [{"id": "a"}], "preview_base_mm": 6000,
                 "roof_config": {"ring": [[1,2]]}, "center_mm": [1,2], "mesh_mm": {"vertices": [[1,0,2]]}}}
            ]}})
        assert request.get_header("X-vectoplan-project-id") == "app"
        saved.append(json.loads(request.data))
        return _FakeUpstream({"ok": True, "revision": 8})
    monkeypatch.setattr(routes, "require_project_access", authorize)
    monkeypatch.setattr(routes, "urlopen", upstream)
    data = {"id": "a", "count": 3, "dz": 500, "revision": 6}
    assert client.post(url, headers=headers, json=data).status_code == 409
    assert client.post(url, headers=headers, json=dict(data, revision=7, count=0)).status_code == 422
    assert client.post(url, headers=headers, json=dict(data, revision=7)).json["revision"] == 8
    assert len(saved) == 1 and saved[0]["revision"] == 7
    model = saved[0]["model"]
    assert model["sceneLinks"] == [1]
    building, roof = model["bodies"]
    assert building["body"]["height_mm"] == 9000 and building["transform"]["translateY"] == -500
    assert roof["body"]["preview_base_mm"] == 9000
    assert roof["body"]["mesh_mm"]["vertices"][0] == [1,0,502]

def test_shared_drafting_roundtrip(monkeypatch):
    import json
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    client = _client()
    headers = {"X-CAD-Access": "rw.1234567890." + "a" * 64}
    saved = {"ok": True, "revision": 0, "model": None}

    def upstream(request, timeout):
        if request.get_method() == "PUT":
            message = json.loads(request.data)
            assert saved["revision"] == message["revision"]
            saved.update(model=message["model"], revision=saved["revision"]+1)
        return _FakeUpstream(saved)

    monkeypatch.setattr(routes, "require_project_access", lambda **kw: SimpleNamespace(
        core_project_id="core-1", app_project_id="app", public=False, demo=False,
        read_only=False, can_edit=True, can_command=True))
    monkeypatch.setattr(routes, "urlopen", upstream)
    line = dict(id="l1", storey="ground_floor", type="line3d", a=[30,-15,0], b=[210,43,750])
    for row in (dict(line, type="unknown"), dict(line, storey="unknown"), dict(line, b=[10,20])):
        assert client.post(url, headers=headers, json=dict(revision=0,linework=[row])).status_code == 422
    assert client.post(url, headers=headers, json=dict(revision=0,linework=[line])).status_code == 200
    assert client.post(url, headers=headers, json=dict(revision=0,linework=[])).status_code == 409
    assert client.post(url, headers=headers, json=dict(revision=1,floorBuildUp={"storey":"ground_floor","mm":185})).status_code == 200
    result = client.get(url, headers=headers).json
    assert result["revision"] == 2 and result["linework"] == [line]
    assert result["storeys"][0]["floorBuildUpMm"] == 185


def test_mixed_district_storeys_follow_actual_heights():
    floors = [dict(id="base", elevationMm=0, heightMm=3000), dict(id="tower", elevationMm=3770, heightMm=3770)]
    house = dict(storeys=dict(count=3, rise=2770), automatic=dict(options=dict(slab=200)))
    volume = dict(storeys=dict(count=2, rise=6400), preview_base_mm=1100, mass=dict(openFrame=True))
    model = dict(building=dict(storeys=floors), bodies=[
        dict(id="design_qaaaaaa123456_0", storey="base", body=house),
        dict(id="design_volume", storey="base", body=volume)])
    for _ in range(2):
        routes._link_plan_storeys(model)
        elevations = {f["id"]: f["elevationMm"] for f in floors}
        assert [elevations[k] for k in house["storeys"]["levelIds"]] == [0, 2970, 5940]
        assert [elevations[k] for k in volume["storeys"]["levelIds"]] == [0, 7500]
        assert len(floors) == 5 and elevations["tower"] == 3770


def test_plan_levels_preserve_other_bodies_and_existing_storeys():
    levels=[dict(id="eg",elevationMm=0,heightMm=2770),dict(id="og",elevationMm=2770,heightMm=3000)]
    spec=dict(count=5,rise=3000)
    model={"building":{"storeys":levels},"bodies":[dict(storey="eg",body=dict(automatic={"units":[]},storeys=spec))]}
    routes._link_plan_storeys(model)
    assert spec["levelIds"]==[s["id"] for s in levels]
    assert len(levels)==5 and levels[1]["elevationMm"]==2770
    model["bodies"].append(dict(storey=levels[2]["id"],body={}))
    spec["count"]=1
    routes._link_plan_storeys(model)
    assert len(levels)==3 and levels[2]["id"]==model["bodies"][1]["storey"]
    assert spec["levelIds"]==["eg"]


def test_measured_plan_respects_project_finish_and_explicit_build_up():
    levels = [dict(id="eg", elevationMm=0, heightMm=3000, floorBuildUpMm=170),
              dict(id="og", elevationMm=3200, heightMm=3000, floorBuildUpMm=240)]
    plan = dict(measureVersion=1, options=dict(buildup=170), score=9, features=[0]*10,
                metrics=dict(net=26.12, cost=50000), buildingMetrics=dict(glass=12),
                programReport=dict(stage="roomStudies"))
    spec = dict(count=2, rise=3000, floorBuildUps=[None, 160])
    model = dict(building=dict(storeys=levels), bodies=[dict(storey="eg", body=dict(automatic=plan, storeys=spec))])
    routes._link_plan_storeys(model)
    assert plan["score"] == 9
    del spec["floorBuildUps"]
    routes._link_plan_storeys(model)
    assert plan["metrics"] == dict(net=26.12, stale=True)
    assert not {"features", "score", "buildingMetrics", "programReport"}.intersection(plan)


def test_finish_edit_respects_explicit_override_and_existing_levels():
    floors = [dict(id="eg", elevationMm=0, heightMm=3000, floorBuildUpMm=170),
              dict(id="extra", elevationMm=1800, heightMm=1500),
              dict(id="og", elevationMm=3200, heightMm=3000, floorBuildUpMm=160)]
    plan = dict(measureVersion=1, options=dict(count=2, rise=3000), score=9, metrics=dict(cost=50000))
    spec = dict(count=2, rise=3000, levelIds=["eg","og"], floorBuildUps=[None,160])
    model = dict(building=dict(storeys=floors), bodies=[
        dict(id="host", storey="eg", body=dict(automatic=plan, storeys=spec, preview_base_mm=125)),
        dict(id="roof", storey="og", body=dict(roof_link=[dict(id="host")],roof_config=dict(bearing_mm=300)))])
    routes._edit_drafting(model, dict(floorBuildUp=dict(storey="og",mm=260)))
    routes._link_plan_storeys(model)
    assert spec["levelIds"] == ["eg","og"] and plan["score"] == 9
    assert model["bodies"][1]["storey"] == "eg"
    assert model["bodies"][1]["body"]["preview_base_mm"] == 6225


def test_window_state_is_visual_but_changing_geometry_invalidates_copied_reports():
    from copy import deepcopy
    ring = [[0,0],[6000,0],[6000,4000],[0,4000]]
    plan = dict(schema="vp-floor/1", measureVersion=1, score=92, programReport=dict(stage="roomStudies"),
                outline=dict(points=ring), options=dict(count=1,rise=3000), metrics=dict(cost=6000),
                walls=[dict(a=ring[0], b=ring[1])], windows=[dict(wall=0,height=1300)], doors=[],units=[],cores=[])
    body = dict(free_points_mm=ring,storeys=dict(count=1,rise=3000),automatic=plan)
    model = dict(bodies=[dict(id="house",body=body)])
    visual = dict(plan,openStates={"0":{"window0":True}})
    routes._edit_body(model, dict(id="house",automatic=visual))
    assert body["automatic"]["score"] == 92
    edited = deepcopy(visual)
    edited["windows"][0]["height"] = 1100
    routes._edit_body(model, dict(id="house",automatic=edited))
    assert body["automatic"]["metrics"] == dict(stale=True)
    assert "programReport" not in body["automatic"]
    assert plan["windows"][0]["height"] == 1300


def test_import_measured_plan_keeps_first_vertex_and_eliminates_zero_edges():
    ring = [[0,0],[10000,0],[10000,8000],[0,8000]]
    plan = dict(schema="vp-floor/1", measureVersion=1, outline=dict(points=ring),
                options=dict(count=1,rise=3000,kind="office",color="#cccccc"),
                walls=[], windows=[], doors=[], units=[], cores=[])
    model = dict(building=dict(storeys=[dict(id="eg", elevationMm=0)]), bodies=[])
    placed = [[x+5000,y-400] for x,y in ring]
    routes._create_plan(model, dict(ring=[placed[0],*placed,placed[0]],automatic=plan))
    assert model["bodies"][0]["body"]["free_points_mm"] == placed


def test_create_plan_is_one_revision_and_keeps_roof_link(monkeypatch):
    import json
    client = _client()
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    grant = {"X-CAD-Access":"rw.1234567890." + "a"*64}
    saved = []
    def upstream(request, timeout):
        if request.get_method()=="GET":
            return _FakeUpstream({"ok":True,"revision":0,"model":None})
        saved.append(json.loads(request.data)["model"]["bodies"])
        return _FakeUpstream({"ok":True,"revision":1})
    monkeypatch.setattr(routes, "require_project_access", lambda **_: SimpleNamespace(
        core_project_id="core-1", app_project_id="app", public=False, demo=False,
        read_only=False, can_edit=True, can_command=True))
    monkeypatch.setattr(routes, "urlopen", upstream)
    ring=[[0,0],[42000,0],[42000,14000],[0,14000]]
    plan=dict(schema="vp-floor/1",options=dict(kind="office",color="#dddddd",count=7,rise=3000),
              outline=dict(points=ring),walls=[],windows=[],doors=[],units=[],cores=[])
    spec=dict(ring=[[x-20000,z+100] for x,z in ring],automatic=plan)
    spec["roof"]=dict(role="roof",design="box",preview_base_mm=21000)
    cmd=dict(revision=0,createPlan=spec)
    assert client.post(url,headers=grant,json=cmd).status_code==200
    building,roof=saved[0]
    assert building["body"]["height_mm"]==22400 and roof["body"]["preview_base_mm"]==22400
    assert building["body"]["storeys"]["levelIds"]==["ground_floor",*[f"upper_floor_{n}" for n in range(1,7)]]
    assert building["body"]["storeys"]["kind"]=="office"
    assert roof["body"]["roof_link"]==[dict(id=building["id"],index=1)]
    spec["ring"][0][0]+=100
    assert client.post(url,headers=grant,json=cmd).status_code==422
    assert len(saved)==1



def test_quarter_links_roofs_and_preserves_cad_configuration():
    import pytest
    model=dict(building=dict(storeys=[dict(id="ground_floor",elevationMm=0,heightMm=2645)]),bodies=[])
    shape=[[5500,-4500],[5500,4500],[-5500,4500],[-5500,-4500]]
    body=dict(path_mm=[[-5500,0],[5500,0]],free_points_mm=shape,path_width_mm=9000,storeys=dict(count=2,rise=2645))
    parcel=dict(id="lot1",type="parcel",a=[5500,-4500,0],b=[5500,4500,0],ring=shape,storey="ground_floor")
    routes._create_site(model,dict(storey="ground_floor",buildings=[dict(body=body,roof={})],parcels=[parcel]))
    routes._link_plan_storeys(model)
    unit,roof=model["bodies"]
    assert roof["body"]["roof_link"][0]["id"]==unit["id"]
    assert len(unit["body"]["storeys"]["levelIds"])==2 and model["linework"]==[parcel]
    routes._edit_body(model,dict(id=roof["id"],roofUpdate=dict(pv=True)))
    assert roof["body"]["solar"]["module"]["powerWp"]==440
    geom=dict(roof["body"],roof_config=dict(roof["body"]["roof_config"],pitch=31))
    routes._edit_body(model,dict(id=roof["id"],roofUpdate=dict(pv=False,geometry=geom,label="Satteldach")))
    assert roof["body"]["roof_config"]["pitch"]==31 and "solar" not in roof["body"]
    with pytest.raises(ValueError):
        routes._edit_body(model,dict(id=roof["id"],roofUpdate=dict(pv=True,geometry=dict(geom,preview_base_mm=0))))


def test_adjust_one_quarter_building_independently():
    import copy
    import pytest
    model=dict(building=dict(storeys=[dict(id="eg",elevationMm=0,heightMm=2645)]),bodies=[])
    def item(x):
        return dict(body=dict(path_mm=[[x,0],[x+11000,0]],free_points_mm=[
            [x+11000,-4500],[x+11000,4500],[x,4500],[x,-4500]],path_width_mm=9000,
            storeys=dict(count=2,rise=2645)),roof={},kind="complex")
    outline=dict(id="outline",type="district",a=[0,0,0],b=[35000,0,0],ring=[[0,0],[35000,0],[0,9000]],storey="eg")
    routes._create_site(model,dict(storey="eg",buildings=[item(0),item(22000)],parcels=[],outline=outline))
    unit,roof,*others=model["bodies"]
    assert model["linework"]==[outline] and unit["name"]=="Wohnanlage 1"
    before=copy.deepcopy(others)
    ring=[[12000,-5000],[12000,5000],[-1000,5000],[-1000,-5000]]
    updated=copy.deepcopy(roof["body"])
    updated["roof_config"]["ring"]=ring
    change=dict(ring=ring,path=[[-1000,0],[12000,0]],depth=10000,roof=updated)
    routes._edit_body(model,dict(id=unit["id"],reshape=change))
    assert unit["body"]["free_points_mm"]==roof["body"]["roof_config"]["ring"]==ring
    assert others==before
    with pytest.raises(ValueError):
        routes._edit_body(model,dict(id=unit["id"],reshape=dict(change,depth=6000)))


def test_delete_building_removes_only_its_linked_roof():
    rows = [
        {"id":"a","body":{"role":"building","storeys":{"count":3}}},
        {"id":"b","body":{"role":"building","storeys":{"count":2}}},
        {"id":"roof","body":{"role":"roof","roof_link":[{"id":"a","index":1}]}},
        {"id":"other","body":{"role":"roof","roof_link":[{"id":"b","index":1}]}},
        {"id":"free","body":{"role":"roof"}},
    ]
    model={"bodies":rows}
    routes._edit_body(model, {"id":"a","deleteBuilding":True})
    assert [r["id"] for r in model["bodies"]]==["b","other","free"]



def test_regenerate_study_and_remove_last_body():
    import pytest
    model=dict(building=dict(storeys=[dict(id="eg")]),bodies=[],linework=[])
    shape=[[10000,0],[10000,8000],[0,8000],[0,0]]
    def spec(token):
        base=dict(a=[0,0,0],b=[10000,0,0],storey="eg",ring=shape)
        return dict(storey="eg",buildings=[dict(body=dict(path_mm=[[0,4000],[10000,4000]],
                    free_points_mm=shape,path_width_mm=8000,storeys=dict(count=2,rise=2645)),roof={})],
                    parcels=[dict(base,id="lot-"+token+"-0",type="parcel")],
                    outline=dict(base,id="outline-"+token,type="district",study=dict(rules={},metrics={},
                                 zones=[dict(type="parking",ring=shape)])))
    first,second,neighbour=map(spec,("qabcdef123456","qabcdef123478","qabcdef123400"))
    routes._create_site(model,first)
    # A different token or level must never bypass the ground footprint.
    model["building"]["storeys"].append(dict(id="og",elevationMm=3770))
    neighbour["storey"]="og"
    for row in [*neighbour["parcels"], neighbour["outline"]]:
        row["storey"]="og"
    with pytest.raises(ValueError,match="überschneiden"):
        routes._create_site(model,neighbour)
    assert len(model["bodies"])==2 and len(model["linework"])==2
    def adjacent(points):
        return [[x+10000,y] for x,y in points]
    for row in [*neighbour["parcels"], neighbour["outline"]]:
        row.update(ring=adjacent(shape),a=[10000,0,0],b=[20000,0,0])
    neighbour["outline"]["study"]["zones"][0]["ring"]=adjacent(shape)
    body=neighbour["buildings"][0]["body"]
    body.update(free_points_mm=adjacent(shape),path_mm=adjacent(body["path_mm"]))
    routes._create_site(model,neighbour)
    assert all(r["storey"]=="eg" for r in model["bodies"]+model["linework"])
    neighbour["storey"]="eg"
    for row in [*neighbour["parcels"], neighbour["outline"]]:
        row["storey"]="eg"
    bad=dict(model["linework"][-1],ring=shape)
    with pytest.raises(ValueError,match="überschneiden"):
        routes._edit_drafting(model,{"linework":model["linework"][:-1]+[bad]})
    untouched=list(model["bodies"][2:])
    routes._create_site(model,dict(second,sketch=first["outline"]["id"]))
    assert len(model["bodies"])==4 and len(model["linework"])==4
    with pytest.raises(ValueError):
        routes._create_site(model,dict(second,sketch=first["outline"]["id"]))
    routes._edit_body(model,dict(id=model["bodies"][2]["id"],deleteBuilding=True))
    assert model["bodies"]==untouched and model["linework"]==neighbour["parcels"]+[neighbour["outline"]]
    model["linework"][0]["storey"]="og"
    routes._create_site(model,dict(neighbour,buildings=[],parcels=[],sketch=neighbour["outline"]["id"],remove=True))
    assert model["bodies"]==model["linework"]==[]



def test_remove_legacy_site_keeps_other_token_and_respects_separately_locked_roof():
    import copy
    import pytest
    ring = [[0,0],[18000,0],[18000,12000],[0,12000]]
    level = "ground_floor"
    body = dict(role="building",label="Haus 1",free_points_mm=ring,path_mm=[[0,6000],[18000,6000]],
                storeys={"count":1})
    old = dict(id="outline-cdef1245",type="district",storey=level,ring=ring,
               study=dict(zones=[dict(type="green",ring=ring,holes=[ring])],metrics={},rules={}))
    new = dict(old,id="outline-qabcdef123456")
    foreign = dict(id="design_qabcdef123456_0",storey=level,body=body)
    house = dict(foreign,id="design_old")
    roof = dict(id="roof",storey="og",group="locked",body=dict(role="roof",roof_link=[dict(id="design_old")]))
    model = dict(building=dict(storeys=[dict(id=level),dict(id="og")]),bodies=[house,roof,foreign],
                 linework=[old,new],lockedGroups=["locked"])
    saved = copy.deepcopy(model)
    deletion = dict(storey=level,buildings=[],parcels=[],outline=old,sketch=old["id"],remove=True)
    with pytest.raises(ValueError):
        routes._create_site(model,deletion)
    assert model==saved
    with pytest.raises(ValueError):
        routes._edit_body(model,dict(id=house["id"],deleteBuilding=True))
    assert model==saved
    model["lockedGroups"]=[]
    routes._create_site(model,deletion)
    assert model["bodies"]==[foreign] and model["linework"]==[new]


def test_wall_hatch_edit_preserves_the_body_and_rejects_non_walls():
    import pytest
    wall = {"role": "wall", "depth_mm": 240}
    model = {"bodies": [{"id": "w", "body": wall}]}
    routes._edit_body(model, {"id": "w", "wallHatch": "spz"})
    assert wall == {"role": "wall", "depth_mm": 240, "wallHatch": "spz"}
    with pytest.raises(ValueError):
        routes._edit_body(model, {"id": "w", "wallHatch": "url(untrusted)"})
    wall["role"] = "roof"
    with pytest.raises(ValueError):
        routes._edit_body(model, {"id": "w", "wallHatch": "masonry"})


def test_world_edit_scales_terraces_and_two_linked_roofs_independently():
    mesh = dict(vertices=[[x,h,z] for h in (4500,9000) for x,z in [(0,0),(5000,0),(0,6000)]],
                faces=[[0,1,2],[3,4,5]])
    host = dict(role="building",mesh_mm=mesh,mass=dict(usage="office"),height_mm=9000,
                storeys=dict(count=3,rise=3000,kind="office"),glass_faces=[0])
    rows = [dict(id="tower",storey="eg",body=host)]
    for i,y in enumerate([4500,9000]):
        roof = dict(role="roof",roof_config=dict(bearing_mm=150),preview_base_mm=y-150,
                    roof_link=[dict(id="tower",index=i)])
        rows.append(dict(id=f"roof{i}",storey="eg",body=roof))
    model = dict(building=dict(storeys=[dict(id="eg",heightMm=3000,elevationMm=0)],
                               activeStoreyId="eg"),bodies=rows)
    for count in (5,2,3):
        routes._edit_body(model,dict(id="tower",count=count))
        routes._link_plan_storeys(model)
        assert [r["body"]["preview_base_mm"]+150 for r in rows[1:]] == [count*1500,count*3000]
        assert host["mesh_mm"]["vertices"][0][1] == count*1500
        assert host["glass_faces"] == [0]
        assert len(model["building"]["storeys"]) == len(host["storeys"]["levelIds"]) == count

def test_plan_slab_uses_same_limits_as_generator_and_level_binding():
    import pytest
    for thickness in [100, 400, 500, 1000]:
        assert routes.number_slab({"slab": thickness}) == thickness
    for thickness in [99, 1001, 200.5, True]:
        with pytest.raises(ValueError):
            routes.number_slab({"slab": thickness})


def feature_site(stage="technical"):
    token = "qabcdef123456"
    ring = [[18000,0],[18000,12000],[0,12000],[0,0]]
    recipe = dict(version=1,kind="office",stage=stage,pattern="standard",count=2,rise=3200,
                  grid=6000,depth=12000,path=[[0,6000],[18000,6000]],ring=ring,
                  system="steel",roofSystem="steel")
    feature = dict(version=1,key="east_beam-0",zone="hall",scope="site_"+token+"_0",revision=1,recipe=recipe)
    if stage == "technical":
        feature["member"] = dict(a=[0,100,50],b=[4000,100,50],width=100,depth=200,system="steel")
    mesh = dict(vertices=[[x,y,z] for x in (0,4000) for y,z in [(0,0),(0,100),(200,100),(200,0)]],
                faces=[[0,1,2,3],[7,6,5,4],[1,0,4,5],[2,1,5,6],[3,2,6,7],[0,3,7,4]])
    body = dict(design="box",role="beam" if stage=="technical" else "body",
                center_mm=[2000,50],width_mm=4000,depth_mm=100,height_mm=200,preview_base_mm=0,
                label="Riegel",material_ref="steel",preview_color="#456789",sides=4,top_pct=100,
                turn_deg=0,radius_mm=0,twist_deg=0,shear_x_mm=0,shear_z_mm=0,slope_mm=0,
                mesh_mm=mesh,feature=feature)
    outline = dict(id="outline-"+token,type="district",storey="ground_floor",a=[0,0,0],b=[18000,12000,0],
                   ring=ring,study=dict(rules={},metrics={},zones=[]))
    return dict(storey="ground_floor",buildings=[dict(kind="office",parts=[body])],parcels=[],outline=outline)


def test_facade_study_keeps_both_edits_across_revisions_without_touching_frame(monkeypatch):
    import json
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    client = _client()
    headers = {"X-CAD-Access": "rw.1234567890." + "a" * 64}
    saved = {"ok": True, "revision": 0, "model": None}

    def upstream(request, timeout):
        if request.get_method() == "PUT":
            message = json.loads(request.data)
            assert message["revision"] == saved["revision"]
            saved.update(model=message["model"], revision=saved["revision"]+1)
        return _FakeUpstream(saved)

    monkeypatch.setattr(routes, "require_project_access", lambda **kw: SimpleNamespace(
        core_project_id="core-1", app_project_id="app", public=False, demo=False,
        read_only=False, can_edit=True, can_command=True))
    monkeypatch.setattr(routes, "urlopen", upstream)
    spec = feature_site()
    assert client.post(url, headers=headers, json=dict(revision=0, createSite=spec)).status_code == 200
    first = client.get(url, headers=headers).json
    rows = first["linework"]
    field = dict(faceId="south", rectMm=[0,900,1500,1800])
    state = dict(panel="natura12", profile="therm76", pitch="1800", pitchB="1200", glass="48",
                 edits=dict(A=[dict(field, kind="F04")], B=[dict(field, kind="F01")]), pins=[])
    key = json.dumps(["office", "standard", "Büro", "B1"], separators=(",", ":"), ensure_ascii=False)
    both = json.dumps(dict(schema="vp-facade-edit/1", records=[[key, state]]))
    rows[0]["study"]["rules"]["facadeDesign"] = both
    assert client.post(url, headers=headers, json=dict(revision=1, linework=rows)).status_code == 200
    del rows[0]["study"]["rules"]["facadeDesign"]
    assert client.post(url, headers=headers, json=dict(revision=1, linework=rows)).status_code == 409
    after = client.get(url, headers=headers).json
    assert after["revision"] == 2 and after["bodies"] == first["bodies"]
    assert after["linework"][0]["study"]["rules"]["facadeDesign"] == both


def test_feature_study_roundtrip_and_detached_part(monkeypatch):
    import json
    url = "/editor/api/cad/projects/chunk-1/worlds/world-1/scene"
    client = _client()
    headers = {"X-CAD-Access": "rw.1234567890." + "a" * 64}
    saved = {"ok": True, "revision": 0, "model": None}

    def upstream(request, timeout):
        if request.get_method() == "PUT":
            message = json.loads(request.data)
            assert saved["revision"] == message["revision"]
            saved.update(model=message["model"], revision=saved["revision"]+1)
        return _FakeUpstream(saved)
    monkeypatch.setattr(routes, "require_project_access", lambda **kw: SimpleNamespace(
        core_project_id="core-1", app_project_id="app", public=False, demo=False,
        read_only=False, can_edit=True, can_command=True))
    monkeypatch.setattr(routes, "urlopen", upstream)

    def send(**data):
        return client.post(url, headers=headers, json=dict(revision=saved["revision"],**data))

    spec = feature_site("form")
    assert send(createSite=spec).status_code == 200
    assert saved["model"]["bodies"][0]["body"]["role"] == "body"
    replacement = dict(feature_site(),sketch=spec["outline"]["id"])
    assert send(createSite=replacement).status_code == 200
    model = client.get(url, headers=headers).json
    row, = model["bodies"]
    assert row["id"] == "design_qabcdef123456_0_k_east_ubeam_d0" and row["group"] == "site_qabcdef123456_0"
    assert row["body"]["feature"]["member"]["system"] == "steel"
    assert model["linework"][0]["study"]["rules"]["featureDigest"]
    assert send(createSite=replacement).status_code == 200
    assert send(id=row["id"],dx=100).status_code == 200
    detached = saved["model"]["bodies"][0]["body"]["feature"]
    assert detached["modified"] and "member" not in detached
    assert saved["model"]["linework"][0]["study"]["metrics"]["stale"]
    assert send(createSite=replacement).json["error"] == "site_edit_conflict"
    assert send(id=row["id"],dx=100,padding="x"*1048576).status_code == 413
    assert send(createSite=dict(replacement,buildings=[],remove=True)).status_code == 200
    assert saved["model"]["bodies"] == saved["model"]["linework"] == []


def test_feature_study_rejects_bad_groups_atomically():
    import copy
    import pytest
    model = dict(building=dict(storeys=[dict(id="ground_floor")]),bodies=[])
    routes._create_site(model,feature_site())
    baseline = copy.deepcopy(model)
    for problem in ("scope","version","duplicate","member","mesh","stage","system","party","missing"):
        spec = feature_site()
        spec["sketch"] = spec["outline"]["id"]
        parts = spec["buildings"][0]["parts"]
        body = parts[0]
        if problem == "scope":
            body["feature"]["scope"] = "site_qabcdef123457_0"
        if problem == "version":
            body["feature"]["version"] = True
        if problem == "duplicate":
            parts.append(copy.deepcopy(body))
            del parts[-1]["feature"]["recipe"]
        if problem == "member":
            body["feature"]["member"]["depth"] = 0
        if problem == "mesh":
            body["mesh_mm"]["faces"][0][0] = 15
        if problem == "stage":
            body["feature"]["recipe"]["stage"] = "form"
        if problem == "system":
            body["feature"]["recipe"]["roofSystem"] = "masonry"
        if problem == "party":
            body["feature"]["recipe"]["partyEdges"] = [True]
        if problem == "missing":
            del body["feature"]["member"]
        with pytest.raises(ValueError):
            routes._create_site(model,spec)
        assert model == baseline


def test_feature_study_replan_respects_cad_edits_and_stale():
    import pytest
    for problem in ("stale","modified","style","transform","fixed","missing"):
        model = dict(building=dict(storeys=[dict(id="ground_floor")]),bodies=[])
        routes._create_site(model,feature_site())
        outline = model["linework"][0]
        row = model["bodies"][0]
        if problem == "stale":
            outline["study"]["metrics"]["stale"] = True
        if problem in ("modified","fixed"):
            row["body"]["feature"][problem] = True
        if problem == "style":
            row["body"]["preview_color"] = "#000000"
        if problem == "transform":
            row["transform"] = dict(translateY=57)
        if problem == "missing":
            model["bodies"] = []
        with pytest.raises(routes.SiteEditConflict):
            routes._create_site(model,dict(feature_site(),sketch=outline["id"]))
