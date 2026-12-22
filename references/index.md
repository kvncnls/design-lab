# Find an experiment

Use the project’s existing development-only [workspace](workspace.md). Give each active study one full-width link in a semantic list. Show a distinctive name, a line about what someone can try, the type, category and local creation date and time. A small project can hide controls that offer no meaningful choice. Keep standalone sketches independent.

## Register each study once

Reuse the current registry or route metadata. Keep a stable ID or path, a name and a short description. Add three fields when creating a page.

- **Type** describes why someone opens it. A **Tool** tunes, measures, converts or generates something. A **Prototype** lets someone try a screen, interaction or flow. For a hybrid, pick the main purpose and mention the other capability in the description. A menu prototype with a speed slider is still one prototype.
- **Category** names a familiar area of the project. A menu motion tool and a menu layout prototype can both belong to **Navigation**. Reuse a short, consistent set of labels. Put missing categories under **Uncategorized**.
- **Created** is a fixed timestamp with a time zone. Preserve it across edits, renames and moves. For older work, use a reliable original record or show **Date unknown**. File modification, checkout and build times can change the order incorrectly.

Keep active [legacy links](workspace.md#existing-proto-pages) usable without migrating pages. If the type is unclear, keep the entry in **All** until classified. Keep [archived work](decisions.md#archive-a-study) reachable separately.

## Browse and return

1. Start with **All** types, all categories, an empty search and **Newest first** in a single list. Show the visible count. Keep search and controls reachable on narrow screens.
2. Match name or description as someone types, ignoring case and surrounding spaces. Combine search, **All / Tools / Prototypes** and a single category. Count each type after search and category filtering. Keep choices available when the result is empty. Offer **Clear filters** to reset these three inputs while keeping the sort and grouping.
3. Offer **Newest first**, **Oldest first** and **A–Z**. Compare instants for dates. Keep unknown dates last in either time order. Break ties by natural name order, then stable ID. A–Z works even when dates are missing.
4. **Group by category** is independent of sort. Show nonempty groups alphabetically, with Uncategorized last. Apply the selected order inside each group. With one category, skip the redundant heading and hide the grouping control when a specific category is selected. Preserve the preference.
5. On return, restore search, type, category, sort, grouping, scroll position and keyboard focus on the opened link. Use the project’s navigation state or validated, tab-local view state scoped to this index. Restore the list before scrolling. Ignore invalid choices and handle a missing link or unavailable storage gracefully. Keep experiment settings and drafts separate.

## Exercise the index

Try the [offline example](../assets/index-example.html). It uses the dates these examples entered the collection. For a project, use its own registry, components and development gate.

Check a small collection and a busy one. Combine filters, try an empty result, clear it and change sort inside groups. Include tied timestamps, an undated entry and similar names. Open a lower row with the keyboard, return and verify focus and scroll. Check touch, wrapping and activation at phone width. Follow each changed link and [check production isolation](workspace.md#check-isolation).
