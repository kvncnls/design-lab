# Choose editing tools by need

Aim for the shortest time to a usable experiment. Start with a meaningful action and visible feedback. If measuring build time, stop the clock when the designer can try that action and repeat it. A page that only renders a shell is still in setup. Keep the cost of extra tools separate. Skip editors entirely for a discussion, inspection or direct fix.

## Adjust one value

The [Save confirmation example](../assets/timing-example.html) isolates a one-way fade. Even here, show duration, easing and start time. Include stagger for groups. For two-way motion, show [Enter and Exit](tune.md#tune-enter-and-exit) together. For reusable tuning, include reset and [draft history](history.md#undo-and-redo). Three small conveniences fit beside the value.

- **Precision.** Always show a labeled number field beside each slider. Let people type a sign or decimal point without interrupting the edit. Apply valid values live and restore the last valid value if the field is left empty. Use a practical arrow-key step. Shift moves ten ordinary steps. Alt/Option moves by the smallest legal step. For a 10 ms nudge and a 1 ms minimum step, those are 100 ms and 1 ms. Respect limits and precision. Keep left and right arrows available for text navigation in the field.
- **Modified indicator.** Compare against the latest saved values, or the original in an offline study. Show a word or reset symbol and expose the change to assistive technology. Avoid layout shifts. Keep the original stable across selection, preset recall, undo and redo. Update the reset baseline only after a confirmed save or refresh.
- **Individual reset.** Label the property and restore its baseline value in one undoable edit. Preserve unrelated edits and return focus to the control. Hide or disable reset when unchanged. Recompute dependent values without breaking links.

Use native controls or pass only the relevant baseline keys to [controls.js](../assets/controls.js). For example, use `step: 1, nudge: 5` for a percentage. Try both ends, a fine change, a reset and an undo. Verify that another edited value survives.

## Preview and link related values

Show what a property controls. In [Orbit](../assets/controls-example.html), both thumbnails and the large preview use the same drawing function. In motion, preview the actual sequence with its timing. Keep miniatures close to the controls when the subject is hard to see. Skip redundant previews when the effect is already clear.

Keep independent values by default. Offer a visible link only for a meaningful relationship, with the property, both targets and an off state. For adjacent numeric controls, `links: [{keys: ['left', 'right'], mode: 'mirror'}]` in [controls.js](../assets/controls.js) reverses the normalized range. Use `same` for matching values or `proportional` with `ratio: 2` for a second value twice the first. Use disjoint pairs. Pass `enabled: () => linkToggle.checked` in the pair to follow a checkbox. Allow edits from either side. Validate both before applying. Keep unrelated fields and resets independent.

For a pair of motion inspectors, [Menu motion](../assets/menu-example.js) links just the selected property on the next edit. Switching the link on or off leaves both values in place. A linked gesture is one undo step. Resetting one field changes only that field.

## Compare at the same instant

For subtle differences, let the designer hold a button to see the original and release to return to the draft. Label the visible version. Reuse the same renderer, fixture, viewport, seed and clock. Sample each version at the same elapsed time using its own timing and easing. Keep a paused frame fixed and let playing motion continue. Comparing leaves history, selection and the draft untouched.

[hold-to-compare.js](../assets/hold-to-compare.js) provides `DesignLab.holdToCompare(button, showOriginal)`. Render the original when the callback receives `true` and the live draft on `false`. Keep the button clear of the work. Limit `touch-action: none` to the button. Try a pointer, touch, Space and Enter. Check release outside the button, cancellation, Escape and focus loss. Call `destroy()` on unmount.

## Recover a draft

Use recovery only when losing the work would cost meaningful effort. Quick adjustments can stay in memory. For a larger study, store only non-sensitive, validated design values locally. Keep credentials, private references, user data, view state, undo history and product writes out. Explain where the draft lives. Keep named snapshots and saved project settings separate.

[draft-recovery.js](../assets/draft-recovery.js) provides `DesignLab.draftRecovery(host, {storageKey, baseline, validate, onRestore})`. Give each study and schema its own versioned key. Validate the complete JSON draft, including dependent bounds, before writing or restoring. Send completed changes to `recovery.update(draft)` from [history](tooling.md#draft-history). Never save on each frame. Apply a restoration in one undoable edit. Call `destroy()` on unmount.

The helper offers **Restore draft** or **Discard** without replacing the initial preview. A draft expires after seven days. Try a reload after a change, undo a restore and check that discard leaves named snapshots intact. Invalid or unavailable storage must leave the experiment usable.

## Copy only compatible properties

Use this when repeating edits across effects or variants. Show the source, destination and selected properties. Transfer only values with matching meaning, units and legal ranges. Keep identities, event links, row order, locks and unrelated edits intact. Resolve a source-specific default to the actual value when possible. Skip incompatible properties with an explanation. Avoid global shortcuts that steal normal text copy and paste.

[property-transfer.js](../assets/property-transfer.js) provides `DesignLab.propertyTransfer({fields, read, validate, apply})`. Define a small allowlist of fields. Each `get(draft, sourceId)` returns the value or `undefined` if unavailable. Each `set(candidate, targetId, value)` changes a copy and can return `false` to refuse. Use `copy(sourceId)` to capture an independent in-memory snapshot. Call `paste(targetId, keys)` with the chosen keys. A failed selection or validation returns `false` without applying any part of the edit. Commit the whole valid result in one undo step.

See [Ripple’s wiring](../assets/example.js). Copy Glow, change the source, then paste just its captured easing into Ripple. Verify that the destination keeps its timing, that undo restores its curve and that a duration outside the timeline changes nothing.
