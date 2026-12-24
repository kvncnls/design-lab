# Drafts, presets and sharing

A direct adjustment can stay in memory. For reusable tuning, start with the [shared footer](tooling.md#keep-a-tuning-session). It combines undo, reset, comparison and change review. Keep presets and sharing behind one disclosure. When there are saved settings, initialize **Draft** as an independent copy of **Saved**. Use the [variations module](tooling.md#add-only-the-behavior-needed) for locks, shuffling or a preset gallery.

Use [rounds](rounds.md) to preserve relationships between alternatives. A branch creates a separate draft. Undo revises the current draft. A preset recalls exact values. Keep past rounds accessible when a new edit clears redo.

## Undo and redo

Include draft history for multi-control tuning, linked values or costly recovery. Reuse the project’s undo stack or the [browser helper](tooling.md#draft-history). When history is present, offer visible **Undo** and **Redo** toolbar buttons with correct disabled states. Support **Command/Ctrl+Z** and **Shift+Command/Ctrl+Z** within the experiment. A simple preview can retain native undo or a property reset without a toolbar. Leave text, number and editable content shortcuts to the browser.

Capture the previous draft once. Preview every input and commit the final change once per gesture, including a drag, trim, linked slider, numeric entry or curve-handle edit. Finish the gesture on release or interruption. Keep no-ops out of history. A new committed edit clears redo. Bound the in-memory history.

Restore all affected values, dependent clips and markers together at the current playhead. Keep seeking, playback, speed, view changes, saved presets, saved easing curves and file writes outside history. Recalling a preset can change the draft in one step. Undoing that step leaves the stored preset and curve alone.

Test a long drag, one undo and one redo. Seek or replay between them and verify that redo still works. Try a new edit after undo, both shortcut families and native text undo.

## Lock and shuffle selected values

For a study with many variables, let the designer lock a value or group. For example, keep the palette and timing fixed while varying texture. Show which controls are locked, expose the lock state to keyboard and screen reader users and make unlocking explicit. Keep locks in the lab.

- **Shuffle selected** samples only the chosen, unlocked controls within their allowed bounds, steps and combinations. Draw fresh choices per action, outside the renderer. Keep an artwork seed unchanged. Store the actual resulting values so a favorite can be reproduced without repeating the shuffle.
- **Reset selected** restores the same set of eligible controls to their stated defaults. Preserve locked and unselected values. If nothing is eligible, leave the draft unchanged and explain what to select or unlock.
- **New variation** in a [generator](generate.md) changes only the artwork seed. If the seed is locked, disable that action until unlocked.

Keep these edits local to the draft. Treat a group edit as one step. An action that changes nothing adds no entry.

## Choose what to remember

| Need | Behavior |
| --- | --- |
| Recover work after a refresh | Offer [temporary draft recovery](editing.md#recover-a-draft) when recreating an edit would be costly. Keep the initial view usable and let the designer restore or discard the draft. |
| Recover a recent variation | Keep a short **Recent** list. Recall in one action and preserve the displaced draft. |
| Return next week | **Pin** an independent snapshot. Label its storage scope, such as this browser on this device. Support unpinning. |
| Reuse a starting point | Give a preset a name. Allow recall, rename and removal. Editing a recalled draft leaves the preset intact until explicitly updated. |
| Reuse an easing choice | Save named presets and custom curves per effect. Recall them into a draft without changing the stored values. |
| Reverse an edit | Keep undo and redo on the draft. Group one slider drag or gesture into one step. Restore the seed and values together. An edit after undo clears the redo branch. |

Keep undo separate from project writes. Undoing edits after a save can make the draft dirty again. It never silently rewrites a file. If storage is unavailable or corrupt, leave the preview usable, explain the limitation and offer an export.

## Recall visual presets

Add a gallery when names alone make favorites hard to recognize. Render each thumbnail from its own saved values and seed. Hold the viewport, fixture, scale and playhead constant unless they define the variation. Use non-sensitive examples and capture only the preview. Cache thumbnails when rendering them would interfere with playback.

Give each preset a labeled, keyboard-accessible button with a visible selected state. Keep names and key values usable if capture fails. Recall the selection into a draft and judge it in the [full-size working view](compare.md).

## Share an experiment

Capture the direction, complete output settings, seed when relevant, renderer or schema version and any required context such as dimensions, fixture and playhead. Include the lock state when a recipient needs to continue editing. Keep preview zoom, playback speed, selected panel and thumbnail conditions separate from product defaults.

Offer **Copy link** for compact, non-sensitive states. Use the project's stable experiment path and portable data or an ID available to both environments. A local pin ID alone only works in its original browser. Explain how to open the same path on a compatible development server. For larger states, export readable JSON and support importing it into a draft.

Validate links, presets and imports against a bounded schema. Reject unknown fields, out-of-range values, unsupported versions and oversized input. Exclude tokens, personal data and local paths. Load into a draft only. Never save from a URL or overwrite unsaved edits on arrival.

## Verify what was added

Test only enabled features. Try two consecutive texture shuffles with the palette locked, undo one and check the exact values. Lock every selected field and verify that shuffle and reset change nothing. Confirm a pin survives edits and reload, then open an exported state in a clean session. Check the same frame at the same size and time. An invalid import should leave the draft intact.
