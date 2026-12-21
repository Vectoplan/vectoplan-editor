// Public Editor viewport API. Pass the caller's Three instance so every object
// (including controls and raycasters) shares the same Three revision and context.
export function createEditorRenderer(T, canvas, { alpha = false, antialias = false, clearColor = null, shadows = false } = {}) {
  const renderer = new T.WebGLRenderer({
    canvas, alpha, antialias,
    powerPreference: "high-performance",
  });
  if (clearColor != null) renderer.setClearColor(new T.Color(clearColor), 1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = shadows;
  return renderer;
}

// Orthographic modelling surface. The host owns invalidation and frame scheduling.
// No terrain streaming, physics or navigation loop is required in a model window.
export function createModelViewport(T, host, invalidate) {
  const canvas = document.createElement("canvas");
  const renderer = createEditorRenderer(T, canvas, { alpha: true, antialias: true });
  host.prepend(canvas);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 100000);
  camera.position.set(10, 9, 13);
  const orbit = new T.OrbitControls(camera, canvas);
  orbit.minZoom = .002;
  orbit.maxZoom = 1000;
  orbit.addEventListener("change", invalidate);
  orbit.update();
  let span = 15;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    if (canvas.width !== Math.floor(w*dpr) || canvas.height !== Math.floor(h*dpr))
      renderer.setSize(w, h, false);
    const half = span * w / h / 2;
    Object.assign(camera, { left: -half, right: half, top: span/2, bottom: -span/2 });
    camera.updateProjectionMatrix();
    invalidate();
  }
  function frameBounds(box, direction) {
    if (box.isEmpty()) return;
    const size = box.getSize(new T.Vector3()), center = box.getCenter(new T.Vector3());
    const vector = ({ top: [0,1,.00001], front: [0,0,1], side: [1,0,0], iso: [.8,.85,1.25] })[direction];
    const dir = vector ? new T.Vector3(...vector) : camera.position.clone().sub(orbit.target);
    const aspect = host.clientWidth / host.clientHeight || 1;
    span = Math.max(.15, size.length() * 1.08 / Math.min(1, aspect));
    camera.zoom = 1;
    orbit.target.copy(center);
    camera.position.copy(center).add(dir.normalize().multiplyScalar(Math.max(30, span*1.6)));
    orbit.update();
    resize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  return {
    scene, camera, canvas, orbit, resize, frameBounds,
    setShadows(enabled) { renderer.shadowMap.enabled = Boolean(enabled); },
    render(view = camera) { renderer.render(scene, view); },
    dispose() {
      observer.disconnect();
      orbit.removeEventListener("change", invalidate);
      orbit.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
