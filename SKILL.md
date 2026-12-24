---
name: design-lab
description: Explore, compare and tune working UI, motion, marketing pages, graphics, illustration and visual identity. Use for design alternatives, art direction, visual research, repeated refinements, reference matching, asset conversion, hard-to-reach states, implementation benchmarks or a reusable development-only /lab. Supports standalone HTML, live controls, saved tuning, enter and exit animations, and requests like “Show the full journey on a canvas”.
metadata:
  version: "2.2.0"
---

# Design Lab

**Make ideas tangible. Make exploration effortless.**

## Find the decision

Infer the decision from context. Ask only when it changes the work. Respect discussion, inspection, planning, research and diagnosis requests.

- **Clear request.** “Set the fade to 180 ms” means edit and verify, then stop. Keep precise measurements, combinations and exports equally direct. Skip new controls, variants and routes.
- **Open question.** Sketch or prototype. Vary only what’s open and respect the requested count.
- **Repeated misses.** Identify what blocks judgment. Fix known defects directly. Otherwise propose the smallest experiment that reveals the difference, its controls and output. Build it when requested.

Reuse the real component, technique and fixtures. Start with one repeatable action. Check what consumes the result before choosing an export format.

## Follow the request

Combine only the relevant guides.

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

Default to full-size Preview. Keep the subject visible on phones. Test difficult content. Give each direction equal care, a name, a tradeoff and an independent draft. Switch instantly at the same size, state and replay time.

For reusable tuning, use [one panel](references/tooling.md#keep-a-tuning-session) with live previews, **Undo**, **Redo** and **Show saved**. **Reset** one or all values to the latest save. Count changes and let designers inspect, copy or revert them. Separate [recovery, presets and sharing](references/history.md) from [project saves](references/save-and-apply.md). In projects, offer **Save** to a known settings file. Show its path and consumers. Confirm writes, preserve drafts on failure and offer JSON import/export when offline or unable to write. Make [linked edits](references/editing.md) opt-in.

**Pair every slider with a visible, labeled number input**, including custom sliders and timeline playheads on phones. Share units, bounds, steps and draft. Sync both controls and preview on drag, typing, reset, undo and preset recall.

Honor explicit canvas requests. “Show the full journey on a canvas” or “Map the entire flow” opens the [journey](references/journeys.md) with `expanded: true`. Show all reachable branches and recovery paths. Flag gaps and unverified transitions. For the happy path alone, verify the main success route. Group supported [component states](references/components.md) or arrange [independent drafts](references/canvas.md) when requested.

On canvas studies, put [Canvas and Preview](references/canvas.md#switch-between-canvas-and-preview) in the floating panel. Preview starts at the selected screen. Keep the study mounted, preserving drafts, step, pan and zoom.

## Tune motion

For **every animation**, including a [single fade](assets/timing-example.html), show **Duration, Easing and Start time** by default. A linked effect uses a signed offset from its event. Groups also get **Stagger** between starts. Keep zero editable. Apply this to every variant and effect even if only one value was mentioned.

For [two-way motion](references/tune.md#tune-enter-and-exit), always show **Enter and Exit** together. Focus the requested direction without hiding the other or changing its values. A [menu](assets/menu-example.html) has independent opening and closing controls in either state. Use the real defaults, sliders with live ms values, easing selector, blur in px where supported, replay and reset per direction. Test the real trigger and interruptions. Add a [shared timeline](references/timeline.md) for coordinating effects or scrubbing.

## Keep the lab separate

- Reuse the [workspace](references/workspace.md). List new `/lab/<slug>` pages once in the [index](references/index.md). Keep old `/proto` links working. Standalone HTML needs no route. Use native inputs or only the [browser tools](references/tooling.md) needed.
- Use the [Design Lab system](references/design-system.md) for grayscale tools in light and dark. Preserve product styling, artwork, swatches and thumbnails. Keep product actions in the preview. Default unstyled prototypes, dashboards and utilities to these foundations. Follow the brief for creative work.
- Group `/lab` meta controls in a [draggable panel](references/tooling.md#move-floating-controls). Support minimize, hide and visible reopen. Show the active shortcut (**Shift+H** by default). Let builders remap or disable it. Preserve position, minimized state and edits when hidden. Retain existing inline and docked layouts.
- Keep studies, editors and writers development-only. Protect private references, use permitted material and isolate real submissions, analytics, downloads and navigation.

## Verify and hand off

[Check](references/quality.md) the result at its intended size. Try real interactions and reset. A screenshot only verifies appearance. Show how to reopen it, where settings live, what changed and any unverified limits.

The designer chooses unless they delegate. Offer Soul for creative critique when available and useful. Distinguish preference from evidence and get approval before recording [reasons or broader rules](references/decisions.md). Preview leaves product defaults alone. [Save, export or apply](references/save-and-apply.md) only as requested, using exact selected values. Keep reusable studies unless asked to remove them.
