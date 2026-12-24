# Check every direction fairly

Try the first meaningful action from a fresh start. Can someone see the effect and try again without configuring unrelated tools? Remove avoidable setup. At phone width, check that the subject is visible on arrival and while adjusting it. Test only the [editing features](editing.md) used by this study.

Apply the same relevant checks to the baseline, each actual candidate and any hybrid. Use the project's materials and existing quality tools. A throwaway discovery sketch can answer a limit question with a lighter check. Fix a broken candidate before judging it. If the baseline has an existing defect, identify it and preserve the original for comparison.

| Dimension | What to exercise |
| --- | --- |
| Typography, color and surfaces | Real fonts, wrapping, hierarchy, contrast, layering, focus visibility and clipping on the actual background. |
| Interaction and forms | Complete the main task. Try keyboard, touch, interruption, dismissal, error and retry with simulated actions. Check names, reading order and focus return. |
| Floating settings | Drag with mouse and touch, tap to switch sides, then use arrows and Home. Minimize, drag, hide and reopen from the trigger. Restore at a narrow width. Check position, focus, scrolling and edits. Keep the draft and undo history unchanged. |
| Panel shortcut | Toggle twice with Shift+H, then remap and disable it. Check the displayed binding and leave the old keys free. Try typing, composition, a held key, a dialog and a shortcut handled by the preview. Leave the study and confirm the shortcut is gone. |
| Lab interface | Check [the shared system](design-system.md) in light and dark. Test touch, hover, keyboard focus, disabled and selected states. Keep controls grayscale. Compare the preview and swatches before and after switching themes. |
| Nested experiences | Before activation, can someone tell whose controls these are and what each affects? Try the same task with the lab tools hidden. Check that the intended experience still works and that a change of view or state keeps those distinctions clear. |
| Content and layout | Use the same long, short, empty or crowded fixtures. Check the actual target width, zoom and any critical breakpoint. |
| Graphic design | Check the first read, silhouette, spacing, essential copy, crop and contrast in the intended placement. Open the exported file independently at its intended dimensions. Inspect edge cases such as the longest event name or densest generated field. |
| Every animation | Verify editable duration, easing and start time or linked offset, including one-way reveals. Check the frame before the start, during motion and at completion. For groups, vary stagger independently, including zero, and verify the last item’s start and end. |
| Enter and exit | Check both directions are available whether open or closed. Edit with pointer and keyboard. Verify blur and item order. Replay and reset each side separately, then switch variants and back. Check independent values, zero settings and focus after dismissal. If comparing replays, match rate and starting state. Verify that watching the original preserves the draft and that copying changes excludes playback speed. |
| Motion and performance | Try reduced motion, rapid reversals and leaving mid-animation. Look for layout jumps, blocked input and work left running. Measure only when it affects the decision. |

## Check the finished alternatives

Compare [new directions](explore.md#check-the-rendered-set) with their names hidden. Describe the actual difference in the task, reading order or construction. Repair uneven craft before drawing a conclusion. Preserve supplied candidates and the baseline. A discovery sketch can remain clearly labeled as exploratory. For new work, consolidate converged options or replace them to honor a requested count. Repeat the check on the replacement.

For a [branching study](rounds.md), return to an earlier round and try another child. Verify independent edits, the exact source at the fork and any promised export and replay.

## Keep evidence proportionate

Check every slider on desktop and mobile. Can you see and type into its labeled number field? Drag, type a precise value, then try reset, undo and preset recall where available. Verify the slider, number and preview agree each time. Check fractional steps and both limits. A slider can silently round a default that falls between steps. Check that unrelated values survive the edit.

For reusable tuning, switch variants, compare with Saved, inspect changed values and reset one. Confirm a linked edit undoes in one step. Reload and recover a draft. Recall a named preset, import a valid export and reject an incompatible one. For a project file, [test the writer](save-and-apply.md#test-without-changing-real-settings) with a stale revision and a failed save. Confirm the real consumer reads the intended values when connected.

For each study that adds draft history, check [undo and redo](history.md#undo-and-redo) by button and keyboard. For a simple preview, check the native undo or property reset that the study exposes. Reverse a whole drag or trim in one step. Confirm text fields keep native undo and replay leaves the draft usable.

For a [multi-effect timeline](timeline.md#check-the-timeline-against-the-preview), check every effect, including visible lead-ins and tails. Verify inline timing, keyboard and pointer trims, linked markers and a fixed paused playhead. For instantaneous events, seek to the millisecond before, at and after the boundary, then reverse. The earlier state must return without triggering external actions. Check easing in the selected inspector with the original behavior, named presets and a custom curve. Confirm the curve drives scrubbing and playback. On wide and narrow screens, select and reorder effects. Check that the inspector follows the selection and that neither action changes playback, draft history or exported motion. Recall a saved curve when the study supports it and reload to check the layout. Verify only the settings intended to persist survive reload.

For the [lab index](index.md#exercise-the-index), check combined filters, grouping, sorting and return navigation.

When visual differences affect the decision, take [matched captures](evidence.md) of the relevant directions at the same size and state. Wait for fonts and assets, use a consistent seed and fixture, pause motion at the same instant and keep lab controls clear. Label each capture by direction, state and width. Use local non-sensitive examples. Test interactions live even when the stills match.

For a repeatable visual regression risk or an explicit request, use the project's existing visual tests. Target a few meaningful states in a stable environment. Compare against a reviewed baseline with the same browser, fonts, viewport, pixel ratio and fixture. Inspect the difference before changing an expected image. Document intentional changes and avoid accepting unexplained drift. A one-off comparison can stop at matched captures.

For a [canvas](canvas.md), pan and zoom, edit the second item and choose **Preview** from the meta controls. Confirm the same live item opens at full size. Return via **Canvas** and check the draft, selection, framing and URL. Test keyboard, touch, Open, Back, a direct link and hiding the panel. Profile representative previews separately from product benchmarks.

For “Show the full journey on a canvas”, confirm the first view includes the reachable branches and marks unknown actions. In Preview, follow an error through retry to success without jumping back to the map. Switch views halfway through and check the current step and retained inputs. Repeat from the shortest path and make sure a hidden branch can still be reached.

Give a short side-by-side account of what each direction gains, what it costs and any missing checks. Separate measured outcomes, predictions and designer preference. A preference can guide a choice without standing in for user evidence.
