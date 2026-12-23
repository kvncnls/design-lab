# Arrange live previews

Use Canvas when requested or when seeing related views together helps the designer decide. A single control can stay next to the work. A [full-size picker](compare.md) can suit a few competing designs.

| Task | Mode | Placement |
| --- | --- | --- |
| Explore and branch drafts | `freeform` | Drag separate handles. Add a neighbor without rearranging earlier work. |
| Isolate a supported variant or state | [`components`](components.md) | Group matched examples in rows. |
| Follow actions and outcomes | [`journey`](journeys.md) | Use `expanded: true` for “Show the full journey on a canvas.” |

## Mount only the foundation

Load [canvas.css](../assets/canvas.css) and [canvas.js](../assets/canvas.js). Give the host a height, for example `height: 72svh; min-height: 380px`. Supply an independent mounted element for each item. Prefer an isolated host for each project component. Keep real inputs, scroll regions and overlays intact. For fixed-position overlays, use a native top layer or the project’s overlay root outside the transformed plane. Check focus return.

```js
// renderPrint creates a fresh editor and writes only to the draft passed in.
function item(id, name, draft) {
  return {
    id, name, width: 320, height: 420, element: renderPrint(draft),
    branch() {
      const next = ++counter
      return item('copy-' + next, 'Copy ' + next, structuredClone(draft))
    }
  }
}
let counter = 0
const board = DesignLab.canvas(host, {
  id: 'print-layout', mode: 'freeform', remember: true,
  items: [item('first', 'First print', {angle: 45})]
})
```

See the [working study](../assets/freeform-example.html) and its [renderer](../assets/freeform-example.js). To package a portable example, inline the selected local styles and scripts in order. Use the same sample data and test offline.

## Switch between Canvas and Preview

On a [development-only study page](workspace.md#development-only), load [controls.js](../assets/controls.js) and [controls.css](../assets/controls.css) alongside the canvas. Put the trigger in the study header outside the canvas. Pass the board to the study’s existing [meta controls](tooling.md#move-floating-controls). For a journey, pass `viewer.board`.

```js
const panel = DesignLab.controls(settingsHost, {
  placement: 'floating', title: 'Design Lab', canvas: board
})
```

**Preview** opens the outlined item at full size. The first item is current until someone clicks or focuses another item, follows an action or opens a link. **Canvas** returns to the same pan and zoom with the last screen outlined. Keep one mounted board and one draft per item. Never reconstruct the study or edit its route just to switch views.

Use `board.preview(trigger)` to resume the current item or `board.inspect(id, trigger)` to start at a specific one. Let a direct `#lab/study/item` link take precedence over any starting view. Use `board.select(id)` to change the current item within either view. For a project’s own switch or picker, `board.onViewChange(update)` calls `update(view, id)` immediately and whenever the view (`'canvas'` or `'preview'`) or current item changes. Call its returned unsubscribe function on exit. With the built-in switch, call `panel.destroy()` before destroying the board.

The **+** action in this example starts with an identical copy. For multiple [rounds of alternatives](rounds.md), capture the source settings and parent ID before changing the copy. Use the same relationship when a picker takes the place of a canvas.

- Keep IDs in source. Use short ASCII letters, numbers, underscores and hyphens, starting with a letter or number. Give each study a distinct ID. Each item needs its own ID and a unique descriptive name. Keep names short enough to read. The controls accept up to 80 characters.
- Supply the actual content dimensions in CSS pixels, excluding the canvas header. Defaults are 320 × 280. For a narrow component use a padded fixture at least 220 pixels wide. Size the fixture to contain its states or deliberately provide a scroll region. Check long content and text zoom.
- Edit the same draft and call `board.rename(id, name)` when its label changes. For “try another,” return an independent item from `branch`, or use `board.add(item, neighborId)`. Copy the current settings and seed into a fresh renderer. Give the new draft its own ID. It lives in memory and has no share link until it has a stable definition. Additions leave existing positions alone.
- Keep adjustments independent unless the designer explicitly links a field. Use [one clock](timeline.md) for linked replay. Add [locks, shuffle, favorites or undo](history.md), [mixing](mix.md) or [comments](evidence.md) only when useful. Locking a value, selecting a draft and approving a change are separate actions.

## Navigate without losing the work

Drag or pinch the background. Scrolling there zooms around the pointer. Use the toolbar on touch screens or focus the background for arrows, +, −, 0 to fit and 1 for actual size. Move a freeform handle with arrows and hold Shift for larger steps. Leave preview inputs, page shortcuts and nested scrolling under their own control.

Select a name to copy it. **Link** copies a source item’s address with a `#lab/study/item` fragment. On a local file it copies just the fragment. Append that fragment to a compatible copy of the same file. If copying is unavailable, select the displayed text. Keep sensitive data out of routes and IDs. Links identify the source preview and carry no draft or settings.

**Open** and the toolbar picker also enter Preview. **Back** restores the previous view and focus. Escape works on the Back button. Use `board.goTo(id)` to center an item on Canvas and `board.back()` to return from Preview. `fit()` frames the visible items. `reset()` restores actual size and leaves drafts and placements intact. Read `getView()` or `positionOf(id)` for an integration test.

## Limit persistence and cost

Keep definitions, renderers, labels and graph edges in source. With `remember: true`, the browser retains only versioned, bounded pan and zoom values and up to 200 freeform source positions for this mode and study. Omit it for a transient or sensitive preview. Storage can fail or be unavailable for a local file. Skip unknown IDs, invalid coordinates and incompatible versions. Keep drafts in the study and use a separate [save or export](save-and-apply.md) for persistence.

Move the shared plane once per frame. Reuse mounted elements and cached bounds. For costly previews, supply `onVisible(active)` on the item to suspend only optional work such as rendering frames. Keep values, subscriptions needed for correctness, open dialogs and focused input safe. Resume at the current shared time. Give the item a `cleanup()` callback for timers, listeners or renderer disposal. Call `board.destroy()` on exit.

Profile a representative group with real content before adding caching or virtualization. Check pointer latency, focus, memory and idle work after exit. [Benchmark](benchmark.md) the actual candidate separately under a matched workload.
