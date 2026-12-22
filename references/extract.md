# Extract a visual language

Use this guide when a specific source can teach the experiment something reusable. A source may be a site, image, video, existing code or a rendered state. Keep the source private when it is private and use only material that the project may inspect.

## Choose the question

Research is for an unclear look. Study a permitted reference and name the visual rules before making a preview.

Extraction is for a specific source whose visual language should travel. Record the distinctive quality and the rules that produce it.

Matching is for a particular result. Hold the project content, viewport, crop, fonts and state steady while you isolate one discrepancy at a time. Use the [matching guide](match.md) when the target is already known.

Generation is for known rules. Produce bounded alternatives from those rules and label the choices that were made on purpose. Use the [generation guide](generate.md) when discovery is complete.

Do not reconstruct a source for a simple inspection or discussion. A short observation and a manual measurement may be the whole result.

## Separate quality from values

Name the quality that makes the source recognizable. It might be a quiet hierarchy, a tight rhythm, a soft edge or a deliberate contrast between dense and open areas. Keep that observation separate from the values that happen to implement it.

Keep role-based values separate from relationships.

| Role-based values | Relationships |
| --- | --- |
| Type, color, spacing, surfaces and timing | Ratios, hierarchy, rhythm, alignment and layout across widths |

Write down what stays fixed and what can vary. Content, source identity, crop, reading order and a key interaction often stay fixed. Scale, color, spacing, timing and one structural relationship may vary when they are the question.

Label every important value as measured, estimated, inferred or chosen. Record substitutions and limits beside the value. A sampled color can be measured while the reason it matters is inferred. A substitute font can be chosen while its line breaks remain unverified.

## Take a small snapshot

The optional [measurement helper](../assets/measure.js) reads rendered values without a package or a service. Load it only in a development study.

```html
<script src="../assets/measure.js"></script>
<script>
  const card = document.querySelector('[data-card]');
  const result = DesignLab.measure.snapshot(card, {
    roles: {
      type: ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight'],
      surface: ['backgroundColor', 'borderRadius', 'boxShadow']
    },
    relativeTo: document.querySelector('[data-stage]')
  });
  console.log(result);
</script>
```

`styles` or `styleSnapshot` returns named role groups. `state` records visible interaction state such as focus, hover, pressed, expanded and disabled. `geometry` returns rendered bounds, page position and proportions. `proportions` compares an element or rectangle with a reference box.

The helper accepts a local image, canvas, bitmap or ImageData for `samplePixel` and `sampleColor`. Display coordinates are converted to intrinsic pixels using the rendered size. Intrinsic coordinates can be requested explicitly. Results include the scale, source pixel area, RGB channels, alpha, hex values and CSS color. A remote cross-origin source, unreadable pixels, an invalid area or an out-of-bounds point produces a named `MeasurementError`.

```js
const pixel = await DesignLab.measure.samplePixel(image, {
  x: 72,
  y: 48,
  space: 'display'
});
const average = await DesignLab.measure.sampleColor(image, {
  x: 24,
  y: 24,
  width: 96,
  height: 72,
  space: 'display'
});
```

Use a source displayed without cropping or rotation. If the image is cropped, letterboxed or transformed, account for the visible image rectangle or supply intrinsic coordinates. Try the [offline color study](../assets/measure-example.html).

Use the helper when it shortens a real decision. A ruler, browser inspector, eyedropper, frame counter or written table is a valid manual fallback. Keep the source scale, viewport, device pixel ratio, crop and state with the measurement.

## Check state and time

Measure a state only after making it reproducible. Exercise focus, hover, selection, dialogs, loading, empty and error paths through real inputs. The helper can record the current state, but it cannot prove a path that was never exercised.

Check meaningful breakpoints with the same fixture. Capture a state only after fonts and local assets settle. Keep controls out of the capture and preserve its viewport, theme, locale, revision and settings. A still image cannot establish behavior.

For timing, use a shared playhead or a frame counter when the relationship is hard to judge. Compare the start, peak and settling moments in the same units. A stopwatch and a few written timestamps are enough for a simple question.

## Test reusability

Apply the extracted rules to something absent from the source only when reusability matters. Hold the rules steady and use a new content shape, width or state. If the result no longer belongs to the same family, label the limit instead of adding an unexplained exception.

For example, suppose a schedule uses 8 px between a title and its time, and 24 px before the next event. Those gaps are measured. A 3 to 1 grouping rhythm is an inference. Try the same rhythm on a receipt with tax and a total. If the amounts become hard to associate at narrow widths, record where the rule fails. A new 12 px gap is a choice until it has been checked.

Keep the source, measured evidence, estimates, inferences and chosen rules separate. Do not publish private captures automatically. Do not turn one extracted value into a global project rule without a scoped proposal and approval.
