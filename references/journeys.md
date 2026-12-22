# Follow a journey

Use the shortest explanation that answers the question. A two-step flow may need only “Choose a time → Reserve → Confirmation.” A [single repeated state](states.md) can be enough for visual tuning. Map a journey when the decision depends on transitions, branching, recovery or what the user keeps.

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

## Expand only where it matters

Open the [room booking example](../assets/journey-example.html). Try 11:00 to reach a conflict. Retry with a different time and check that the meeting name survives. The fixture runs locally. The blue links are shortcuts for inspection. Use the actual form buttons to exercise behavior.

For a custom map load [journey.js](../assets/journey.js). `DesignLab.journey.plan(flow)` validates IDs and destinations, handles cycles and returns a shortest mapped path, reachable step order, depths, action counts and unreachable IDs. The shortest path counts edges and can include untested expectations. Check that it represents a meaningful success path. If no path reaches the goal, identify the missing transition and keep an outline until it is known.

For an interactive view add the [canvas files](canvas.md) and [journey.css](../assets/journey.css). Set a height that fits the controls and a useful view. Supply a renderer for each kind present in the data.

```js
const viewer = DesignLab.journey(host, {
  id: 'booking', flow, width: 320, height: 240,
  render(step, follow) {
    return renderLocalStep(step, follow)
  }
})
```

Return an element or `{element, onVisible, cleanup}` as described in the [canvas guide](canvas.md). Use `follow(destinationId)` to reveal and center a destination. Keep draft state in the fixture. `viewer.expand(true)` reveals branches. `viewer.expand(false)` returns to the shortest path. Open a step for full-size inspection or experimentation and use Back to resume at the same place. `viewer.destroy()` releases the view.

Test only meaningful detours. For loading, empty results, failure, cancellation and retry, identify the action, outcome, retained input, focus destination and safe return. Exercise late responses and interrupted work where relevant. Report the path, branches tried, missing coverage and simulated dependencies. Keep a short recording when timing changes the conclusion. An offline map with working jump links still cannot establish product behavior.
