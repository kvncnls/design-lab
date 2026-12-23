# Edit a motion sequence

For a menu or another two-way transition, start with [Enter and Exit controls](tune.md#tune-enter-and-exit). Add a scrubbable timeline when the relationship between effects needs to be seen or edited together. Keep the direction controls accessible and bind the timeline to that direction’s draft. Use the project’s editor or the [built-in timeline](tooling.md#add-only-the-behavior-needed).

Give each coordinated timed effect its own named clip, including accents and background effects. In a reveal, **Mark**, **Glow**, **Coin pop** and **Background ripple** are four clips, even when they start together. Put start times, offsets and durations on the timeline. For staggered children, show the stagger slider in the inspector and account for the final child in the clip’s end time.

## Edit easing in the inspector

Give the selected animation a visible **Easing** control in its inspector. Default to **Current motion**. Preserve the project’s original renderer even when it uses a spring, stagger or a formula that a preset can only approximate.

Offer named presets and **Custom**. Let designers drag Bézier handles with a mouse or touch, nudge them with arrow keys and type precise values. For a spring, expose the actual parameters. Preserve overshoot where the property allows it. Use the [same curve](tooling.md#connect-easing-to-the-preview) for scrubbing and playback. Apply it once to each effect’s local progress, after any delay or stagger.

Keep start or signed offset and duration on the timeline. Save and export each effect’s easing with its draft. Keep row layout separate. Restore older drafts with their original motion when they have no easing override. Even a single clip needs editable easing, duration and start time.

For subtle differences, [hold to compare](editing.md#compare-at-the-same-instant) at the current playhead. Reset a changed duration, offset or easing independently. Keep signed offsets relative to their events. If a reset or [selective paste](editing.md#copy-only-compatible-properties) would push a linked clip outside the sequence, explain the conflict and leave the draft intact.

## Select and order effects

Start in source order unless the designer has a saved arrangement. A vertical grip beside each name moves the label, lane, marker and inline fields together. Support mouse and touch dragging, **↑** and **↓** for one row, and **Home** and **End** for the first and last positions. Keep focus on the grip and announce the new position.

Keep the arrangement through timing edits, preset recall, undo and redo. Moving a row leaves the selected effect, inspector, playhead, playback and draft history intact. Remember only the [ordered effect IDs for this study](tooling.md#remember-the-row-layout), separately from motion settings and exports.

Selecting the left label or the clip highlights both. Show the selected effect’s easing and relevant visual and behavior controls in the right inspector. For **Wave travel**, that might include how strongly the UI reacts, blur, sparks and brightness. Keep exact timing fields inline on the timeline.

Support keyboard and touch selection. Provide a direct way to [reach the inspector](tooling.md#connect-the-effect-inspector) and return to the selected row on narrow screens when the study includes an inspector. Selecting alone never seeks, pauses, resumes, changes the draft or adds an undo step.

## Time the whole visible effect

Scrub from a clean frame to the first visible change, then past the last visible tail. A rim can build up before a wave travels and fade after the wave stops. Start the clip at the first buildup, mark the start of travel and keep the tail inside the clip. If the buildup, travel or fade can move independently, give each its own linked clip. Keep deliberate holds visible. Avoid hidden delays and never shorten a clip to the period of fastest motion.

Check the frames just before, at and after each boundary, including when scrubbing backward. The renderer, markers and inline values should agree. Look for an early flash or a tail cut off at the end of playback.

## Model the sequence

Name the tracks and the event that ties them together. Store each clip’s start or offset and duration in explicit units. Derive its end. For a coin that lands at 500 ms, a light at −30 ms starts at 470 ms and a ripple at +40 ms starts at 540 ms. Move landing to 600 ms and check that they follow to 570 ms and 640 ms. Show the landing marker and signed offsets together.

Give linked events a visible marker at the correct instant, labeled with the event and time. Moving or trimming an anchor updates the marker and moves its followers by the same change in its end time. Editing a follower’s offset leaves the anchor alone. Keep the preview, labels and inline fields legible while scrubbing and resizing.

## Mark an instant

Use `duration: 0` for a state change such as switching a menu icon. Drag the point, use arrows or edit its start or signed offset. A point has no duration to trim or easing to adjust. Keep real animations on their own tracks.

Render from `started`. It becomes true at the marker and false again when seeking back across it. Progress switches between 0 and 1 and `active` is always false. Keep real actions on the product trigger so crossing the marker never submits data or fires analytics.

```js
const timeline = DesignLab.timeline(host, {
  duration: 800,
  clips: [{id: 'swap', label: 'Change icon', start: 300, duration: 0}],
  onFrame(ms, frames) {
    icon.textContent = frames.swap.started ? '×' : '+';
  }
});
timeline.seek(300); // ×
timeline.seek(299); // +
```

## Edit clips with equivalent controls

Drag a clip body to move it without changing its length. Drag an edge to resize it while holding the opposite edge fixed. Keep durations valid and make any snapping or overlap constraints visible. Support touch, focusable handles, arrow keys with a stated step and exact numeric entry. Put exact start (or signed offset for a linked clip) and duration fields directly on each row, in milliseconds. Keep labels and numeric fields usable even for very short clips. Update the same draft from every input method.

When the timeline has several meaningful edits, give it [Undo and Redo](history.md#undo-and-redo). One move, trim, inline timing edit or curve edit restores every affected value, clip and marker together. A playhead drag only seeks. Undo at the current frame and keep the current playback speed.

## Use one clock

Related views and tracks read one shared clock. Playback, replay, pause, scrubbing and slow playback update that clock. Keep the playhead fixed while editing a paused frame. Apply the edit at that frame and let the designer resume deliberately. At 0.25×, a 200 ms transition takes 800 ms to view and still saves as 200 ms.

Pair the playhead slider with an editable time in milliseconds. Typing and scrubbing seek to the same frame. Update both during playback. Use the project’s seek function or compute each clip’s progress from the same timestamp. A chain of timers cannot reliably seek. Check the frame just before a clip starts, during it and after it ends. Scrub backward and verify the same frames appear. Render sampled values directly so a second transition cannot lag behind the playhead.

Simulate one-shot actions. Repeated scrubbing must never trigger real submissions or analytics. Exclude playback speed and playhead position from product defaults.

## Check the timeline against the preview

Scrub through every effect, including the smallest accent. Pause between two events, type a negative offset, drag a body and trim each edge. Confirm the playhead stays fixed, the picture updates and fields agree with handles. Move landing and check both an early and a late follower.

With Glow selected, move another row using its grip. Repeat with touch and the keyboard. Confirm the whole row moves, focus follows the grip and Glow stays selected. Move Glow’s start past another effect, then undo and redo. The order should hold throughout. Check that reordering alone preserves a pending redo, the paused frame or running playback, and the exported values.

Test each clip with existing easing, a named preset and a custom curve. Drag a handle with a mouse or touch, edit its exact fields and repeat by keyboard. Compare the same frame during playback and while paused. Check the actual rendered property, timing, row order and saved curves. Switch effects and back to verify independent drafts.

Reload the study and check the layout. Try adding and removing an effect, then disabling storage. Repeat at phone width.

## Keep preview and production aligned

Use the same timing inputs and curve calculations in the lab and the product. Check the same start state, fixture, viewport and event sequence. Scrubbing or instrumentation can change a preview, so mark those differences and verify the real product path before treating the result as final.

## Respect motion preferences and teardown

Read the reduced-motion preference on load. Show a stable end state or a deliberately shortened preview, and keep replay intentional for a designer who needs to inspect motion. Stop loops, timers, listeners, observers and workers when switching, unmounting or leaving. Release graphics resources and avoid updates to a detached preview.
