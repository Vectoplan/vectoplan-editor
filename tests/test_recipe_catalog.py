"""Exercise the project's real, signed HttpOnly cookie. No real CAD requests."""

from email.message import Message
from io import BytesIO
import json
import time
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.response import addinfourl

import pytest
from flask import Flask

from routes import access_context
from routes.cad import cad_bp


PATH = "/editor/api/cad/library/recipes"
URL = PATH + "?chunk_project_id=chunk-1"
CAD = "http://cad.invalid/api/v1/cad/library/recipes"
SECRET = "editor-offline-cookie-test-secret-only"
KEY = "a" * 32
TEMPLATE = {
    "format": "vectoplan-recipe/1", "name": "Halle mit Büro",
    "recipe": dict(kind="hall", pattern="standard", count=2, rise=3600, grid=6000,
                   stage="form", system="steel", roofSystem="steel", params={}),
}


@pytest.fixture
def proxy():
    app = Flask(__name__)
    app.config.update(TESTING=True, VECTOPLAN_EDITOR_ACCESS_TICKET_SECRET=SECRET,
                      VECTOPLAN_EDITOR_CAD_SERVICE_INTERNAL_URL="http://cad.invalid",
                      VECTOPLAN_EDITOR_CAD_AUTOMATION_TIMEOUT_SECONDS=5)
    app.register_blueprint(cad_bp)
    with patch("urllib.request.build_opener") as build:
        yield app.test_client(), build.return_value.open


def login(client, *, readonly=False, expired=False, **overrides):
    claims = dict(app_project_id="app-1", chunk_project_id="chunk-1", core_project_id="core-1",
                  world_id="world-1", auth_user_id="local-1", role="viewer" if readonly else "editor",
                  can_view=True, read_only=readonly, can_edit=not readonly, can_command=not readonly)
    context = access_context.EditorAccessContext.from_claims({**claims, **overrides})
    issued_at = time.time() - (90000 if expired else 0)
    with client.application.app_context(), patch("routes.access_context.time.time", return_value=issued_at):
        ticket, _ = access_context._mint_session_ticket(context)
    client.set_cookie(access_context._ticket_cookie_name(context.chunk_project_id), ticket,
                      path="/editor", httponly=True)
    return ticket


def grants(mode="rw", core="core-1"):
    # The Editor checks the signed ticket and scope. CAD verifies both grant
    # signatures and deadlines before it contacts the Library.
    expiry = int(time.time()) + 600
    return {"X-CAD-Access": f"{mode}.{expiry}." + "a" * 64,
            "X-Recipe-Access": "b" * 64 + f".{core}.{mode}.{expiry}." + "c" * 64}


def upstream(payload, code=200, mime="application/json"):
    headers = Message()
    headers["Content-Type"] = mime
    headers["X-Service-API-Key"] = "internal-service-token"
    headers["Set-Cookie"] = "internal=cad"
    body = BytesIO(payload if isinstance(payload, bytes) else json.dumps(payload).encode())
    if code != 200:
        return HTTPError(CAD, code, "upstream", headers, body)
    return addinfourl(body, headers, CAD, code)


def assert_private(response, ticket, headers):
    raw = response.data + str(response.headers).encode()
    for value in (SECRET, ticket, "internal-service-token", "internal=cad", *headers.values()):
        assert value.encode() not in raw
    assert response.cache_control.no_store


def test_catalog_requires_current_project_cookie(proxy):
    client, send = proxy
    assert client.get(URL, headers=grants()).status_code == 401
    login(client, expired=True)
    assert client.get(URL, headers=grants()).status_code == 401
    login(client)
    assert client.get(PATH + "?chunk_project_id=chunk-2", headers=grants()).status_code == 401
    assert client.get(URL, headers=grants(core="core-2")).status_code == 403
    assert client.get(URL, headers={"X-Recipe-Access": "invalid"}).status_code == 403
    assert client.get(URL + "&tenant=other", headers=grants()).status_code == 400
    assert client.put(URL, headers=grants(), json={"name": "a" * 8192}).status_code == 413
    send.assert_not_called()


