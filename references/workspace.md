# Choose a workspace

Read local instructions and any guide such as `docs/LAB.md`. Look for an existing study of the same decision before creating a page. Preserve unrelated routes, fixtures, tests, settings and published behavior.

Use an existing test, component preview or [state fixture](states.md) when it already exposes the decision. A one-off [conversion](convert.md) can end with a verified file. Create a new page only when the request or interaction needs one.

Use a [canvas](canvas.md) when requested or when moving between related views helps the designer decide. An inline control, a single preview or an outline may be enough for a smaller question.

For a canvas study, put the [Canvas and Preview switch](canvas.md#switch-between-canvas-and-preview) in the floating Design Lab controls. Keep both views on one development-only study page with one index entry. Switching views reuses the mounted screens and changes neither the URL nor the draft. Apply the same [development gate](#development-only) to both views and their assets.

## New project pages

Use one development-only index at `/lab`. Give each new study one stable `/lab/<slug>` page, including short-lived prototypes and studies in projects that already have `/proto`. Preserve the project's base path and locale prefixes. Choose a readable slug for the question, such as `/lab/registration`. Keep variants, controls and journey steps on that page.

Add the page and its [index entry](index.md) together. Create the index if missing. Reuse the project’s route metadata or registry. Include the name, description, path, type, category and creation time. Link only to the current page for each study. Keep lab links out of public navigation, feeds and sitemaps.

If the study uses a [canvas](canvas.md), a link such as `/lab/registration#lab/registration/retry` opens the retry preview inside the same page. The canvas copies the page path and fragment. It omits query parameters, drafts and saved settings.

Use a compact **Lab** list, newest first. Follow the [index guide](index.md) for search, type and category filters, sorting, optional grouping and restoring the visitor’s place. A single experiment can stay a single link.

## Existing `/proto` pages

Use `/proto` only to maintain an existing prototype or keep an old link working. Leave unrelated prototypes alone. An index update or a new experiment does not authorize a migration.

For an index-only request, link each working study once. Keep a working `/proto` link if it is the only page for an active study. Flag broken links with no known replacement. Leave the studies themselves untouched.

| Situation | What to do |
| --- | --- |
| Someone is still comparing options or asks for a small fix | Work at the existing URL. Keep one implementation. |
| The prototype will be reused | Propose a stable lab URL. When the move is in scope, move the study once and update its index entry, callers, docs and tests together. |
| A lab page already replaces the prototype | Verify that it serves the same purpose. Point the old page directly to it with a development-only redirect. Keep the redirect out of the index. |
| The experiment is finished | Keep the decision and rationale. [Archive](decisions.md) useful work. Remove a disposable page only when removal is requested and its callers have been handled. |

For example, after moving `/proto/hero` to `/lab/hero`, list only `/lab/hero`. Keep the old bookmark working in development. If the replacement is unclear, keep the original page until the destination is settled. Avoid blanket redirects to `/lab`.

Before moving a page, check incoming links, presets and saved settings. Preserve stable study and item IDs. Carry over only supported, non-sensitive query parameters. For example, keep `?view=compact` if the new study supports it. Test fragment links in the browser and report any state that cannot be restored.

Redirect page visits only. Update callers of [save handlers](save-and-apply.md) explicitly. Reject writes to retired endpoints and keep product defaults unchanged during migration.

## Development only

Gate the index, every study, old page, redirect and write handler independently. Check the runtime environment on the server before importing a preview, redirecting or processing a request. Return 404 outside development. Exclude lab entries, imports and assets from static production builds.

Keep the editor and its styles, storage, keyboard shortcuts and clock inside the experiment. Pass plain settings or sampled values into the real view. Keep product code independent of the editor. Hiding the panel can leave animation, listeners and writes active. Stop them on exit and confirm that a normal product visit never loads them.

## Other contexts

- **No project or a portable sketch.** Use a self-contained HTML file with inline styles, scripts and local sample data. Open it directly and use explicit export for persistence. Skip the server, index and file writer. Keep it outside public assets.
- **An interaction that depends on live surroundings.** First reproduce the relevant neighbors and states in isolation. When that would distort the decision, explain why. Use an existing development-only mount or a single reversible adapter at the boundary. Keep variants outside the product component. Gate the adapter at build time and fall back to the real UI. If isolation cannot be verified, use fixtures and explain the limitation. Remove temporary mounts after the comparison and retain the reusable study.

## Check isolation

Open the index and follow each changed link. For a move, open the new URL and an old bookmark directly. Confirm both reach the same study and restore supported state. Check for duplicate entries and redirect loops. Exercise realistic, non-sensitive fixtures and simulated actions.

Use the project's scripts to check direct requests against the production build, including old URLs and actual write methods. Inspect the first response before following redirects. Expect 404s or prove exclusion via the build output. A hidden link or a generic app shell alone proves nothing. Keep the route tests and local guide current.
