# Tune a component

Start with the real component at its intended size. For a [specific reference](match.md), align the views before exposing controls. Reuse the project’s inspector where possible. For one duration, use a labeled range input, a live value in milliseconds and replay. Add a property reset or [Undo and Redo toolbar](history.md#undo-and-redo) when recovery would help. Keep each slider drag to one edit. Reuse any existing replay button.

Start by checking that a change visibly affects the real preview and that you can reverse it. Use [precision steps, modified indicators and individual reset](editing.md#adjust-one-value) where they help. Stop here when this answers the question.

Keep the controls visually separate from the work. Use a [neutral palette](tooling.md#style-the-tuning-tools) for the inspector, sliders, timeline, curve editor and presets. Preserve the preview’s colors when switching themes or comparing variants.

## Choose a control surface

For several timed effects, use the [shared timeline](timeline.md#select-and-order-effects) when their timing relationship is part of the question. Keep placement, offset and duration fields with their clips and let designers arrange rows independently of timing. Show the selected effect’s visual and behavior controls in the inspector. Add easing controls when the curve is open. For independent inputs, use only the [controls](tooling.md) the preview needs.

- **Inline controls** work well for a few values. Pair a slider with a number input for precision. Use a select or radio group for named choices and a checkbox for an independent switch.
- **A floating panel** can keep the preview at full size. Let the designer [drag, minimize or hide it](tooling.md#move-floating-controls). Give it a visible trigger, keyboard movement, focus return and a configurable hide and show shortcut. On narrow screens, keep the grip visible above scrolling fields or use inline controls when the panel would cover the work.

For every timed or triggered effect, start with the project’s current motion. Offer [named presets and a custom curve](timeline.md#edit-easing-in-the-inspector) only when the curve or spring is still being decided. For one duration, keep the motion control to the value and replay until easing becomes the question.

Use a two-axis pad or path editor only when position or trajectory is easier to judge spatially. Label axes and selected points. Provide keyboard nudging and numeric fields for precision.

## Choose what to expose

Keep fixed constraints in code. Group the values still being decided by what they affect. Show the current value, units, safe bounds, step and reset behavior. Test both extremes and combinations that could break the preview. Use existing components or native inputs. Update the preview during input. Prefer scoped CSS variables for visual values and avoid rerendering the whole page on every slider tick.

| Decision | Useful controls | A fair test |
| --- | --- | --- |
| Type and spacing | Type scale, line height, line length, gaps | Same text, long headings, real wrapping and narrow widths |
| Color and states | Palette, contrast, theme, held hover or focus | Real background and text at rest, focused, selected and disabled |
| Layout or data display | Container width, density, data fixture | Sparse, full and overflowing content with the same records |
| Motion | One duration with direct edit and replay, or a shared timeline when effects must be coordinated | Scrub and replay the same transition from the same state when timing is part of the question |

Allow the designer to hold transient states, then release them to try real input. If setup is the obstacle, [recreate the state](states.md). Separate preview conditions such as viewport width, test data, selected example and playback speed from settings intended for the product.

## Keep time and state predictable

- For linked events or editable sequences, use the [timeline guide](timeline.md). Respect reduced motion, keep replay intentional and stop unused work when leaving the preview.
- For a settings comparison, initialize **Draft** from **Saved**. Switch views without discarding edits. Keep the same seed, sample data and playhead. Make the scope of reset clear. An experiment can stay entirely in memory. Use [history](history.md) for an edit trail or [save and apply](save-and-apply.md) for project settings.
