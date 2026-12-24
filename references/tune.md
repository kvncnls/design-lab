# Tune a component

Start with the real component at its intended size. For a [specific reference](match.md), align the views before exposing controls. Reuse the project’s inspector where possible. Keep each slider drag to one edit. Reuse existing replay and [history](history.md#undo-and-redo) controls.

Start by checking that a change visibly affects the real preview and that you can reverse it. For reusable tuning, include [precise inputs, modified indicators and individual reset](editing.md#adjust-one-value). Use the [shared footer](tooling.md#keep-a-tuning-session) or equivalent project controls. Preserve each variant’s settings independently.

Keep the controls visually separate from the work. Use a [neutral palette](tooling.md#style-the-tuning-tools) for the inspector, sliders, timeline, curve editor and presets. Preserve the preview’s colors when switching themes or comparing variants.

## Motion controls for every animation

Always show **Duration**, **Easing** and **Start time**. For repeated items, also show **Stagger**. Keep the controls editable even when the current timing starts immediately or all items move together. This applies to one-way effects, both directions of a transition and each variant.

- **Duration** sets how long the motion lasts. Label whether it applies to one item or the whole clip.
- **Easing** starts with the actual curve. Provide a selector with named choices. Keep custom curve editing secondary. For springs, show the project’s spring parameters.
- **Start time** is the wait from the trigger to the first item. On a linked timeline, use a signed **Offset** from a named event. Let a designer move the start independently of the duration.
- **Stagger** is the gap between successive starts. Show the item order. For a menu with 100 ms start time and 30 ms stagger, the first three items begin at 100, 130 and 160 ms. Setting stagger to zero starts them together at 100 ms.

Pair every timing slider with an editable millisecond field. Show blur in pixels. Wire every setting to the real preview. A replay button or speed selector cannot substitute for any timing control.

## Tune Enter and Exit

Show **Enter** and **Exit** together. On narrow screens, stack the sections or keep a persistent **Opening / Closing** switch with both directions visible and editable in either menu state. The designer should be able to tune closing while the menu is closed. A one-way reveal gets the same timing controls for its entrance.

- Start each direction from its own project settings. Keep a separate pair per variant. Even when exit currently reverses enter, allow independent edits. Switching layout, opening the menu or hiding the inspector must preserve the draft.
- Add **Blur** (px), travel, scale or ordering where the effect supports them. Keep these independent of timing.
- Update the draft while dragging. On release or keyboard commit, replay just that direction from a known start. **Replay Exit** starts open even if the menu is closed. Keep focus in the controls. **Reset** restores only that direction for this variant.
- Try the actual trigger too. Reverse a transition mid-flight, keep closing items visible until the exit finishes and remove them from keyboard navigation as closing starts. Respect reduced motion while leaving both sets of settings available.

Compare the original and draft from the same endpoint, with the same item order and playback rate. Offer 1×, ½× and ¼× to inspect a fast transition. Scale the entire sequence together, including delays. Export the unscaled values. Always judge the result at normal speed too.

If a quick second tap feels wrong, reproduce the interruption with the real trigger before adjusting timing. A replay from fully open can miss a reversal bug entirely.

Try the [palette menu](../assets/menu-example.html) or [connect the paired controls](tooling.md#connect-enter-and-exit) to a real component.

## Choose a control surface

For several timed effects, use the [shared timeline](timeline.md#select-and-order-effects) when their timing relationship is part of the question. Keep placement, offset and duration fields with their clips and let designers arrange rows independently of timing. Show the selected effect’s easing and visual controls in the inspector. Keep both directions accessible when a sequence opens and closes.

- **Inline controls** work well for a few values. Keep a visible number input beside every slider, including in compact panels. Use a select or radio group for named choices and a checkbox for an independent switch.
- **A floating panel** can keep the preview at full size. Let the designer [drag, minimize or hide it](tooling.md#move-floating-controls). Give it a visible trigger, keyboard movement, focus return and a configurable hide and show shortcut. On narrow screens, keep the grip visible above scrolling fields or use inline controls when the panel would cover the work.

Use a two-axis pad or path editor only when position or trajectory is easier to judge spatially. Label axes and selected points. Provide keyboard nudging and numeric fields for precision.

## Choose useful ranges

Read the renderer and any project tokens first. Start at the exact value in use. Infer the units and a useful range on either side where valid. For a token scale, offer its named steps. For a continuous value, these are starting points.

| Property | Example bounds | Arrow key | Fine step |
| --- | --- | --- | --- |
| Duration | 0–1,500 ms | 10 ms | 1 ms |
| Start from trigger | 0–2,000 ms | 10 ms | 1 ms |
| Stagger | 0–250 ms | 5 ms | 1 ms |
| Blur | 0–24 px | 0.5 px | 0.1 px |
| Opacity | 0–100% | 5% | 1% |
| Scale | 0.5–1.5× | 0.05 | 0.01 |
| Rotation | −180–180° | 5° | 1° |
| Gap or padding | 0–64 px | 4 px | 1 px |

Adapt the bounds and precision to include original and saved values without rounding. Keep linked offsets signed. Show percentages in the inspector even when the renderer consumes a fraction. Test each end, one fine adjustment and reset against the live result. See [keyboard adjustments](editing.md#adjust-one-value).

## Choose what to expose

Keep fixed constraints in code. Group the values still being decided by what they affect. Show the current value, units, safe bounds, step and reset behavior. Test both extremes and combinations that could break the preview. Use existing components or native inputs. Update the preview during input. Prefer scoped CSS variables for visual values and avoid rerendering the whole page on every slider tick.

| Decision | Useful controls | A fair test |
| --- | --- | --- |
| Type and spacing | Type scale, line height, line length, gaps | Same text, long headings, real wrapping and narrow widths |
| Color and states | Palette, contrast, theme, held hover or focus | Real background and text at rest, focused, selected and disabled |
| Layout or data display | Container width, density, data fixture | Sparse, full and overflowing content with the same records |
| Motion | Duration, easing and start time for each direction, plus stagger for groups | Replay each direction from its starting state and try a rapid reversal |

Allow the designer to hold transient states, then release them to try real input. If setup is the obstacle, [recreate the state](states.md). Separate preview conditions such as viewport width, test data, selected example and playback speed from settings intended for the product.

## Keep time and state predictable

- For linked events or editable sequences, use the [timeline guide](timeline.md). Respect reduced motion, keep replay intentional and stop unused work when leaving the preview.
- For a settings comparison, initialize **Draft** from **Saved**. Switch views without discarding edits. Keep the same seed, sample data and playhead. Make the scope of reset clear. A quick experiment can stay in memory. Use [history](history.md) for an edit trail or [save and apply](save-and-apply.md) for project settings.
