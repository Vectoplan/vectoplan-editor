import gzip
import io
import shutil
import time
from concurrent.futures import TimeoutError

from flask import Flask
import pytest

import routes.render as render_routes
from routes.access_context import EditorAccessError
from src.render_compiler import RenderArtifactCompiler


def client(monkeypatch, compiler):
    app = Flask(__name__)
    app.config["TESTING"] = True
    app.extensions["render_artifact_compiler"] = compiler
    app.register_blueprint(render_routes.render_bp)
    monkeypatch.setattr(render_routes, "require_project_access", lambda **_kwargs: None)
    return app.test_client()


def test_artifacts_require_project_view_access(monkeypatch):
    browser = client(monkeypatch, object())
    def deny(**_kwargs):
        raise EditorAccessError("project_context_mismatch", "Wrong project", 403)
    monkeypatch.setattr(render_routes, "require_project_access", deny)
    response = browser.get("/editor/api/render/projects/p/worlds/w/artifacts/" + "a" * 64)
    assert response.status_code == 403


def test_cache_is_scoped_by_project_and_world(tmp_path):
    compiler = RenderArtifactCompiler(tmp_path, tmp_path / "missing.mjs", max_bytes=10)
    try:
        compiler._path("p", "w", "a" * 64).write_bytes(b"private")
        assert compiler.read("p", "w", "a" * 64) == b"private"
        assert compiler.read("other", "w", "a" * 64) is None
        assert compiler.read("p", "other", "a" * 64) is None
    finally:
        compiler.close()


def test_route_rejects_invalid_context_before_compilation(monkeypatch):
    class NeverCompile:
        def compile(self, *_args):
            raise AssertionError("Invalid input must not reach the compiler")
    browser = client(monkeypatch, NeverCompile())
    response = browser.post("/editor/api/render/projects/p/worlds/w/artifacts/" + "a" * 64,
        json={"chunk": {"chunkSize": 16, "cells": [], "compilation": {"snapshot": {"projectId": "other", "worldId": "w"}}}})
    assert response.status_code == 400


def test_cached_artifact_response_is_binary_and_conditional(monkeypatch):
    class Cache:
        def read(self, *args):
            assert args == ("p", "w", "a" * 64)
            return b"artifact"
    browser = client(monkeypatch, Cache())
    url = "/editor/api/render/projects/p/worlds/w/artifacts/" + "a" * 64
    response = browser.get(url)
    assert response.data == b"artifact"
    assert response.content_type == "application/vnd.vectoplan.render-artifact"
    assert "private" in response.headers["Cache-Control"]
    assert browser.get(url, headers={"If-None-Match": response.headers["ETag"]}).status_code == 304


def test_disk_cache_obeys_byte_limit(tmp_path):
    compiler = RenderArtifactCompiler(tmp_path, tmp_path / "missing.mjs", max_bytes=10)
    try:
        for index in range(5):
            compiler._path("p", "w", str(index)).write_bytes(b"123456")
        compiler._trim()
        assert sum(file.stat().st_size for file in tmp_path.glob("*.vpr")) <= 10
    finally:
        compiler.close()


def test_hashed_assets_negotiate_gzip_without_changing_mime_or_cache_variants(tmp_path):
    assets = tmp_path / "editor" / "assets"
    assets.mkdir(parents=True)
    source = b"export const geometry = 1;" * 20
    (assets / "main-abcdefgh.js").write_bytes(source)
    (assets / "main-abcdefgh.js.gz").write_bytes(gzip.compress(source))
    app = Flask(__name__, static_folder=str(tmp_path), static_url_path="/static")
    app.register_blueprint(render_routes.render_bp)
    browser = app.test_client()
    url = "/static/editor/assets/main-abcdefgh.js"
    compressed = browser.get(url, headers={"Accept-Encoding": "gzip"})
    assert compressed.status_code == 200
    assert compressed.headers["Content-Encoding"] == "gzip"
    assert compressed.mimetype == "text/javascript"
    assert gzip.decompress(compressed.data) == source
    assert "immutable" in compressed.headers["Cache-Control"]
    assert "Accept-Encoding" in compressed.headers["Vary"]
    plain = browser.get(url, headers={"Accept-Encoding": "gzip;q=0"})
    assert plain.data == source
    assert "Content-Encoding" not in plain.headers
    assert plain.headers["ETag"] != compressed.headers["ETag"]
    assert browser.get(url, headers={"Accept-Encoding": "gzip", "If-None-Match": compressed.headers["ETag"]}).status_code == 304


def test_input_limit_also_applies_without_content_length(monkeypatch):
    browser = client(monkeypatch, object())
    response = browser.open("/editor/api/render/projects/p/worlds/w/artifacts/" + "a" * 64,
        method="POST", content_type="application/json", environ_overrides={
            "wsgi.input": io.BytesIO(b" " * (8 * 1024 * 1024 + 100)),
            "wsgi.input_terminated": True, "CONTENT_LENGTH": "",
        })
    assert response.status_code == 413


def test_compiler_deadline_includes_a_child_that_never_reads_stdin(tmp_path):
    node = shutil.which("node")
    if not node:
        pytest.skip("Node runtime is required")
    bundle = tmp_path / "blocked.mjs"
    bundle.write_text("setInterval(() => {}, 1000);", encoding="utf-8")
    compiler = RenderArtifactCompiler(tmp_path / "cache", bundle, node=node, timeout_seconds=.3)
    started = time.monotonic()
    try:
        with pytest.raises(TimeoutError):
            compiler.compile("p", "w", "a" * 64, {"large": "x" * (2 * 1024 * 1024)})
        assert time.monotonic() - started < 3
        assert compiler._process is None
        assert not list((tmp_path / "cache").glob("*.vpr"))
    finally:
        compiler.close()
