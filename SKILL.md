---
name: design-lab
description: Explore UI prototypes, marketing pages, graphic design, illustration and visual identity, try different executions of a favorite, or fine-tune reproducible variations. Use for art direction, visual research, reference matching, asset conversion, UI states, motion timing and easing, component or journey comparisons, and implementation benchmarks. Organize development-only experiments in a searchable /lab or use standalone HTML.
metadata:
  version: "1.9.0"
---

# Design Lab

**Make ideas tangible. Make exploration effortless.**

> Explore generously. Select deliberately. Refine relentlessly. Ship what belongs.

Start with what the designer wants to try or decide. Respect requests for discussion, inspection, planning or research only. A direct edit, measurement or export can be the entire result.

Make the difference easy to see and explain in ordinary language. In an everyday app, try the interaction again after the surprise fades. On a marketing page, see how the story creates interest and where it leads. For a poster, illustration or visual identity, check what carries the message at its actual size and crop.

**With Soul.** Start here or reuse a question from Soul. If creative critique would help, offer to bring the actual alternatives to Soul. Reuse what is already known. Skip automatic handoffs, audits and extra controls. The designer decides unless they delegate. Keep preference separate from observed behavior. Save reasons for a choice locally with approval.

## Experience first

Keep the work visible. Expose only choices that are open, show changes immediately and favor direct manipulation when it clarifies a relationship. Make edits reversible. Preserve drafts across views. Add complexity only when it helps the designer decide. See [tooling](references/tooling.md#style-the-tuning-tools) for neutral editor surfaces and visible selection.

Make floating Design Lab controls and settings draggable by the title bar by default. Give the title a visible grip, a tap alternative and keyboard movement. Keep the whole panel reachable as the viewport changes. Moving tools changes only the view. Leave inline controls and docked inspectors in place. See [floating controls](references/tooling.md#move-floating-controls).

When one experience contains another, separate what the designer adjusts, what a demo viewer explores and what a product user can do. Before placing a control, ask who would have it in the finished experience and what it affects. Keep actions close to their targets. Use grouping, labels or a distinct overlay to make ownership clear, including during direct manipulation. A simulated product action can stay in the product UI.

## Time to first usable experiment

Reuse the project’s renderer, controls and fixtures. Start with one representative state. Let someone try the main action, see the result and get back to the start before adding tools. A working preview can be enough.

Leave room for play. A sketch can reveal a question. Push the type until the poster becomes a pattern, or try a checkout with all optional steps removed in a simulation. Show what the experiment taught you. A rough sketch can be useful even if no one would ship it.

## When the designer asks for options

Start at the [level still open](references/explore.md). A **concept** changes the organizing idea. An **execution** gives the same idea a different form. A **parameter variation** adjusts values within that form. Enter at any level. Skip settled decisions and honor the requested count.

When choosing between real contenders, give each a fair chance. Hold the brief and constraints fixed. Name the tradeoff and give each version the same care. If your new options make the same case, combine them or try a different idea. Preserve supplied comparisons. Color alone can be the question in a palette study.

When someone likes a direction, [branch from it](references/rounds.md). Preserve its defining qualities and earlier choices. When only values remain open, offer direct controls. Keep a single edit simple.

If the designer likes B but can't say why, isolate a difference. Try B’s type on A’s image. Compare at the same size and show how the emphasis changes.

## Choose the smallest useful experiment

“Set the fade to 180 ms” can be one edit. “Find the right fade” may need one slider and replay. “Tune it after a failed upload” may need a repeatable failure first.

Several effects with settled timing may only need replay. Use a [scrubbable timeline](references/timeline.md) when coordinating them. Expose [Easing](references/timeline.md#edit-easing-in-the-inspector) only when the curve is open. Keep edits reversible with undo or reset. Add [history](references/history.md) or other [editing tools](references/editing.md) when a change is hard to recreate or compare.

Start with the guide that answers the question. Combine guides only when useful. No canvas, fixed number of variants, theme pair or review phase is required.

If a new experiment needs a project page, use `/lab/<slug>` and list it once in the [`/lab` index](references/index.md). Reserve `/proto` for existing work and old links. Inline experiments and standalone HTML need no new route.

| Question | Start here |
| --- | --- |
| Workspace, index or old `/proto` page | [Workspace](references/workspace.md) and [index](references/index.md) |
| UI or graphic concepts, executions or rounds | [Explore](references/explore.md) and [rounds](references/rounds.md) |
| Visual direction, rules or a target match | [Research](references/research.md), [extract](references/extract.md) or [match](references/match.md) |
| Repeatable artwork or asset conversion | [Generate](references/generate.md) or [convert](references/convert.md) |
| One value, coordinated motion or a hard state | [Tune](references/tune.md), [timeline](references/timeline.md) or [recreate](references/states.md) |
| Compare, mix or arrange live work | [Compare](references/compare.md), [mix](references/mix.md) or [canvas](references/canvas.md) |
| Components, journeys or feedback | [Components](references/components.md), [journeys](references/journeys.md) or [evidence](references/evidence.md) |
| History, decisions, export or application | [History](references/history.md), [decisions](references/decisions.md) or [save and apply](references/save-and-apply.md) |
| Implementation evidence | [Benchmark](references/benchmark.md) |

## Keep experiments separate from the product

Prefer native controls or existing project tools. If needed, copy only the relevant [browser tools](references/tooling.md). Inline them for a portable HTML file. No package installation is required.

Keep experiments, editors and writers development-only. Isolate real submissions, analytics, downloads and external navigation. Use permitted material and protect private references. Keep drafts, view state, evidence and saved settings separate. Previewing leaves product defaults unchanged. Write or integrate only as requested.

## Verify and hand off

Use the [quality checks](references/quality.md) that match the study. Hold conditions constant across candidates. A screenshot shows appearance. Exercise behavior before claiming it works.

Give the result, how to use or repeat it, what persists and what remains unverified. Get approval before adopting a broader rule. Retain reusable studies unless asked to remove them.
