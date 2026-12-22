# Feedback and portable evidence

Use a note when its location or state matters. A short written observation can be enough. For a live example, open [Route summary review](../assets/feedback-example.html). It compares two original, static samples. The route itself is simulated. Only the feedback controls are interactive.

## Keep observation separate from prediction

| Label | When it applies |
| --- | --- |
| `observed` | You saw this appearance or exercised this behavior under the recorded conditions. |
| `source-confirmed` | You checked this fact in the relevant source. Runtime behavior can still be unknown. |
| `expected` | The design, specification or hypothesis calls for this outcome. |
| `unverified` | The evidence is missing or the check is incomplete. This is the default for a new note. |

A map describes a path. A screenshot shows a state. Neither proves focus order, persistence, timing or recovery. Report which paths you actually exercised. A resolved note closes a review question and leaves its evidence status unchanged.

Record designer preference separately from observed behavior, source-confirmed facts and predictions. Preference can explain a choice or motivate another experiment. It does not become user evidence by being written down.

## Add pins when location matters

Load [feedback.css](../assets/feedback.css) and [feedback.js](../assets/feedback.js) independently of any other tools. Give each stable item a positioned wrapper, for example `position: relative`. Mount the panel outside the preview. For one item its wrapper can be the preview itself. For multiple items supply a distinct `target` inside the preview for each one.

```js
const review = DesignLab.feedback(document.querySelector('#feedback-host'), {
  preview: document.querySelector('#capture-pair'),
  items: [
    {id: 'before-card', label: 'Before', target: document.querySelector('#before-card')},
    {id: 'after-card', label: 'After', target: document.querySelector('#after-card')}
  ],
  supportedThemes: ['light'],
  context: {
    revision: 'r17', device: 'Local preview', theme: 'light', locale: 'en-CA',
    viewport: {width: innerWidth, height: innerHeight, dpr: devicePixelRatio},
    fixtures: ['local route']
  }
})

review.add({
  id: 'footer', itemId: 'after-card', elementId: 'after-status',
  location: {x: 0.82, y: 0.9}, comment: 'Keep the ready state visible.',
  state: {loading: false}, settings: {density: 'comfortable'},
  evidence: {status: 'observed', note: 'Visible in this local example.'}
})
```

Choose **Pin on preview** and select a non-interactive spot. Keyboard users can choose an item and enter X and Y from 0 to 1. The origin is the top left of the item. For pixel coordinates provide `{x, y, units: 'px', width, height}`. Positions follow the wrapper through scaling and responsive rearrangement. Internal reflow may move the intended detail. Record the stable element ID and recheck the location when the layout or revision changes.

For a text review omit `preview` and identify an item or element. Give the panel only the context needed to reproduce the observation. Pass supported themes explicitly. A theme outside that list is omitted. The panel never reads other draft values. For live work, pass the relevant state, settings and revision when adding the note. Record differences from the session context in the note.

Use the numbered pins to revisit notes. Resolve or reopen a note from its row. The panel keeps its notes in memory. `review.get(id)` and `review.list()` return copies. Use `update(id, patch)`, `resolve(id)`, `reopen(id)` or `remove(id)` on that instance. `review.export()` returns plain text. **Copy handoff** lets the reviewer inspect the text and copy it manually if clipboard access fails. Check the handoff for sensitive fields before sharing. Call `review.destroy()` on exit.

## Make a portable review

- Use original or permitted material. Sanitize fixtures, paths, query strings, images and recordings. Keep private references local. Never publish captures automatically.
- For matched before and after captures, hold device, viewport, scale, supported theme, locale, fixture, crop and starting state constant. Wait for fonts and assets. Record revision, settings and any unavoidable difference with each capture. Keep the clean originals separate from annotations.
- For a meaningful flow, record entry, action and outcome. Include failure, retry, cancellation, loading, empty and recovery paths where relevant. Report the observed subset against the mapped paths and name the gaps. For timing, record the same action sequence at the same speed. Include timestamps, expected outcomes and what actually happened.
- Keep a small manifest with relative paths to sanitized local assets, the copied notes and replay steps. Open the review offline in a fresh location. Verify links, captures and recordings there. Mark unavailable evidence explicitly. Keep the review separate from [saved settings and product changes](save-and-apply.md).
