# Match a reference

Use this when a specific image, design or recording defines the target. To reuse its underlying visual language or measure a rendered state, see [extraction](extract.md). If the goal is to reuse its underlying data, [convert the source](convert.md). If the designer is still defining a visual language, start with [research](research.md).

## Put the two views on equal terms

Identify the part that matters and what must stay unchanged. Use the project’s actual component, fonts, content, assets and theme. Match the viewport, crop, scale and state. Wait for fonts and images. For a transient moment, [recreate the state](states.md) before adjusting styles.

For example, a 1170-pixel capture from a known 3× device represents 390 CSS pixels across when uncropped. Check the viewport before shrinking type to make a heading wrap as shown. If the scale or crop is unknown, identify that uncertainty and measure relative positions.

## Isolate the difference

Start with aligned views at the intended size. Inspect the outer bounds, landmarks and line breaks before tuning spacing, color or shadows. If one existing token explains the discrepancy, try it directly.

- For a subtle mismatch, toggle between views or use an opacity overlay or a wipe. Keep inspection controls out of captures. A pixel difference can locate a changed region. Check for font rendering or compression noise before treating it as a design error.
- For motion, align a shared event, such as first contact. Compare the start, peak, overlap and settling frames in the same time units. A still frame alone cannot establish the easing. Add a [shared playhead](timeline.md) only if replay leaves timing unclear.

Change one plausible cause at a time. Expose [live values](tune.md) only for remaining choices. Avoid stretching the reference or placing it over the finished component to conceal differences.

## Check the result on its own

Remove the comparison layer. Recheck the component against the target at the original size, then exercise the relevant neighboring width, content or motion preference. Preserve real interaction and focus behavior.

Deliver the requested result, such as a corrected token, a motion configuration or a matched capture. Name the values that changed, the conditions checked and any remaining differences. Keep private reference files out of public assets.
