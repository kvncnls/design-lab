# Save and apply a decision

## Make the destination explicit

Trace the current reader and writer before adding persistence. Choose the least permanent option that satisfies the request. Label actions by their actual effect.

| Action | Effect |
| --- | --- |
| Preview, compare or replay | Change only the view. Keep the draft intact and simulate real-world actions. |
| Pin | Store a restorable snapshot for this browser. Explain its scope. |
| Keep | Record the selected direction and rationale. Product defaults stay unchanged. |
| Copy or export | Provide the configuration, asset or [converted file](convert.md) at the requested destination. Keep the original and leave product integration for an explicit request. |
| Copy prompt | Prepare a self-contained request for another agent. Copying leaves the draft, files and product unchanged. |
| Save settings | Write an explicit snapshot to a known project file. Show the destination and whether a product component already reads it. |
| Apply a choice | When requested, integrate the selected behavior, renderer and settings or static asset into the product. |

Check what the product reads. Writing to a live settings or asset path can immediately change the product. Make that clear before the action. For exploration, use a separate lab preset, browser pins or export. Keep lab-only fixtures, comparison overlays and replay controls out of shipped settings. Skip the writer for preview-only work.

If the deliverable is a demo, preserve the controls and sample states its audience needs. For example, a learner may need to replay a lesson while only the designer needs the timing inspector. Try the handoff without the lab open.

## Connect a project file

For reusable tuning inside a project, provide **Save** to one explicitly named settings file. Prefer an existing reader and writer. When the product has no settings file, keep a lab-only configuration and identify it as such. Use one renderer and the same schema in the lab and its intended consumer. Keep the UI, storage and writer in development. If saving is unavailable, offer export and import.

Try the [local example](../assets/serve-lab.mjs) with `node assets/serve-lab.mjs` from the Design Lab folder. Open [Menu motion](http://127.0.0.1:4173/lab/menu/). It uses a [shared validator](../assets/menu-settings.js) and the [project store](../assets/project-store.mjs). **Save** updates only [menu.config.json](../assets/menu.config.json). When adapting it, copy the relevant pieces into the host project and point them at that project’s own configuration.

- `GET /lab/menu/settings` returns `{values, revision, path}`. The path is project-relative. Start the [tuning session](tooling.md#keep-a-tuning-session) with those validated values.
- `PUT` to the same endpoint accepts only `{values, revision}` and returns the confirmed values, revision and path. Read the current revision inside the serialized write. Reject stale revisions with HTTP 409.
- On conflict, keep the draft, load the newer saved version on request and show the differences. Require another explicit save to replace it. When the file feeds a live component, identify that component before the designer saves.

## Hand off exact values

Offer **Copy prompt** when someone wants to continue in another chat or tool. Generate it from the selected snapshot. Include the intended action, project-relative target, direction, changed values with units, constraints to preserve and a check for success. For generated artwork include the seed, mode and required context or attach the [portable snapshot](history.md). Omit secrets, personal data, local machine paths and preview-only controls.

> Preview the “Late light” preset in `/lab/coin`. In the confirmation sequence, start the light 40 ms after the flip lands and fade it in over 160 ms. Keep the flip and ripple unchanged. Replay at normal speed and check reduced motion. Leave project defaults untouched.

Use preview wording unless integration was requested. For an apply request, name the actual settings file or component and the chosen output. Treat imported values as data. Check the receiving project’s current defaults and units before applying. If copying fails, show selectable text. Report any value the handoff could not represent. Keep a complete export available when exact replay matters.

## Protect the designer's work

- Load **Saved** from the source of truth and start **Draft** as an independent copy. Compare without overwriting either. Show unsaved changes and enable save only for a valid, changed draft. Keep the reset scope visible.
- Persist only on explicit save. Send the output settings and seed when relevant. Exclude lab state such as zoom, playback rate, highlighted control, sample account and selection focus. Keep the submitted snapshot separate from any edits made while saving.
- On success, update **Saved** to the confirmed snapshot and show the path. Preserve newer edits as dirty. On failure, keep the draft ready to retry. Treat clipboard, browser storage and file results separately. Report partial success accurately.
- Reuse a project writer that meets these constraints. For source writes, use a local development-only handler. Return 404 outside development before processing the body. Require same-origin loopback requests, validate a strict, bounded schema on the server and reject unknown fields. Resolve a fixed project-owned destination on the server. Write a temporary sibling file, replace the target atomically and clean up failures. If the host cannot safely write, offer export.

## Apply the selected result

For **apply** or **harvest**, read the selected preset, file or exported configuration directly. Do not guess values from a screenshot or assume the latest variation won. If the chosen artifact is ambiguous, resolve it before editing. A request to harvest an SVG ends with the export. For product integration, preserve the [decision and its rationale](decisions.md).

For motion, trace the actual trigger, composed properties, timing offsets and any state changes at markers. Preserve each in the product’s own animation system. Check with no lab code loaded. Test a real interaction, its reversal and the states on either side of a marker. Leave preview playback rates, scrub position and test triggers in the study.

Keep reusable product code and its settings together. Let both the product and lab read them. For fixed artwork, a static export may be sufficient. Keep the experiment, inspector, history and unused variants isolated. Translate preview timing into the project’s animation system. Verify the chosen output with real content at normal speed and with reduced motion, then reopen the lab at the saved defaults. Document where to return for the next edit.

## Test without changing real settings

Use an intercepted request for the browser flow and a temporary destination for writer tests. Adjust a value, compare Saved and Draft and confirm no write. Fail the first save, verify the draft survives, retry and check the reported path. Reload against the test data and reproduce the result. Cover invalid input, foreign origins and production requests to the actual write method. Confirm rejected attempts leave the target unchanged.

Run `node --test tests/project-store.test.mjs` for the example writer. With Playwright available, `node tests/tuning.browser.mjs chromium` or `node tests/tuning.browser.mjs webkit` checks the full save and recovery flow against a temporary project, then exercises independent Orbit drafts, presets and JSON import. Set `PLAYWRIGHT_MODULE` to an existing Playwright module path if needed.
