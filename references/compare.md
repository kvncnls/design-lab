# Explore and compare working approaches

## Decide what would make a difference

When asked to invent options, [choose what to vary](explore.md) first. For an existing set, preserve every supplied option, even near-duplicates. Explain which choices they actually test. A discovery sketch can come before the candidate set. It helps reveal a limit and stays labeled as exploratory.

Name the shared task and what success looks like. Before building, give each direction a short name and a prediction. For example, “Search should make distant jobs faster to find. If people can't remember the job names, check whether they can recover by browsing.” Keep shared requirements separate from the question unique to each version. Label any extra criteria you propose.

For a new interaction with meaningful consequences and no reliable precedent, try two or three genuinely competing approaches by default. Build the smallest working part that exposes the trade-off. Bring the contenders to a comparable level of finish. If two versions use the same interaction and test the same prediction, combine them or [tune a value](tune.md).

Keep the current design unchanged as a baseline when one exists. It can count as a candidate when keeping it is a real option. For a new flow, compare the proposals directly. Label any suggested starting point as a proposal.

For example, a reader must jump between sections without losing their place. Give each version the same long article and starting position.

| Direction | What it tests | What would count against it |
| --- | --- | --- |
| Inline outline | Keeping navigation in the article helps readers stay oriented. | Expanding it pushes the current paragraph out of view. |
| Bottom sheet | Holding the article still makes returning easier. | Dismissal adds a step or sends focus to the wrong place. |
| Persistent rail | Keeping destinations visible makes repeated jumps faster. | The remaining width makes reading or scanning harder. |

Choose only relevant candidates. A phone study might compare just the first two. For a new architecture, use small implementations with the same inputs and expected behavior. Test the main technical risk, such as preserving selection through a data refresh. Use [benchmarks](benchmark.md) when measured costs could change the choice.

## Pick the right comparison

Use a picker for different working designs, such as a sheet and a rail. Use [presets](history.md) for different settings of the same design, such as two entrance curves. When both matter, give each direction its own draft and restore it on return. For example, Rise and Tray are directions, a faster close is a version of Tray, and Canvas and Preview are views. Keep the picker and replay controls shared. A direct edit or replay is enough for a small decision.

- **Explore** distinct layouts, motion or interaction models. Respect a specific count or a request for a single direction. Skip extra variants for settled choices and familiar patterns that already solve the problem.
- **Compare** existing candidates as they are. For a fixed target, [match the reference](match.md). For identical output with different costs, [benchmark](benchmark.md) the implementations.
- **Riff** around a favorite. Keep its defining qualities, name the aspect to vary and [retain the source and its siblings](rounds.md). If feedback identifies a precise fix, make it. When the visual language is still unclear after a rejected round, propose [research](research.md).

## Choose a view that reveals the difference

Use real components, neighbors and content. Hold the task, fixture, seed, starting state and viewport constant. Preserve each draft across switches. If the menu is open, keep it open on the same item where possible. Switch without a decorative transition. For motion, deliberately replay each version from the same starting point and show which timings changed. Select the simplest suitable presentation.

| Decision | Useful presentation |
| --- | --- |
| Does a flow feel right? | A compact, labeled picker switches instantly at full size. Keep it clear of the work and indicate the active choice. |
| What reads first in the artwork? | Use the same message and output size. Inspect the full design and the real placement, such as a cropped social feed or a printed badge. |
| Do details line up? | A before-and-after slider clips aligned layers at the same scale. Pair the slider with an editable percentage and provide a way to inspect either original. Use separate views for different layouts. |
| How does coordinated motion differ? | Synchronize playback and scrubbing on [one clock](timeline.md). Keep [timing and easing controls](tune.md#motion-controls-for-every-animation) independent for each variant. |
| Where does the layout break? | Switch between phone, tablet and desktop widths from the project. Try values around breakpoints and the longest real content. Compare side by side only when both fit at actual size. |

Use a [freeform canvas](canvas.md) for spatial exploration, a [component comparison](components.md) for named variants under fixed conditions or a [journey](journeys.md) for branching actions. A full-size switcher can remain the best tool for a small decision.

For shortcuts such as number keys, arrows or **R** for replay, scope them to the picker or background. Respect text input, composition, focus inside other widgets, dialogs and modifier keys. Provide visible touch and keyboard controls.

Run the [same relevant checks](quality.md) for each actual candidate. Return to the prediction for each one. Report what happened, what remains a matter of preference and what evidence is missing. Show comparable views when relevant. Offer [mixing](mix.md) if the designer picks parts from multiple directions. [Record the rationale](decisions.md) once the designer makes a choice with approval.
