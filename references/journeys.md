# Follow a journey

“Show the full journey on a canvas” and equivalent requests call for an interactive [Canvas and Preview](canvas.md#switch-between-canvas-and-preview) study. Start on Canvas with `expanded: true`. Trace the entry, goal, every known reachable branch and the routes back, including failure, retry and cancellation where supported. Mark missing transitions. Use a short outline for a simple explanation or a [single repeated state](states.md) for visual tuning when no map was requested.

## Define actions independently of the viewer

Use a plain object with an entry, a goal and steps. Give each step a stable ID, a unique readable name, a kind and a list of actions. Keep captures and live code separate from these definitions.

```json
{
  "entry": "choose", "goal": "done",
  "steps": [
    {"id":"choose","name":"Choose a time","kind":"live","actions":[
      {"label":"Reserve","to":"done","status":"expected"},
      {"label":"Time taken","to":"retry","status":"expected"}]},
    {"id":"retry","name":"Choose again","kind":"proposal","actions":[
      {"label":"Retry","to":"choose","status":"expected"}]},
    {"id":"done","name":"Confirmation","kind":"capture","actions":[
      {"label":"Cancel","status":"unverified"}]}
  ]
}
```

- **live** means a safe interactive preview. Use the real view with a controlled service where possible. Isolate submissions, billing, analytics and navigation.
- **capture** means a permitted, sanitized record of a particular state. Attach the original conditions and revision. Keep controls clearly separate from any pictured affordance.
- **proposal** means an alternative under discussion. Keep simulated outcomes explicit.

For each action supply a destination, or mark it `unverified` and leave the destination out until known. Mark terminals with an empty list. Give every action an [evidence status](evidence.md). An edge can be observed, source-confirmed, expected or unverified. A reachable path establishes structure only.

## Show the requested paths

Open the [room booking example](../assets/journey-example.html). Choose **Design Lab → Preview** and try 11:00 to reach a conflict. Switch to **Canvas** and back. Retry with a different time and check that the meeting name survives. Arrows show the first route into each step. The action list includes alternatives and loops. The links below each screen jump to a step. Use the actual form buttons to exercise behavior.

For a custom map load [journey.js](../assets/journey.js). `DesignLab.journey.plan(flow)` validates IDs and destinations, handles cycles and returns a shortest mapped path, reachable step order, depths, action counts and unreachable IDs. The shortest path counts edges and can include untested expectations. Check that it represents a meaningful success path. If no path reaches the goal, identify the missing transition and keep an outline until it is known.

Load the [canvas and controls files](canvas.md#switch-between-canvas-and-preview) and [journey.css](../assets/journey.css). Give the map a height and put the settings trigger outside it. Supply a renderer for each kind present in the data.

```js
const viewer = DesignLab.journey(host, {
  id: 'booking', flow, width: 320, height: 240, expanded: true,
  render(step, follow) {
    return renderLocalStep(step, follow)
  }
})
const panel = DesignLab.controls(settingsHost, {
  placement: 'floating', title: 'Design Lab', canvas: viewer.board
})
```

Return an element or `{element, onVisible, cleanup}` as described in the [canvas guide](canvas.md). Keep the draft in the fixture. Product actions call `follow(destinationId)`. On Canvas this centers the destination. In Preview it advances to that screen at full size. Reaching a hidden branch reveals it on the map without interrupting Preview. Call `panel.destroy()` and `viewer.destroy()` on exit.

For an existing study call `viewer.expand(true)` to show the full map. Omit `expanded` or call `viewer.expand(false)` for the shortest mapped path. If someone asks for the happy path, verify that the route reaches the intended successful outcome. A shorter cancellation or shortcut may lead elsewhere.

Test only meaningful detours. For loading, empty results, failure, cancellation and retry, identify the action, outcome, retained input, focus destination and safe return. Exercise late responses and interrupted work where relevant. Report the path, branches tried, missing coverage and simulated dependencies. Keep a short recording when timing changes the conclusion. An offline map with working jump links still cannot establish product behavior.
