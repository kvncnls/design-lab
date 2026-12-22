# Recreate a hard-to-reach UI state

Start where the designer needs to look. Use the real component with the smallest repeatable setup that reaches the state. Check the project for an existing preview, example data or test helper first.

## Pick the entry point

| What matters | Smallest useful setup |
| --- | --- |
| Wording or layout in one state | Open the component with fixed sample data. A direct link or one fixture can be enough. |
| Comparing several outcomes | Name a few valid states and switch between them with the same content. Keep selection local to the preview. |
| Timing, retry, focus or interruption | Start one action earlier and exercise the real interaction against a controlled response. |

Use only realistic combinations of data and permissions. Fix the clock, locale, IDs or response order where they affect the result. Isolate requests, storage, analytics and external actions before mounting the view. Use synthetic data and keep the setup [development-only](workspace.md).

Keep the way you force a state distinguishable from actions available in that state. For example, a designer can force a timeout in the preview tools. The person using the form can retry. A clearly labeled preview overlay can stay beside the form without adding a timeout button to it.

## Retry a failed upload

For a copy check, show the failed row with its filename, error and **Retry** action. Stop there. To test recovery, keep that as the reset point.

1. Replace the upload service with a local response you can hold pending. Activate the component’s **Retry** button. Inspect the busy state and try a second activation.
2. Resolve the pending request as success or another failure. Check the message, keyboard focus and available actions. Use an explicit advance control when precise timing matters.
3. On another run, reset while a retry is pending. Cancel its work where possible. Simulate a late response from the old run and verify that the failed row remains. Retry again and check that the new response is accepted.

Use the project’s cancellation or request identity checks. Avoid hiding a real race by silently discarding late responses in the test setup. Add replay only if it saves repetitive setup. [Tune timing](tune.md) when timing itself is still undecided. Release timers, subscriptions and temporary overrides on exit.

## Say what the preview proves

A fixed state shows appearance. Exercising the transition can test behavior under the scripted conditions. Neither establishes real service latency or reliability. Share the fixture or URL, the shortest way to reproduce it and any simulated dependencies. Keep fixtures and forced states out of product defaults.
