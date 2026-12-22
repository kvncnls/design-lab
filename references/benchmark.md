# Compare implementations

Use this guide when a technical choice or a measured bottleneck could change the design. Use [visual comparison](compare.md) for differences of taste.

## Define a fair test

State the user-visible outcome, the required fidelity and what would change the decision. Use existing project budgets. If none exist, compare with the current baseline and report the trade-off. For a slowdown, reproduce and profile the baseline first. If data processing consumes the frame, test that path before rewriting the renderer. A targeted fix may need only a before-and-after measurement.

For a consequential architecture decision with no clear precedent, default to two or three [competing approaches](compare.md). Name the cost each should reduce, the risk it introduces and how to check both. A cache might shorten frame times but increase memory use. A worker might keep input responsive but deliver stale results. Test those predictions on the same sequence, including interruptions.

When comparing a coin rendered with SVG, Canvas and WebGL, match its geometry, lighting, size, pixel ratio, seed, rotation sequence and interaction. Check the same frame and the same accessibility behavior. Flag omitted effects before comparing speed.

## Measure only what matters

Pick the primary symptom and the smallest set of measures that can explain it. The rows below are alternatives. For sluggish scrubbing, start with input delay and a frame trace on the affected device. Add a memory test only if repeated use or a suspected leak matters.

| Question | Evidence to collect |
| --- | --- |
| How soon does it appear? | Initial bytes, extra dependencies, startup and first visible output |
| Does it respond smoothly? | Input-to-visible-update delay, frame times during the same gesture, long frames and main-thread work |
| Does repeated use get expensive? | Memory and active resources before and after repeated mount and cleanup |

Use the same build, browser, device, viewport and workload. Measure one candidate at a time. Synchronized previews compete for resources. Run repeated trials, vary order when it matters, and distinguish cold starts from warmed interactions. Reset between trials. Cancel frames, listeners, timers and observers, terminate workers and release graphics resources.

If live inspection helps, graph a relevant value such as scroll position or frame time with a development-only monitor. Sample only while visible, bound the history and keep readings out of presets. For a benchmark, repeat the same workload with the monitor and gallery capture disabled to check their overhead. Use the project’s profiler or browser tools for measurements.

Keep measurement code out of product imports. For production cost claims, verify the selected path in the real optimized product or an equivalent isolated build. Keep public lab routes disabled. Label development observations accordingly.

## Report the choice

Report run count, units and observed spread for each implementation. Avoid precise tail percentiles from a handful of samples. Include conditions, fixture, seed if relevant, revision and repeat steps. Explain cache, throttling, device or instrumentation limits. Mark unavailable measures as unknown. Weigh fidelity, browser support and maintenance cost alongside performance. Recommend the simplest option supported by the evidence. If the results are inconclusive, name the next test that could settle the choice. [Record the decision](decisions.md) once made.
