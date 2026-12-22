# Generate reproducible variations

Use the agreed rules. If the organizing idea is open, [explore distinct directions](explore.md) before investing in a generator. A playful sketch can help find the useful limits first. If a specific source supplies the rules, [extract them](extract.md). If the look is still undefined, start with [visual research](research.md). If the output is fully determined, make that output directly.

## One-off sketches

For a quick study, let the designer try the idea and recover an interesting result before trying another. Keep a draft, a snapshot or the exact inputs that produced it. A saved image can preserve the appearance. Reconstructing or editing it later may require the original renderer and values. Be clear about what will survive a reload. Stop here when that is enough.

## Decide what changes

Keep defining constraints fixed. Give each distinct construction a mode, such as crosshatching or halftone dots. Expose unsettled choices such as line weight, scale, color, angle and registration offset. Use meaningful defaults, units, steps and tested ranges. Group controls by mode and update the preview live. For timing or responsive behavior, use [tuning](tune.md).

A request for more controls promotes the specific hardcoded decisions the designer wants to vary. A request for a new mode adds a distinct construction while preserving existing settings.

## Make the result repeatable

Use the following when building a reusable generator or handing off reproducible variations.

The agent or project supplies the construction, seeded renderer and **New variation** action. The [variations helper](tooling.md#add-only-the-behavior-needed) shuffles declared fields and recalls snapshots. Keep the seed out of that field list. A new seed, shuffled settings and a [branch](rounds.md) answer different requests. See the [poster renderer](../assets/poster-example.js) and [working example](../assets/poster-example.html).

Use a project-owned renderer with explicit inputs. Capture all output settings, mode and seed together. Pass any required dimensions, fixture and render time explicitly. Initialize a deterministic random stream from the seed for each render. Keep fresh randomness, wall-clock reads and hidden mutable state out of rendering. Replaying the same inputs at the same time should reproduce the same frame.

Show the result at actual size with its seed visible. Provide a keyboard-accessible **New variation** action that changes only the seed when repeatable generation is part of the question. A click on an otherwise idle canvas can do the same. Keep a short recent list so the designer can step back. For a request such as “Keep the layout and try different inks”, [lock and shuffle selected values](history.md#lock-and-shuffle-selected-values) while preserving the seed.

## Reopen the favorite

For a portable generative study, offer readable JSON with the complete settings, seed, mode, required render context and compatible version. Separate preview preferences and optional lock state from product settings. Test the extremes, generate a variation, recall it and verify that export and reload reproduce the same output. Restore one control and check that unrelated details stay fixed.

When asked to harvest a favorite, read the actual snapshot and follow [save and apply](save-and-apply.md). Use the renderer and settings for live output or export a static asset when appropriate. Retain the tool for later variations.
