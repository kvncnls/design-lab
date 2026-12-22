# Branch from a favorite

Use a round when the designer wants to explore a favorite without losing earlier alternatives. A round groups the choices offered together. Keep one study and one [index entry](index.md) across rounds. Store the relationships and [decisions](decisions.md) in the study. A simple correction can stay in the current draft.

## Preserve the relationship

- Capture the exact source before editing. Give the child its own identity, settings and renderer instance. Record the source round **and the specific choice within it**. Changing the selection in an older round must never change a child's parent.
- Describe what carries forward and what is open. A new execution keeps the concept. A new parameter variation keeps the execution. A copy initially has the same values and seed. A [seed change or shuffle](history.md#lock-and-shuffle-selected-values) changes specific inputs. The agent authors new approaches.
- Show where the current draft came from. Let the designer return to that exact version, switch siblings and start another branch from an earlier favorite. Keep each draft independent. Capture both sources and the chosen parts for a [mix](mix.md).
- Protect the version used as a source. Keep an immutable snapshot, or offer **Branch from here** for subsequent edits. Undo operates on a draft. Browsing and creating a branch leave past decisions intact.
- For UI, keep trial interactions separate from design settings. Changing a visitor's selection needn't alter the starting state of the next test. For artwork, include the complete construction, settings, seed where used and required render context. Use a compatible renderer and fixture version for replay.

## Optional browser helper

Use existing project state when available. For a small offline study, load [rounds.js](../assets/rounds.js). It maintains a tree in memory independently of the [canvas](canvas.md), preview DOM, [undo](history.md) and project files. Adapt the [working integration](../assets/exploration-example.js) or start with a single execution.

For a lightweight one-off graphic study, keep the selected values and seed with the favorite so it can be reproduced later. When a study needs to reopen elsewhere, preserve its renderer version, required context and portable export. Use [generate](generate.md) for those replay conditions.

```js
const rounds = DesignLab.rounds({
  study: 'outline', version: 1, level: 'execution', choices: [{gap: 12}],
  validate(level, choices, source) {
    const draft = choices[0]
    return level === (source ? 'variation' : 'execution') &&
      choices.length === 1 && !!draft && Object.keys(draft).length === 1 &&
      Number.isInteger(draft.gap) && draft.gap >= 8 && draft.gap <= 24
  }
})
rounds.branch('variation')          // Capture the selected execution.
rounds.edit({gap: 16})              // Change the child only.
rounds.select(0, 0)                  // Return to the original 12 px setting.
rounds.branch('variation', [{gap: 20}])
const json = JSON.stringify(rounds.snapshot(), null, 2)
```

`snapshot()` returns a copy with the study ID, version, active round index and ordered rounds. Each round has a `level`, `choices`, selected `pick` and `from` pair of zero-based round and choice indices, or `null` for a starting set. `select(round)` recalls its last pick. `locked()` reports whether the selected choice has children. Always pass plain JSON data and a validator that checks every allowed field, value, combination and level. The validator receives the level, choices, source settings and source level.

`importJSON(text)` validates the whole file before appending it, adjusting parent indices. An identical starting set on an otherwise fresh page can be reused. A bad file leaves all drafts intact. This helper supports up to 64 rounds in memory, 16 choices per round and 512 KB imports. Use compact settings and reject oversized files before reading. Keep private input, credentials and product writes out. Name the actual storage scope and provide [export](save-and-apply.md) when work needs to travel.

## Try the studies

The fictional Form & Field festival has two open briefs. Both examples use the same controls. The paths below illustrate decisions a designer could make. The starting selection has no special status.

### A visitor needs one session

1. Open the [session picker](../assets/schedule-example.html). Compare browsing a known day with choosing by interest. Try finding a Friday session, selecting it, changing your mind and resetting. Look for a long title and a point where you need to backtrack.
2. Choose **Browse the program** and **Explore executions**. Compare finding a specific time with finding a room. Decide which starting point fits the visit. Choose **Tune this design** and adjust spacing while reading the longest title.
3. **Branch from here** and try a different title size. Use the source link to return to the earlier spacing. Select another execution in round two, then reopen the later variation. Confirm its source still points to the original execution.
4. **Export JSON**. Reload and use **Open JSON**. Verify the chosen layout and values, then complete the interaction again. Visitor selections and undo history stay out of the file.

One possible decision for visitors fitting a talk into a free hour is **Browse the program → By time**, with 12 px row padding and a 30 px title. They can see both Friday start times together. The room view requires knowing where to begin. Revisit if most visitors arrive at a room first.

### A festival needs a recognizable poster

1. Open the [poster](../assets/poster-example.html). Compare type, the pier and a generated pattern as the main image. Inspect the name, dates and venue at a glance and at full size.
2. Choose the pattern concept and **Explore executions**. Compare orbits and ribbons with the same seed. Pick the composition that best serves the brief. Choose **Tune this design**.
3. Adjust mark density and type scale. **Branch from here**, then use **New variation**. The seed changes while both controls hold. Compare with the source. Undo the seed change and redo it.
4. **Export SVG** for the selected artwork. **Export JSON** for the editable study. Reopen the JSON in a fresh copy of this example. Check the same 480 × 600 frame, seed, settings, composition and source. Open the standalone SVG and check type on the destination system. It uses local fonts.

One possible decision for an annual series is **Generative pattern → Orbits**, with type scale 8, mark density 5 and the starting seed 1628. The pattern can change next year while the name keeps its place. The pier illustration would tie the series to one venue. Check small reproductions before keeping the fine rings.

Both examples run offline and keep drafts in memory until you leave or reload. Use **Export JSON** before leaving, then **Open JSON** in the same example to restore your saved rounds. Product files stay untouched.
