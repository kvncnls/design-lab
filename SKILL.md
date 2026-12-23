---
name: design-lab
description: Explore, compare and tune working UI, motion, marketing pages, graphics, illustration and visual identity. Use for design alternatives, art direction, visual research, repeated refinements, reference matching, asset conversion, hard-to-reach states, implementation benchmarks or a reusable development-only /lab. Supports standalone HTML, live controls, enter and exit animations, and requests like “Show the full journey on a canvas”.
metadata:
  version: "2.0.0"
---

# Design Lab

**Make ideas tangible. Make exploration effortless.**

## Find the decision

What should someone be able to see, try or use when you finish? Infer it from the conversation, project and existing work. Ask only when the answer would change what you build. Respect discussion, inspection, planning, research and diagnosis requests. Stop at the requested scope.

- **The change is clear.** “Reduce the gap by 4 px” or “Set the fade to 180 ms” means edit and verify, then stop. Skip new controls, variants and routes. The same applies to a specific measurement, combination or export.
- **The designer is still searching.** Try a sketch or working interaction. When asked for options, vary only what’s open. Respect the requested count.
- **Repeated guesses miss the same detail.** Identify what blocks judgment. Fix a known defect directly. Otherwise propose the smallest experiment that exposes the difference. Say what it shows, what the designer can change and what comes out. If already asked to build it, proceed.

Reuse the real component, technique and fixtures. Check what consumes the result before choosing an export format. Start with one repeatable action. Let the designer try it and return to the start.

## Follow the request

Read only the relevant guides. Combine them when needed. Follow intent even when the wording differs.

| What the designer wants | Where to start |
| --- | --- |
| “Show me other ways to do this” | [Explore](references/explore.md) concepts or executions. [Compare](references/compare.md) working candidates against the unchanged original when available. |
| “Keep B but try a different layout” | [Branch](references/rounds.md) from B. For “B’s lettering on A’s image”, show one [mixed draft](references/mix.md). Preserve both sources. |
| “Closer, but the spacing still feels off” | [Tune](references/tune.md) the unresolved values live. Infer [bounds, steps and units](references/tune.md#choose-useful-ranges). |
| “Let me retry that failure” | [Recreate the state](references/states.md) one action before the problem. |
| “Find a visual direction” or “Match this” | [Research](references/research.md) an open direction, [extract](references/extract.md) rules or [match](references/match.md) a specific target at the same size and state. |
| “Make more like this” or “Export this for the app” | [Generate](references/generate.md) reproducible variations or [convert](references/convert.md) existing material into the required format. |
| “Mark this issue” or “Which runs faster?” | [Capture feedback](references/evidence.md) or [benchmark](references/benchmark.md) comparable implementations. |

## Try and compare

Default to full-size Preview. Keep the subject visible while adjusting it, including on phones. Test with real, difficult content. Switch directions instantly at the same state and size. Give each equal care, a name, a distinct tradeoff and an independent draft. Match replays when comparing motion. Make edits reversible. Add [editing tools](references/editing.md) and [history](references/history.md) when useful.

**Pair every slider with a visible, labeled number input**, including custom sliders and timeline playheads. Keep both together on phones. Share units, bounds, step and draft. Dragging or typing updates both controls and the preview. Keep them in sync through reset, undo and preset changes.

Honor explicit canvas requests. “Show the full journey on a canvas” or “Map the entire flow” opens the [journey](references/journeys.md) with `expanded: true`. Show all reachable branches and recovery paths. Flag gaps and unverified transitions. For the happy path alone, verify the main success route. Group supported [component states](references/components.md) or arrange [independent drafts](references/canvas.md) when requested.

On canvas studies, put [Canvas and Preview](references/canvas.md#switch-between-canvas-and-preview) in the floating panel. Preview starts at the selected screen. Keep the study mounted, preserving drafts, step, pan and zoom.

## Tune motion

For **every animation**, including a [single fade](assets/timing-example.html), show **Duration, Easing and Start time** by default. A linked effect uses a signed offset from its event. Groups also get **Stagger** between starts. Keep zero editable. Apply this to every variant and effect even if only one value was mentioned.

For [two-way motion](references/tune.md#tune-enter-and-exit), always show **Enter and Exit** together. Focus the requested direction without hiding the other or changing its values. A [menu](assets/menu-example.html) has independent opening and closing controls in either state. Use the real defaults, sliders with live ms values, easing selector, blur in px where supported, replay and reset per direction. Test the real trigger and interruptions. Add a [shared timeline](references/timeline.md) for coordinating effects or scrubbing.

## Keep the lab separate

- Reuse the [workspace](references/workspace.md). List new `/lab/<slug>` pages once in the [index](references/index.md). Keep old `/proto` links working. Standalone HTML needs no route. Use native inputs or only the [browser tools](references/tooling.md) needed.
- Keep product actions in the preview. Distinguish viewer actions from designer settings. Keep tools grayscale and artwork, swatches and thumbnails in color.
- Group `/lab` meta controls in a [draggable panel](references/tooling.md#move-floating-controls). Support minimize, hide and visible reopen. Show the active shortcut (**Shift+H** by default). Let builders remap or disable it. Preserve position, minimized state and edits when hidden. Retain existing inline and docked layouts.
- Keep studies, editors and writers development-only. Protect private references, use permitted material and isolate real submissions, analytics, downloads and navigation.

## Verify and hand off

[Check](references/quality.md) the result at its intended size. Try real interactions and reset. A screenshot only verifies appearance. Give the result, how to try it, what persists and any unverified limits.

The designer chooses unless they delegate. Offer Soul for creative critique when available and useful. Distinguish preference from evidence and get approval before recording [reasons or broader rules](references/decisions.md). Preview leaves product defaults alone. [Save, export or apply](references/save-and-apply.md) only as requested, using exact selected values. Keep reusable studies unless asked to remove them.
