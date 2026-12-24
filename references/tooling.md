# Built-in browser tools

Start with what works in the project. A slider and its number field can update one scoped CSS variable. Use a module below when it saves work. A [reference check](match.md), [file conversion](convert.md) or [repeatable state](states.md) may need no editor at all.

Start with the closest working example and keep the project’s renderer.

- **Tune a value.** [Orbit](../assets/controls-example.html) connects a small floating panel to an SVG.
- **Tune motion.** [Menu](../assets/menu-example.html) compares opening and closing. The [same helper](#connect-enter-and-exit) takes one direction for a single reveal.
- **Map a flow.** [Room booking](../assets/journey-example.html) keeps Canvas and Preview on one page.

For coordinated effects, see how [Ripple](../assets/example.js) connects the [timeline and inspector](../assets/example.html).

## Pick the smallest set

| Decision | Files to copy into the development preview | Use |
| --- | --- | --- |
| Keep tuning across sessions | [Tuning footer](#keep-a-tuning-session) | Compare, undo, review changes, recover, save and share one draft |
| Tune several values | [controls.js](../assets/controls.js) and [controls.css](../assets/controls.css) | Labeled inputs, exact numbers, optional groups and a floating panel you can drag, minimize or hide |
| Tune a reveal or both directions | [motion.js](../assets/motion.js) and [motion.css](../assets/motion.css) with controls.js and controls.css | [Enter and Exit](#connect-enter-and-exit) with independent sliders, easing, replay and reset |
| Edit an easing or spring | [curve.js](../assets/curve.js) and [curve.css](../assets/curve.css) | Current motion, named presets, custom curves and playback marker |
| Coordinate effects | [curve.js](../assets/curve.js) and [curve.css](../assets/curve.css) with [timeline.js](../assets/timeline.js) and [timeline.css](../assets/timeline.css) | Start or signed offset, duration and easing for each effect, event markers and a shared playhead |
| Compare with the original | [hold-to-compare.js](../assets/hold-to-compare.js) | A temporary preview while a pointer or key is held |
| Recover a complex draft | [draft-recovery.js](../assets/draft-recovery.js) | An optional restore or discard choice on return |
| Transfer selected settings | [property-transfer.js](../assets/property-transfer.js) | A validated, in-memory copy between compatible targets |
| Keep and revisit alternatives | [variations.js](../assets/variations.js) and [variations.css](../assets/variations.css) | Locks, selected changes, named snapshots and optional thumbnails |
| Branch from a favorite | [rounds.js](../assets/rounds.js) | [Rounds](rounds.md) with protected source choices, independent drafts and validated import |

Load [design-system.css](../assets/design-system.css) first, then the selected scripts and stylesheets before mounting. Load the curve module before the timeline so every clip has editable easing. Keep the [standard motion controls](tune.md#motion-controls-for-every-animation) visible in all motion studies. For a single offline HTML file, inline the files in `<style>` and `<script>`. In an app, use the existing development-only path and mount after the host exists. Avoid imports from the installation path. Call each instance’s `destroy()` when its view unmounts.

## Inspect, arrange or review

| Question | Smallest optional tool |
| --- | --- |
| What does the reference actually use? | [Measurement](extract.md) with [measure.js](../assets/measure.js) |
| How do live drafts relate? | [Canvas](canvas.md) with [canvas.js](../assets/canvas.js) and [canvas.css](../assets/canvas.css). Pass `canvas: board` to the floating controls for the [Canvas and Preview switch](canvas.md#switch-between-canvas-and-preview). |
| Which named component state matters? | The same canvas in [components mode](components.md) |
| Where can a user go next? | [Journey data](journeys.md) works as an outline. For the interactive map, load the canvas plus [journey.js](../assets/journey.js) and [journey.css](../assets/journey.css). |
| Where did a reviewer see an issue? | [Feedback and evidence](evidence.md) with [feedback.js](../assets/feedback.js) and [feedback.css](../assets/feedback.css) |

Load only the relevant scripts. For example, measuring a color needs no canvas. Use the surrounding project’s controls when they already answer the question. For native controls, see the [one-way fade](../assets/timing-example.html). Its `DesignLab.pairRange(slider, numberInput, onChange)` helper in [controls.js](../assets/controls.js) copies the range’s bounds and step to the number input and sends edits from either control to the same callback. Use the returned setter to update both silently on reset or undo.

## Connect a draft

```html
<link rel="stylesheet" href="design-system.css">
<link rel="stylesheet" href="controls.css">
<div id="inspector"></div>
<script src="controls.js"></script>
<script>
  const fields = [
    {key: 'duration', label: 'Duration', type: 'range',
     min: 0, max: 600, step: 1, nudge: 10, unit: 'ms', value: 220},
    {key: 'start', label: 'Start time', type: 'range',
     min: 0, max: 2000, step: 1, nudge: 10, unit: 'ms', value: 0},
    {key: 'easing', label: 'Easing', type: 'select',
     options: ['ease-out', 'ease-in', 'ease-in-out', 'linear'], value: 'ease-out'}
  ];
  const panel = DesignLab.controls(document.querySelector('#inspector'), {
    fields,
    values: draft,
    onChange(values, key) {
      Object.assign(draft, values);
      render(draft);
    }
  });
</script>
```

Provide the project’s `draft` and `render`. Each field has a unique key, label, type and default `value`. Each range automatically includes a labeled number input. Choose bounds and a step that represent the exact default and saved values. The panel rejects off-step settings. A select uses strings. A checkbox uses a boolean. Text and color take strings. Add `group` to a field for a collapsible section. Set `placement: 'floating'` and `title` on the panel when inline controls would crowd the preview. The panel falls back to inline placement if necessary.

Pass a stable `baseline` object to enable [individual reset and modified indicators](editing.md#adjust-one-value). Set `step` to the smallest legal interval and optionally set `nudge` to a positive multiple for ordinary arrow keys. The [Ripple study](../assets/example.js) uses a 5% nudge and a 1% step for brightness. The timeline accepts a baseline clip array, matched by ID.

Keep one plain draft. When recalling a preset, update the draft, call `panel.set(draft)`, `editor.set(draft.curve)` or `timeline.setClips(draft.clips)` for the mounted tools, then refresh the preview. These setters do not emit edits. Apply the same validation to restored data as to any [import](history.md#share-an-experiment).

## Keep a tuning session

For a reusable inspector, start from [Orbit](../assets/controls-example.html) or [Menu motion](../assets/menu-example.js). Reuse existing project tools if they already cover these actions. Put the footer under the controls. Load [draft-history.js](../assets/draft-history.js), [draft-recovery.js](../assets/draft-recovery.js), [variations.js](../assets/variations.js) and [tuning.js](../assets/tuning.js), plus [draft-history.css](../assets/draft-history.css), [variations.css](../assets/variations.css) and [tuning.css](../assets/tuning.css).

```js
// Use a project adapter only when a development route is available.
const project = await DesignLab.projectSettings('/lab/menu/settings');
project.usage = 'Menu study only';
const session = DesignLab.tuning(footer, {
  id: 'menu-motion', scope: study, project, saved: project.values,
  validate: DesignLab.menuSettings.valid,
  render(values, {saved, comparing}) {
    panel.setBaseline(saved);
    panel.set(values);
    fieldsHost.inert = comparing;
    renderMenu(values);
  }
});
```

Use a stable project and study ID. Set `version` when the schema changes. Keep `scope` around this study’s controls and footer, leaving preview actions accessible during comparison. In the example above, `panel` is a mounted motion inspector. In its `onChange(direction, next)` call `session.edit({...session.draft, [direction]: next})`. For flat fields pass the complete next object directly. The session invokes `render` immediately. Read the supplied values there. Call `session.destroy()` on unmount.

Keep one output object per variant, keyed by stable ID. Keep selection, panel layout, play speed and links outside it. Use `describe(path)` to return `{label, unit}` for changes, and `thumbnail(element, values)` for visual presets. Set `share: true` only for non-sensitive studies with a stable HTTP path. A link offers an explicit import into the draft. See [history and sharing](history.md).

For standalone work omit `project` and supply the starting values as `saved`. This gives **Show original** and **Export JSON**. If a [project reader](save-and-apply.md#connect-a-project-file) fails, report it and keep export available using known good defaults. Never report a project save from a local preset or download.

## Connect Enter and Exit

Load controls.js before motion.js and include both stylesheets. Mount in an inline inspector or in the existing [floating panel](#move-floating-controls). Start with the component’s own values. The [menu example](../assets/menu-example.js) uses the same renderer for manual toggles and replay.

```js
const draft = structuredClone(saved);
const motion = DesignLab.motionControls(panel.body, {
  values: draft,
  baseline: saved,
  onChange(direction, settings) {
    draft[direction] = settings;
  },
  onReplay(direction) {
    replayMenu(direction, draft[direction]);
  }
});
```

For a one-way reveal, supply just `saved.enter`, for example `{enter: {duration: 180, start: 0, easing: 'ease-out'}}`. An exit-only effect can supply just `saved.exit`. Supply both for two-way motion and use the same shape for the saved and draft objects. Each direction gets its own controls. The menu uses `{duration: 270, start: 0, stagger: 50, blur: 4, easing: 'ease-out'}` on entry and `{duration: 180, start: 0, stagger: 33, blur: 4, easing: 'ease-in'}` on exit.

Duration, start time and easing are always available. The [starting ranges](tune.md#choose-useful-ranges) expand to fit longer timings or a larger blur. Use nonnegative values in ms or px with up to three decimal places. Older settings without `start` open at 0 ms. Include `stagger` for groups, even if it starts at zero. Delay each item by `start + rank * stagger` ms, counting from rank zero in playback order. For a single item, use `start` alone. Include `blur` in px where supported. The helper includes each direction’s original CSS easing alongside standard choices. Use the [curve editor](#connect-easing-to-the-preview) for custom curves or springs.

Use `motion.set(values)` for a silent refresh and `motion.setBaseline(saved)` after a confirmed save. **Original** keeps the opening snapshot. Per-field and per-direction resets use the latest baseline. For optional links, `onChange(direction, values, key, isReset)` identifies the property. Skip propagation on reset. See the [menu’s wiring](../assets/menu-example.js).

Read the latest draft on real open and close. Implement `replayMenu` to start **Enter** closed and **Exit** open, without running the opposite transition first. The controls call `onChange` during input and `onReplay` on commit, replay or reset. For a comparison, pass `onReplayOriginal(direction, original)` to add **Original** beside **Replay**. Render the supplied settings once from the same endpoint, leaving the draft intact. Keep each layout’s pair in its own draft. Call `motion.destroy()` before mounting a different pair or destroying the parent panel.

## Move floating controls

Group the study’s meta controls, such as draft settings and simulated states, in one panel. Place its trigger outside the preview so it stays reachable when hidden. Try the [Orbit study](../assets/controls-example.html).

```js
const panel = DesignLab.controls(document.querySelector('#inspector'), {
  placement: 'floating',
  title: 'Settings',
  shortcut: 'Control+Shift+K', // Omit for Shift+H on /lab, or use false to disable.
  fields,
  values: draft,
  onChange(values) {
    Object.assign(draft, values);
    render(draft);
  }
});
```

Use one letter or digit with any combination of `Control`, `Alt`, `Shift` and `Meta` (Command). The trigger and **Hide** show the configured shortcut. Use a different combination if the app or browser already uses it. Outside a `/lab` path segment, standalone studies can opt in by passing an explicit shortcut. Inline controls never register one.

- Drag the title grip with a mouse, pen or touch. Click or tap it to switch sides, or switch between top and bottom when space is tight.
- Focus the grip and use the arrow keys to move. Hold Shift for larger steps. Home restores the starting position.
- **Minimize** leaves a draggable title bar. Use **Restore** to reveal the same fields. The panel stays in the viewport and scrolls its fields separately.
- **Shift+H** toggles the panel. **Hide** or Escape dismisses it. Reopen it from **Settings** or with the same shortcut. Position and minimized state last until reload or remount. They stay out of `onChange`, undo, presets and exports.

For custom tools, mount them in `panel.body` and omit `fields` if you only need the floating panel. Keep preview actions outside it. Call `panel.destroy()` when leaving the study to release the shortcut and drag listeners.

For a [journey](journeys.md) pass `canvas: viewer.board` in the same options. For component or freeform studies pass `canvas: board`. The **Canvas** and **Preview** buttons follow the active view without changing field values. Skip the switch for a single screen with no board.

When adapting an existing inspector, keep the same keyboard and tap alternatives. Skip shortcuts while typing, composing, using a dialog, holding a key down or handling a shortcut already claimed by the app. Capture only the initiating pointer on the grip and release on cancellation or unmount. Keep fields, reset buttons and title bar actions independent. Retain inline and docked layouts where they already give the work enough room.

## Draft history

Use the project’s existing history or include [draft-history.js](../assets/draft-history.js) and [its toolbar styles](../assets/draft-history.css) when several editable values, linked effects or costly recovery make draft history useful. A simple preview can use native undo or a property reset. The [ripple example](../assets/example.js) shares one history across timing, curves and style controls.

Mount `DesignLab.draftHistory(scope, {read, apply, undo, redo, onCommit})` with the experiment root and its two button elements. Use `document` only on a dedicated page. Return a small JSON-compatible draft from `read()`. Wrap actual draft changes in `edits.edit(() => { /* update the draft */ })`. Preview each input. Leave scrubbing and playback outside the edit. The helper keeps up to 50 changes in memory and combines pointer gestures and typed values.

Optional `onCommit(snapshot)` receives the current draft once after each completed change, undo or redo. Treat it as read-only. Use it for [local recovery](editing.md#recover-a-draft) if needed.

Restore values and redraw in `apply(snapshot)` without recording a new edit. Use `timeline.setClips(snapshot.clips, {preservePlayback: true})` to keep playback and the current frame independent. Call `edits.destroy()` when unmounting. See [draft history behavior](history.md#undo-and-redo).

## Add only the behavior needed

- **Curve.** Mount `DesignLab.curve(host, {value, onChange})`. Use `{type: 'bezier', x1: 0.35, y1: 0.05, x2: 0.75, y2: 0.3}` or `{type: 'spring', stiffness: 150, damping: 14, mass: 1}`. Pass normalized time to `DesignLab.sampleCurve(value, progress)` and `editor.mark(progress)`. Keep overshoot visible. Match the product’s [motion model](tune.md) before transferring settings.
- **Timeline.** Mount `DesignLab.timeline(host, {duration, clips, onChange, onFrame, onSelect, inspectorId, layoutKey, easingHost, nativeCurve})` with milliseconds. A clip such as `{id: 'drop', label: 'Drop', endLabel: 'Landing', start: 0, duration: 620}` can anchor `{id: 'ring', label: 'Ring', after: 'drop', offset: 30, duration: 940}`. Each parent with followers gets a marker at its end. Use `endLabel` to name that event. Give every secondary effect a separate clip and keep starts, signed offsets and durations on the timeline. Choose a duration that contains the sequence. `onChange(clips)` gets edited timing. `onFrame(ms, frames)` runs on mount and during preview. Render from the [active curve](#connect-easing-to-the-preview) and `frames.ring.active`. For an [instantaneous state change](timeline.md#mark-an-instant), use `duration: 0` and render from `frames[id].started`. Validate imported tracks against the original kind so an animation cannot become a point by accident. Use `seek(ms)`, `play()`, `pause()` or `replay()` on the same [clock](timeline.md).
- **Variations.** Mount `DesignLab.variations(host, {fields, read, apply, thumbnail})`. List just the ranges, selects and checkboxes that can change together. Keep the seed outside that list. `read()` returns a complete JSON-compatible snapshot. `apply(snapshot)` restores a draft. Call `refresh()` on the instance after external edits. An optional `thumbnail(element, snapshot)` draws a miniature using its own values. Follow the [history guide](history.md) for storage choices.

### Connect the effect inspector

Keep a stable ID for each clip. The timeline highlights a label and its clip together and calls `onSelect(id)` on mount and activation. Use that ID to display the effect’s easing, visual and behavior controls. Handle an empty timeline with no selection (`null`). The [ripple example](../assets/example.js) reads the current draft when switching effects. It keeps selection separate from `onChange` and saved presets.

Pass the ID of a focusable inspector region as `inspectorId` to show **Inspect** on the active row. Use `tabindex="-1"` on the region if needed. Offer a way back to the active row. **Enter** or **Space** selects a focused label or clip. Arrow keys still edit timing.

Use unique clip IDs and whole milliseconds. A linked clip can precede its anchor’s end with a negative offset. Moving an anchor stops at the first limit reached by any follower. The spring graph samples one second of motion from rest. It can overshoot or still be settling at the last sample. The example holds the final pose when the clip ends.

### Connect easing to the preview

For a timeline, load the curve module and pass an element as `easingHost` in the selected effect’s inspector. The timeline otherwise uses the region named by `inspectorId` or an inline editor. Pass `nativeCurve(id)` when an exact starting curve is known. A standalone effect can use `DesignLab.easing(host, {value, nativeCurve, onChange})` with a concrete starting curve. Its `set(value)`, `mark(progress)` and `destroy()` methods work like the curve editor’s.

Keep raw time in `frame.progress`. With **Current motion** or an older clip, run the original renderer. A preset or custom override supplies `frame.eased` and `frame.curve`. For one property use `frame.eased ?? original(frame.progress)`. For staggered children, sample `frame.curve` at each child’s local progress. Applying it to an already eased value changes the motion twice.

Keep each clip’s `easing` in the draft returned by `onChange`. For example, `{mode: 'ease-out'}` selects a preset and `{mode: 'custom', custom: {type: 'bezier', x1: .3, y1: 0, x2: .7, y2: 1}}` saves an editable curve. Switching to a preset retains the last manual curve. Restore clips with `setClips`. For a thumbnail, `timeline.sample(snapshot.clips, ms)` evaluates the saved settings without seeking or changing the draft. The [Ripple study](../assets/example.js) demonstrates both paths.

### Remember the row layout

Pass a stable, project-specific `layoutKey` for each study. The [Ripple study](../assets/example.js) uses `'ripple-study'`. The timeline saves just the ordered clip IDs in versioned local storage. It ignores missing and duplicate IDs and appends new effects in source order. If the key is omitted or storage is unavailable, changes still work in memory.

Move the grip with a vertical drag or the keyboard. The timeline moves the existing row without changing selection, invoking `onChange` or changing the clip array. Keep this layout out of presets, undo history and motion exports.

### Save variations

Snapshots stay in memory by default. The Ripple study explicitly saves named snapshots in the current browser, validates them on recall and keeps each curve with its clip. It checks named and custom choices with `DesignLab.validEasing(value)`. For browser storage, supply a project-specific, versioned `storageKey` and a `validate(snapshot)` function that returns true only for complete, compatible values. Keep sensitive data out. When the browser blocks storage or the existing data fails validation, changes stay in the session.

## Style the tuning tools

Use the [shared design system](design-system.md) for the index, panels, controls and review tools. See the [gallery](../assets/gallery-example.html) for working examples. Scope styles to the editor and keep its theme independent from the preview.

Distinguish selected tracks, active handles and modified values with outlines, contrast and visible labels. Make the playhead readable across empty tracks and filled clips. Check keyboard focus and narrow widths. Keep the tools outside the [production build](workspace.md).
