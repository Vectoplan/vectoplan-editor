# Editor performance contract

Read `docs/render-architecture.md` before changing rendering, streaming, geometry,
cache identity, or editor tools. The documented limits distinguish hard limits
from soft limits; do not describe the latter as FPS or memory guarantees.

- Run `npm run check` for frontend changes. The production Docker build runs this
  same gate and the server artifact tests. For server changes run the relevant
  Python tests as well.
- Keep expensive render compilers in their workers. Exact editing/query data and
  model commands must remain independent of visual LOD. Include new expensive
  compiler modules in `performance/policy.json`.
- Do not add independent animation loops or workers without documenting their
  owner, cancellation, queue limit and budget, and updating the reviewed policy.
  Prefer existing scheduling and invalidation interfaces.
- Changes in the compiler dependency closure or package lock require a strictly
  newer `RENDER_COMPILER_VERSION`, then `npm run performance:accept-compiler`.
  Never auto-refresh the compiler lock during normal builds.
- Do not increase bundle limits, remove tests, weaken guards or broaden the
  policy merely to make a failing check pass. A necessary contract change needs
  a written reason and comparable measurements in the change description.
- Test concurrent completion, stale results, disposal, cache pressure and local
  invalidation when changing these paths. Measure real GPU/FPS behavior on a
  representative project when changing the rendered workload.
- A passing structural/CPU test is not an FPS measurement. Arbitrary camera trips
  cannot be compared as repeatable benchmarks. Report missing hardware, scene,
  quality or cache comparability explicitly.
