"""Disposable render projections. Never writes Chunk/Core/project state."""
from __future__ import annotations

import atexit
import base64
from concurrent.futures import ThreadPoolExecutor, TimeoutError
import hashlib
import json
import os
from pathlib import Path
import subprocess
import threading
import time


class RenderCompilerBusy(RuntimeError):
    pass


class RenderArtifactCompiler:
    def __init__(self, root: Path, bundle: Path, node: str = "node", max_bytes: int = 2 * 1024**3, timeout_seconds: float = 20):
        self.root, self.bundle, self.node, self.max_bytes = root, bundle, node, max_bytes
        self.root.mkdir(parents=True, exist_ok=True)
        self._slots = threading.BoundedSemaphore(2)
        self._lock = threading.Lock()
        self._process = None
        self._reader = ThreadPoolExecutor(max_workers=1, thread_name_prefix="render-compiler")
        self._writes = 0
        self.timeout_seconds = timeout_seconds
        atexit.register(self.close)

    def _path(self, project: str, world: str, key: str) -> Path:
        scoped = hashlib.sha256(f"{project}\0{world}\0{key}".encode()).hexdigest()
        return self.root / f"{scoped}.vpr"

    def read(self, project: str, world: str, key: str) -> bytes | None:
        path = self._path(project, world, key)
        try:
            data = path.read_bytes()
            os.utime(path, None)
            return data
        except FileNotFoundError:
            return None

    def compile(self, project: str, world: str, key: str, chunk: dict) -> bytes:
        cached = self.read(project, world, key)
        if cached is not None:
            return cached
        if not self._slots.acquire(blocking=False):
            raise RenderCompilerBusy("Render compiler queue is full.")
        try:
            with self._lock:
                cached = self.read(project, world, key)
                if cached is not None:
                    return cached
                if not self.bundle.is_file():
                    raise RuntimeError("Render compiler bundle is unavailable.")
                if self._process is None or self._process.poll() is not None:
                    self._process = subprocess.Popen(
                        [self.node, "--max-old-space-size=512", str(self.bundle)],
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                        creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
                    )
                process = self._process
                try:
                    message = json.dumps({"key": key, "chunk": chunk}, separators=(",", ":")).encode() + b"\n"
                    def exchange():
                        process.stdin.write(message)
                        process.stdin.flush()
                        return process.stdout.readline(48 * 1024 * 1024)
                    # The deadline includes a blocked pipe write when a child
                    # has stopped reading, not just waiting for its response.
                    future = self._reader.submit(exchange)
                    result = json.loads(future.result(timeout=self.timeout_seconds))
                    if not result.get("ok"):
                        raise RuntimeError(result.get("error", "Render compilation failed."))
                    data = base64.b64decode(result["data"], validate=True)
                    if len(data) > 32 * 1024 * 1024:
                        raise RuntimeError("Render artifact exceeds its allocation limit.")
                except (TimeoutError, ValueError, OSError, RuntimeError):
                    process.kill()
                    process.wait(timeout=5)
                    self._process = None
                    raise
                path = self._path(project, world, key)
                temporary = path.with_suffix(f".{os.getpid()}.tmp")
                temporary.write_bytes(data)
                temporary.replace(path)
                self._writes += 1
                self._trim()
                return data
        finally:
            self._slots.release()

    def _trim(self):
        files = []
        for path in self.root.glob("*.vpr"):
            try:
                stat = path.stat()
                files.append((stat.st_mtime, stat.st_size, path))
            except FileNotFoundError:
                continue  # Another web worker may have trimmed the same cache.
        files.sort(reverse=True)
        used = 0
        for _modified, size, path in files:
            used += size
            if used > self.max_bytes:
                path.unlink(missing_ok=True)

    def close(self):
        process = self._process
        if process is not None and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                process.kill()
        self._reader.shutdown(wait=False, cancel_futures=True)
