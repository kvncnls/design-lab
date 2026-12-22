# Compare component variants

Start with a decision. For example, which notice tone draws attention to pending work without suggesting that something failed? If inspecting a single state answers the question, use the component directly.

## Check what the component supports

Read the public inputs, exported types, documentation and examples in this project. Use the real component and its named variants. Check how a caller reaches the states in question. Keep production code unchanged. If a name or state cannot be verified, flag the gap. Do not invent a new public option to fill an empty tile.

In the [notice example](../assets/components-example.html), the local [renderer](../assets/components-example.js) accepts a tone string. Its supported values are `neutral`, `positive`, `caution` and `negative`. Hover, focus, selection and opening details are behaviors to exercise through the interface.

## Isolate the difference

Hold content, fixture data, theme, dimensions, spacing, viewport and starting state constant. Change one input. If two inputs interact, name that question explicitly. Add only the combinations that could change the decision. Use a supported theme and group by purpose. Match the baseline to a realistic starting point.

Use the [shared canvas](canvas.md) for simultaneous inspection. Give the host a height. Supply a new instance and a unique name and ID for each item. This example uses the same factory as the notice study.

```js
const board = DesignLab.canvas(host, {
  id: 'notice-comparison', mode: 'components',
  items: ['neutral', 'caution'].map(tone => ({
    id: tone + '-tone', name: tone + ' notice', group: 'Pending work',
    width: 300, height: 230, element: createNotice(tone)
  }))
})
```

Rows reserve the height of their tallest member. Check that the content fits inside the declared dimensions at full size and in narrow layouts. Keep overlays in the page's top layer or an external overlay root. Release the board with `board.destroy()` when the study ends.

## Exercise and report

- Hover with the pointer, reach controls with Tab, activate them with the keyboard and verify selection. Exercise the supported focus state and inspect its visible indicator.
- Open the actual dialog, dismiss it and check that focus returns to the trigger. Check nested scrolling, shortcuts and switching views with a live draft.
- Keep submissions, analytics and navigation isolated. Stub services at the boundary so the real controls remain usable.

Report what changed, what stayed fixed, which variants and inputs you exercised and what you left out. Separate [source-confirmed support and observed behavior](evidence.md). For example, four tones can be confirmed in source while only the caution tone has been exercised with a keyboard. A capture alone cannot prove focus return. Record a choice [for this study](decisions.md).
