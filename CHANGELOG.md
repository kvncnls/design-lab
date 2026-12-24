# Changelog

## 2.2.0 · 2026-12-23

- Try the [component gallery](assets/gallery-example.html) in light, dark or system appearance. Change a drawing and explore the real tools together.
- The [Design Lab system](references/design-system.md) gives lab controls shared sizing, type, surface colors, focus, motion and action hierarchy. It uses native controls and scoped CSS with no MDS-React dependency.
- Keep existing product styling. Use the neutral defaults for new functional prototypes without a visual direction and follow the brief for creative work.

## 2.1.0 · 2026-12-23

- [Save menu motion](GUIDE.md#save-your-tuning) to a development settings file. Review changes against the latest saved values, keep editing while saving and recover from conflicts.
- Use Undo, Redo, property reset, change summaries, local draft recovery and portable presets in Menu motion, Orbit and Save confirmation.
- Compare live thumbnails of two independent Orbit designs. Link one menu property across Enter and Exit when you want to edit both together.

- Type exact values beside every slider, including fade timing, sampling coordinates, print angles and the timeline playhead. Dragging and typing update the same preview.

## 2.0.0 · 2026-12-23

- Start with the decision. Make precise edits directly, diagnose repeated misses and open only the guides needed for the task. [See examples](README.md#start-with-the-result-you-need).
- Compare alternatives at the same state and size. Keep versions of a direction separate from Canvas and Preview.
- Use [suggested ranges and steps](references/tune.md#choose-useful-ranges) and connect one-way or paired motion with the same helper.
- Compare the original menu motion with a draft at 1×, ½× or ¼× and copy just the changes.
- Keep [print artwork](assets/freeform-example.html) visible above its settings on narrow screens.
- Place reversible state changes on the [timeline](references/timeline.md) and scrub across them in either direction.
- Every animation exposes duration, easing and start time or a linked offset. Compare independent start times in [Print motion](assets/freeform-example.html) or delay a [confirmation fade](assets/timing-example.html).
- Tune **Enter** and **Exit** independently. Adjust stagger separately from the initial delay, change blur and replay or reset each direction in the [palette menu](assets/menu-example.html).
- Adjust ring stagger in the [Ripple study](assets/example.html). The gap scales with clip duration. Existing snapshots keep their original spacing.
- Minimize floating Design Lab controls to a draggable title bar or hide and show them with **Shift+H** on `/lab` pages. Builders can [remap or disable the shortcut](references/tooling.md#move-floating-controls).
- Extend the grayscale interface to the lab index, feedback pins, selection highlights and journey controls. Previews and swatches retain their colors.
- Move floating controls by dragging the title, tapping to switch sides or using the keyboard. Try the [Orbit study](assets/controls-example.html). Inline and docked controls keep their layout.
- Switch between Canvas and Preview in the floating controls. Try the current screen at full size, follow a journey and return to the same canvas with your edits intact.
- Ask “Show the full journey on a canvas” to open all reachable branches, including recovery. Try the [room booking example](assets/journey-example.html).

## 1.9.0 · 2026-12-21

- Start with a sketch or a working preview. Try an extreme idea before choosing which UI, marketing or graphic design candidates to compare.
- Explore why a favorite works by isolating one change. Bring existing drafts to Soul for creative critique when useful. Both Skills work independently.
- Use replay for settled motion. Add a timeline when coordinating effects and expose easing when choosing a curve. Keep small edits reversible without requiring a toolbar.
- Preserve a favorite from a quick graphic study. Carry the inputs and renderer needed to reopen a procedural design elsewhere.

## 1.8.0 · 2026-12-20

- [Explore](references/explore.md) distinct concepts, executions and parameter variations for UI prototypes, graphic design, branding, illustration and motion. Start with the open decision and check the rendered alternatives for meaningful differences and equal craft.
- [Branch from a favorite](references/rounds.md) and preserve the source, sibling alternatives and design values. The optional [rounds helper](assets/rounds.js) keeps relationships in memory and validates imported studies.
- Try two offline studies in the [example index](assets/index-example.html). Choose a session in a [festival prototype](assets/schedule-example.html) or export a seeded [festival poster](assets/poster-example.html) as SVG. Reopen either study from JSON.

## 1.7.1 · 2026-12-16

- Use [neutral grays](references/tooling.md#style-the-tuning-tools) for sliders, inspectors, timelines, easing curves and preset controls. Previews, swatches and thumbnails keep their original colors.
- Make selected clips and keyboard focus easier to see with distinct outlines. Give the playhead a contrasting edge so it stays visible across light tracks and dark clips.

## 1.7.0 · 2026-12-16

- Prioritize [time to first usable experiment](GUIDE.md#time-to-first-usable-experiment). Start with one action the designer can try and repeat. Add editing tools only when they help answer the question.
- Use arrow keys for [precise adjustments](references/editing.md#adjust-one-value), spot modified values and reset one property without losing other edits. Try all three in [Save confirmation](assets/timing-example.html).
- In the [Ripple study](assets/example.html), hold to compare the original at the same playhead position. Copy just the easing, palette or duration between effects and undo a paste in one step.
- Offer [local draft recovery](references/editing.md#recover-a-draft) for longer experiments. Restore or discard a draft for up to seven days. Named snapshots and row layouts stay separate.

## 1.6.0 · 2026-12-16

- Select a timeline label or clip to see that effect’s settings in the inspector. Drag a row vertically or use the keyboard to [arrange tracks](references/timeline.md#select-and-order-effects) without changing timing, playback or undo history.
- Start with the original motion, choose an [easing preset](references/timeline.md#edit-easing-in-the-inspector) or edit a custom Bézier curve or spring. Scrubbing and playback use the same curve.
- Save named snapshots in the [Ripple study](assets/example.html) to recall timing, appearance and curves together. The browser remembers row order separately. If storage is unavailable, snapshots last for the session.
- Keep easing tucked away in the [single-slider example](assets/timing-example.html) and compare independent curves on a shared clock in [Print motion](assets/freeform-example.html).

## 1.5.1 · 2026-12-16

- Give editable timelines and sliders [Undo and Redo](references/history.md#undo-and-redo) by default. Reverse one gesture at a time, including linked changes, without moving the playhead or changing saved settings.
- Include the first visible buildup and final fading tail in a clip’s timing. Show wave travel as a distinct event when a rim appears first.

## 1.5.0 · 2026-12-16

- Put every timed effect on a [shared timeline](references/timeline.md) by default. Label linked events, edit signed offsets and durations inline and check the same paused frame. Single-duration studies can still use one slider and replay.
- Add a [searchable lab index](references/index.md) with Tool and Prototype filters, project categories, creation-time and alphabetical sorting, and optional grouping. Return to the same view and scroll position after inspecting an experiment.
- Browse the seven existing studies in a [working offline example](assets/index-example.html). Keep older links usable even when a category or creation date is unknown.

## 1.4.1 · 2026-12-15

- Give every new experiment page one `/lab/<slug>` address and one entry in the development-only `/lab` index. Inline experiments and standalone HTML still need no route.
- Document how to [maintain, move or retire existing `/proto` pages](references/workspace.md). Preserve old bookmarks during a move and update save requests separately.

## 1.4.0 · 2026-12-15

- [Extract and measure](references/extract.md) reusable visual rules. Distinguish measured values from estimates, inferences and deliberate choices.
- Arrange independent drafts, compare supported component variants or follow a branching journey with one optional [canvas](references/canvas.md). Keep live inputs mounted through full-size inspection.
- Add [spatial feedback and evidence](references/evidence.md) when a decision needs a record. Keep notes, settings and product writes separate.
- Keep decisions scoped to the study. Seek approval before adopting a recurring correction as a project rule.
- Add focused [offline examples](README.md#try-it-offline), starting with one slider and replay. Use each tool independently where possible.

## 1.3.0 · 2026-12-15

- Start from the intended result, what makes it hard to achieve directly, how to reproduce it and the format the project needs. Skip the lab for a settled fix.
- Keep the preview visible, show changes immediately and preserve drafts when switching views so designers can compare and undo edits.
- Add independent guides for [matching a reference](references/match.md), [converting an asset or dataset](references/convert.md) and [recreating a UI state](references/states.md). Combine them only when the decision calls for it.
- Name what each variant tests before building. For unfamiliar, high-impact interactions or architecture choices, default to two or three competing approaches and check the trade-offs against the same task.
- Verify converted files with their intended reader and distinguish a static preview from an exercised transition. Keep temporary inputs and controls out of the product.

## 1.2.0 · 2026-12-15

- Include four independent [browser tools](references/tooling.md) and an [offline example](assets/example.html). Reuse the project’s controls and copy only the parts a study needs.
- Choose a single control, inline settings or a floating panel. Add visual curve editors and a [timeline](references/timeline.md) when timing or overlap needs direct manipulation.
- Lock settled values, shuffle selected groups and compare named presets with thumbnails. Keep seeded artwork reproducible.
- Copy a handoff prompt from a chosen draft. Keep exports, project writes and integration separate. Check that editor code and observers stay out of the product.

## 1.1.0 · 2026-12-15

- Choose guidance by the decision at hand. A small adjustment can stay in an existing preview. A portable study can use one HTML file.
- Research unfamiliar visual styles before another round of guesses. Generate repeatable designs from approved rules.
- Compare and mix working alternatives with an interactive feature matrix, synchronized previews, a before-and-after slider and responsive views.
- Add focused checks for design quality, matched screenshots, visual regressions and performance. Benchmark implementations under comparable conditions.
- Support named presets, undo and redo, shareable configurations, decision history and reversible archiving. Keep these tools optional.

## 1.0.0 · 2026-12-15

- Introduce `design-lab` while retaining project-owned experiments and existing routes.
- Add working comparisons, live tuning and visual generators that can recreate a favorite from its seed and settings.
- Separate browser pins, exports, project saves and product integration. Cover failed saves and verification that lab pages and writers stay out of production.
