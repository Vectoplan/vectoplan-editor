from __future__ import annotations

from pathlib import Path
import json
import re
import threading

from flask import Blueprint, Response, current_app, jsonify, request, send_from_directory
from routes.access_context import EditorAccessError, access_error_response, require_project_access
from src.render_compiler import RenderArtifactCompiler, RenderCompilerBusy

render_bp = Blueprint("render_artifacts", __name__, url_prefix="/editor/api/render")
_initialization = threading.Lock()


@render_bp.before_app_request
def compressed_editor_assets():
    prefix = "/static/editor/assets/"
    if request.method not in {"GET", "HEAD"} or not request.path.startswith(prefix):
        return None
    relative = request.path[len(prefix):]
    if not re.search(r"-[A-Za-z0-9_-]{8,}\.(js|css|glb)$", relative):
        return None
    root = Path(current_app.static_folder) / "editor" / "assets"
    candidate = (root / (relative + ".gz")).resolve()
    if (request.accept_encodings["gzip"] > 0 and candidate.is_relative_to(root.resolve()) and candidate.is_file()):
        mime = "text/javascript" if relative.endswith(".js") else "text/css" if relative.endswith(".css") else "model/gltf-binary"
        response = send_from_directory(root, relative + ".gz", mimetype=mime, conditional=True, max_age=31536000)
        response.headers["Content-Encoding"] = "gzip"
        response.headers["Vary"] = "Accept-Encoding"
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        return response
    return None


@render_bp.after_app_request
def immutable_editor_assets(response):
    if request.path.startswith("/static/editor/assets/") and re.search(r"-[A-Za-z0-9_-]{8,}\.(js|css|glb)$", request.path):
        if response.status_code in {200, 304}:
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            response.vary.add("Accept-Encoding")
    return response


def _compiler() -> RenderArtifactCompiler:
    with _initialization:
        compiler = current_app.extensions.get("render_artifact_compiler")
        if compiler is None:
            compiler = RenderArtifactCompiler(
                Path(current_app.config.get("RENDER_ARTIFACT_CACHE_DIR", Path(current_app.instance_path) / "render-artifacts")),
                Path(current_app.config.get("RENDER_COMPILER_BUNDLE", Path(current_app.root_path) / "build" / "render_compiler.mjs")),
                str(current_app.config.get("RENDER_COMPILER_NODE", "node")),
            )
            current_app.extensions["render_artifact_compiler"] = compiler
        return compiler


@render_bp.route("/projects/<project>/worlds/<world>/artifacts/<key>", methods=["GET", "POST"])
def render_artifact(project: str, world: str, key: str):
    try:
        require_project_access(project_id=project, world_id=world, capability="view")
    except EditorAccessError as error:
        return access_error_response(error)
    if not re.fullmatch(r"[a-f0-9]{64}", key):
        return jsonify(ok=False, error="invalid_artifact_key"), 400
    if request.content_length and request.content_length > 8 * 1024 * 1024:
        return jsonify(ok=False, error="render_input_too_large"), 413
    compiler = _compiler()
    if request.method == "GET":
        data = compiler.read(project, world, key)
        if data is None:
            return jsonify(ok=False, error="render_artifact_missing"), 404
    else:
        body = request.stream.read(8 * 1024 * 1024 + 1)
        if len(body) > 8 * 1024 * 1024:
            return jsonify(ok=False, error="render_input_too_large"), 413
        try:
            payload = json.loads(body) if request.is_json else None
        except (ValueError, UnicodeError):
            payload = None
        if not isinstance(payload, dict):
            return jsonify(ok=False, error="invalid_render_input"), 400
        chunk = payload.get("chunk")
        if not isinstance(chunk, dict):
            return jsonify(ok=False, error="invalid_render_input"), 400
        compilation = chunk.get("compilation")
        snapshot = compilation.get("snapshot") if isinstance(compilation, dict) else None
        size = chunk.get("chunkSize")
        if (not isinstance(snapshot, dict) or snapshot.get("projectId") != project or snapshot.get("worldId") != world
            or not isinstance(size, int) or not 1 <= size <= 16
            or not isinstance(chunk.get("cells"), list) or len(chunk["cells"]) != size**3):
            return jsonify(ok=False, error="render_context_mismatch"), 400
        try:
            data = compiler.compile(project, world, key, chunk)
        except RenderCompilerBusy:
            return jsonify(ok=False, error="render_compiler_busy"), 429, {"Retry-After": "1"}
        except Exception:
            current_app.logger.warning("Render compiler unavailable; the client can use its worker.", exc_info=True)
            return jsonify(ok=False, error="render_compiler_unavailable"), 503
    response = Response(data, content_type="application/vnd.vectoplan.render-artifact")
    response.headers["Cache-Control"] = "private, max-age=31536000, immutable"
    response.set_etag(key)
    return response.make_conditional(request)