@pytest.mark.parametrize("flags", [{"public": True}, {"demo": True}, {"core_project_id": ""}])
def test_unbound_or_public_context_cannot_read_private_recipes(proxy, flags):
    client, send = proxy
    login(client, readonly=True, **flags)
    assert client.get(URL, headers=grants("ro")).status_code == 403
    assert client.put(URL, headers=grants(), json=TEMPLATE).status_code == 403
    send.assert_not_called()


@pytest.mark.parametrize("flags", [{"readonly": True}, {"can_edit": False}, {"can_command": False}])
def test_writer_needs_both_edit_and_command_rights(proxy, flags):
    client, send = proxy
    login(client, **flags)
    assert client.put(URL, headers=grants(), json=TEMPLATE).status_code == 403
    assert client.get(URL, headers=grants()).status_code == 403
    send.assert_not_called()


@pytest.mark.parametrize("query,body", [
    ("", {"items": []}),
    (f"id={KEY}", {"items": [{"version": 2}, {"version": 1}]}),
    (f"id={KEY}&version=2", {"item": dict(TEMPLATE, id=KEY, version=2)}),
])
def test_catalog_and_revision_selector_forward_only_cad_grants(proxy, query, body):
    client, send = proxy
    ticket = login(client, readonly=True)
    headers = grants("ro")
    send.return_value = upstream(dict(body, edit=False))
    response = client.get(URL + ("&" + query if query else ""), headers={
        **headers, "Authorization": "Bearer browser", "X-Service-API-Key": "caller-value",
    })
    assert response.status_code == 200 and response.json == dict(body, edit=False)
    assert_private(response, ticket, headers)
    request = send.call_args.args[0]
    assert request.full_url == CAD + ("?" + query if query else "")
    assert request.get_method() == "GET" and request.data is None
    assert send.call_args.kwargs["timeout"] == 5
    assert {k.lower(): v for k, v in request.header_items()} == {
        "x-cad-access": headers["X-CAD-Access"], "x-recipe-access": headers["X-Recipe-Access"],
        "content-type": "application/json",
    }


def test_save_and_rejected_stale_update_preserve_status_and_versions(proxy):
    client, send = proxy
    ticket, headers = login(client), grants()
    data = dict(TEMPLATE, id=KEY, version=3)
    for partial in (grants("ro"), {**headers, "X-CAD-Access": grants("ro")["X-CAD-Access"]}):
        assert client.put(URL, headers=partial, json=data).status_code == 403
    send.assert_not_called()
    saved = {"item": dict(data, version=4, builtin=False), "edit": True}
    send.side_effect = [upstream(saved), upstream({"message": "Inzwischen geändert."}, 409)]
    result = client.put(URL, headers=headers, json=data)
    assert result.status_code == 200 and result.json == saved
    assert_private(result, ticket, headers)
    request = send.call_args.args[0]
    assert request.data and json.loads(request.data) == data
    assert request.full_url == CAD and request.get_method() == "PUT"
    conflict = client.put(URL, headers=headers, json=data)
    assert conflict.status_code == 409 and conflict.json["message"] == "Inzwischen geändert."
    assert_private(conflict, ticket, headers)
    assert send.call_count == 2


def test_cad_denial_and_transport_errors_never_replay_or_disclose_grants(proxy):
    client, send = proxy
    ticket, headers = login(client), grants()
    send.side_effect = [upstream({"message": "Berechtigung abgelaufen."}, 403),
                        URLError(SECRET), upstream(b"x" * 4194305), upstream(b"<html>", mime="text/html")]
    denied = client.get(URL, headers=headers)
    assert denied.status_code == 403
    assert_private(denied, ticket, headers)
    for _ in range(3):
        unavailable = client.get(URL, headers=headers)
        assert unavailable.status_code == 503
        assert SECRET not in unavailable.get_data(as_text=True)
    assert send.call_count == 4
