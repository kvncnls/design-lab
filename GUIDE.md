# Design Lab guide

[Quick install](README.md#quick-install) · [Screenshots](README.md#try-it-offline) · [Offline examples](#try-it-offline) · [Example requests](#example-requests) · [Prompt reference](#ask-in-your-own-words)

| I want to… | Start here |
| --- | --- |
| Pick a useful first experiment | [Choose the right ambition](#choose-the-right-ambition) and [try one action](#time-to-first-usable-experiment) |
| Explore a flow or compare screens | [Canvas and Preview](#switch-between-canvas-and-preview) |
| Tune a transition or coordinate effects | [Motion controls](#tune-motion) and [timeline](#several-effects) |
| Keep a favorite and try a variation | [Design rounds](#explore-a-design-in-rounds) |
| Find an existing study | [Where experiments live](#where-experiments-live) |
| Save, share or apply a result | [Know what changes](#know-what-changes) |

Describe the result you want or the part you’re stuck on. Design Lab can make a precise edit, put alternatives in front of you or turn a hard-to-judge detail into something you can adjust live. Try it in a standalone HTML file or your project’s development-only `/lab`.

> Explore generously. Select deliberately. Refine relentlessly. Ship what belongs.

Keep the `design-lab` folder together, including `assets/`, `references/` and `agents/`. Start a new chat and use `$design-lab`.

## Start with the result you need

| Ask in your own words | What to expect |
| --- | --- |
| “Set the fade to 180 ms.” | A direct change. |
| “We’ve tried three durations. It still jumps when I tap twice. Diagnose it first.” | An explanation of what to reproduce and a proposal for testing that moment. No edits. |
| “Let me tune how this opens and closes.” | The real interaction with its current settings, independent controls and replay. |
| “Show me different ways to pick a session.” | Working alternatives at full size, with the same difficult content in each. |
| “Keep B’s layout and try a faster close.” | A separate draft of B with the original available for comparison. |
| “Export the poster I picked as SVG.” | The selected artwork in the requested format. The lab stays available. |

Try the [menu](assets/menu-example.html), the [session picker](assets/schedule-example.html) or the [journey canvas](assets/journey-example.html) locally. See [all examples](#try-it-offline).

## Choose the right ambition

The medium changes what deserves attention.

| Medium | Aim for |
| --- | --- |
| Everyday app | Ease, confidence and a detail that stays useful through repetition |
| Marketing or landing page | Story, intrigue, desire and memorability that serve the message |
| Graphic design, illustration or visual identity | Visual impact, originality, composition and point of view |

Start here or bring a question from Soul. If you like one poster better, try its lettering on the other version. You can ask Soul to explain what changed and why it might matter. Either Skill works alone. You choose what to keep. A preference is useful even before anyone has tested how the audience responds.

## Time to first usable experiment

Start with the quickest way to test the idea. For a fade, you should be able to change the timing, see the real transition and replay it. Use undo or reset when the edit needs recovery. For a prototype, you should be able to try the main action and repeat it. That can be enough. Add [editing tools](references/editing.md) individually when they help answer the question.

Try a rough sketch just to see what happens. Push it until it breaks, then bring back what worked. When choosing what to ship, give the strongest alternatives the same attention to detail.

### Design Lab styling

The [component gallery](assets/gallery-example.html) shows the shared controls in System, Light and Dark. Edit the drawing, try Undo and Redo, then switch themes with a draft open. Choose a working example under **Tools in context** to inspect more controls.

The [Design Lab system](references/design-system.md) takes cues from MDS-React and works in standalone HTML. The index, inspectors and feedback pins stay grayscale. The product keeps its own components, typography, colors and interactions. A functional prototype with no visual direction starts with neutral defaults. Marketing, identity and creative explorations follow the brief.

Drag a floating settings panel by its title or use the minus button to minimize it. Press **Shift+H** on a `/lab` study to hide or show the panel. After **Hide**, use the button with the panel’s name to reopen it. Orbit calls it **Settings**. Canvas studies call it **Design Lab**. It reopens where you left it, even when minimized. Reloading resets the panel. Builders can [change or disable the shortcut](references/tooling.md#move-floating-controls) if the app already uses it.

## Switch between Canvas and Preview

In a canvas study, select **Design Lab** or press the configured shortcut (default **Shift+H**). **Canvas** shows the screens together. **Preview** opens the outlined screen at full size. Try a few steps, then return to Canvas. Your edits, current step, pan and zoom stay with you on the same study page.

| Ask | What opens |
| --- | --- |
| “Show the full journey on a canvas.” | The main flow with all reachable branches expanded, including retries and recovery. Unknown transitions stay marked. |
| “Show just the happy path.” | The main route to success. |
| “Put these designs on a canvas.” | Live drafts you can arrange and edit independently. |
| “Show every state of this component.” | Supported states grouped for comparison. |
| “Let me try it from here.” | Preview at the current screen. |

Try the [room booking journey](assets/journey-example.html). Pick 11:00 in Preview and follow the conflict back to the form. Return to Canvas to see where the journey branches.

## Tune motion

Every animation has **Duration**, **Easing** and **Start time**. A linked clip shows its start as an offset from an event. Groups also have **Stagger**. Start time controls when the first item moves. Stagger controls how long each following item waits after the previous one starts.

Try **Enter** and **Exit** in the [palette menu](assets/menu-example.html). Give opening a longer stagger and closing a shorter duration. Adjust blur and easing separately. Each edit replays the direction you changed. **Replay** works from either state and **Reset** leaves the other direction alone.

Use **Original** and **Replay** to compare the original and your draft from the same starting state. Slow playback to ½× or ¼× for a closer look, then check at 1×. **Copy changes** prepares a prompt with the changed settings. Playback speed stays in the preview. Use the menu itself to try a quick reversal. You can link a single property across both directions. Unlink it to resume editing each side independently. For a one-way animation, such as the arrival of a saved message, you’ll see just the direction it uses.

### Precise values and undo

Every slider has a number field beside it. Drag for a quick comparison or type an exact value. In [Save confirmation](assets/timing-example.html), type **183** in the duration field for a 183 ms fade, then focus the slider. Arrow keys move by 10 ms, **Shift** by 100 ms and **Alt/Option** by 1 ms. A modified value reveals **Reset**. Resetting duration to 180 ms leaves your start time and easing intact.

When a study has several meaningful edits, use **Undo** and **Redo** with the toolbar or **⌘Z** on Mac and **Ctrl+Z** on Windows and Linux. Add **Shift** to redo. A drag or trim takes one step to reverse. A simple preview can use native undo or a property reset without a history toolbar. Scrubbing and replay leave edit history intact. Text fields keep their native shortcuts.

### Several effects

Use one [scrubbable timeline](references/timeline.md) when coordinating several effects. Drag a clip horizontally to move it, trim either edge or type exact times on the track. Choose its easing in the inspector. Paused edits keep the playhead fixed.

For an instant change such as swapping a menu icon, place a [point on the timeline](references/timeline.md#mark-an-instant). Move it to choose when the icon changes. Scrub backward over it to restore the earlier icon.

Drag the grip beside a name up or down with a mouse or touch. You can also focus it and press **↑** or **↓**, **Home** or **End**. The study remembers your arrangement separately from the motion. Changing a time leaves the rows in place, and moving a row leaves playback and undo history intact.

**Easing** starts with the current motion. Choose a preset or use **Custom** in the curve editor to drag handles or enter exact values. Scrubbing and playback use the same curve.

In the [Ripple study](assets/example.html), select **Glow** by its name or clip. Both highlight, and the right inspector shows its palette, brightness, spread and easing. Use **Inspect** to reach those controls on a phone. Choose **Presets → Save snapshot** to save all three curves together. With browser storage enabled, you can recall the snapshot after reloading. **Copy prompt** includes the settings for use elsewhere.

To try a change across effects, set **Glow** to **Ease in**, open **Copy and paste properties** and choose **Copy from Glow**. Select **Ripple** and paste just **Easing**. Its palette and timing stay put. Use **Hold for original** with a pointer, Space or Enter to see the original at the same instant. Release to return to your draft. Use the reset arrow beside a changed property to restore just that value.

## Save your tuning

Open [Menu motion](assets/menu-example.html), [Orbit](assets/controls-example.html) or [Save confirmation](assets/timing-example.html). Try **View changes** to compare exact values, copy the differences or reset one property. **Show original** previews the starting point without changing the draft. **Undo** reverses one gesture. **Reset all** in the footer restores the whole study, including other variants.

**Presets & sharing** keeps named presets in this browser. Recall, rename or remove one, or reuse its name to update it. **Export JSON** downloads a portable draft. **Import JSON** restores it as one undoable edit. With browser storage enabled, you can also restore or discard an unfinished draft for seven days.

### Try a project save

From a writable copy of the Design Lab repository, run `node assets/serve-lab.mjs` and open [Menu motion](http://127.0.0.1:4173/lab/menu/). The same server hosts the [component gallery](http://127.0.0.1:4173/lab/gallery) and [all studies](http://127.0.0.1:4173/lab/). No packages are required. The example binds to this machine and refuses production mode.

1. Set Enter duration to 320 ms. Choose **Show saved** and **Show draft** to compare.
2. Select **Save**. Check the confirmation for `assets/menu.config.json` and reload. Only this lab reads that file. **Reset all** now returns to 320 ms.
3. Edit again. **Copy link** under **Presets & sharing** lets someone running a compatible local copy choose **Load shared draft**. The link contains settings. Use it only for non-sensitive values.

![Menu motion in the local lab with the saved duration of 270 ms beside a 320 ms draft and the destination under Save.](assets/screenshots/save-tuning.png)

If the file changed elsewhere, choose **Review latest settings**. Inspect **View changes** against the new file before choosing **Save** again. You can export the draft at any time. Stop the local server with Control+C.

## Try it offline

Open any example in a browser with its neighboring files in place. No packages or server are required. Each example is a separate starting point. A direct question may need no example at all.

| Try | What to look for |
| --- | --- |
| [Lab index](assets/index-example.html) | Browse the examples. Try filtering, grouping and sorting, then open a study and go back. |
| [Component gallery](assets/gallery-example.html) | Tune the contour drawing, switch themes and compare working controls. |
| [Menu motion](assets/menu-example.html) | Change the palette. Compare your opening and closing edits with the original at normal or reduced speed. |
| [Orbit study](assets/controls-example.html) | Switch between Bloom and Halo to see each draft’s live thumbnail. Minimize Settings, drag the title bar and press Shift+H twice to bring it back in place. Tap the title to switch sides or use the arrow keys and Home. |
| [Session picker](assets/schedule-example.html) | Try choosing a festival session by schedule or interest. Compare two executions of either idea and tune a layout. |
| [Festival poster](assets/poster-example.html) | Explore three art directions. Try another composition, vary the seed and export the chosen SVG. |
| [Save confirmation](assets/timing-example.html) | Delay the fade, adjust its duration and choose an easing. Use Shift for larger steps or Alt/Option for finer ones. |
| [Reference measurement](assets/measure-example.html) | Inspect a rendered source and sample local colors. Separate the measurement from your interpretation. |
| [Print motion](assets/freeform-example.html) | Branch a print with + and compare different start times, durations and easing on the same clock. Only the view and original positions survive reload. |
| [Notice tones](assets/components-example.html) | Compare public variants with matched content. Select a notice and open its dialog using the keyboard. |
| [Room booking](assets/journey-example.html) | Try the conflicting 11:00 slot and retry. Return from full-size inspection to the same map. |
| [Feedback](assets/feedback-example.html) | Pin a note, resolve it and copy a handoff with its context. |
| [Ripple study](assets/example.html) | Set the ripple’s offset from landing, then adjust the stagger between rings. The inspector shows the gap in milliseconds as you trim the clip. |

Start with the project’s own controls. The [browser tools](references/tooling.md) are optional. The examples leave product files alone. Save confirmation supports local draft recovery and JSON export. With browser storage available, Ripple remembers your row layout and named snapshots separately from a temporary draft. Reload after an edit to **Restore draft** or **Discard**. Recovery expires seven days after the last edit.

## Explore a design in rounds

Ask for [different ideas](references/explore.md) when the direction is open. Each should give you a different reason to choose it. If you know the idea you want, start with the part you’re still deciding. When you cannot explain a preference, keep the task, content, viewport, seed and starting state steady while changing one variable at a time.

| Ask for | UI prototype | Graphic design |
| --- | --- | --- |
| **Concepts** | “How could a visitor find a festival session?” | “What could make this festival poster recognizable?” |
| **Executions** | “Keep the schedule. Let me compare organizing it by time and by room.” | “Keep the pattern. Show me what circles and ribbons do to the composition.” |
| **Parameter variations** | “How tightly can we space the listings while keeping long titles readable?” | “Hold the composition and seed. Let me change mark density.” |

In either festival example, choose a concept, select **Explore executions** and then **Tune this design**. **Branch from here** keeps an exact source while you edit a copy. Follow the source link or use **Round** to revisit any earlier set. A branch starts with the same settings. On the poster, **New variation** changes only the seed.

**Export JSON** saves the design settings and related rounds to a file. Use **Open JSON** in the same example to return to your selection. Trial interactions, recent seeds and undo history stay in the current page. Export before leaving. The [two walkthroughs](references/rounds.md#try-the-studies) take you from an open brief to a design you can reproduce.

For artwork you want to reopen, keep what you need to reproduce it. A procedural illustration may need its seed, renderer version and original dimensions.

If an interaction or architecture would be costly to change and has no reliable precedent, Design Lab usually compares two or three approaches. Each one tests a specific prediction. A familiar pattern or a choice you’ve already made can go straight to verification.

## Where experiments live

Open `/lab` on your development server to find the project's experiments. Each new experiment that needs a page gets one stable address, such as `/lab/registration`. Compare variants and follow a journey on that same page. A quick inline adjustment or standalone HTML example needs no route.

The [lab index](references/index.md) opens with the newest experiments first. Search names and descriptions, filter by **Tools** or **Prototypes**, or pick a category. Use a tool to adjust or measure something. Open a prototype to try a screen or flow. An experiment that does both appears once, under its main purpose.

Sort by creation time in either direction or by name A–Z. Turn on **Group by category** to keep related experiments together in that order. Open an experiment and go back to the same filters, sort order, grouping and scroll position.

Existing `/proto` pages can stay in place while you finish a comparison. If you ask to move a study into `/lab`, its old link can redirect to the new page in development. See the [routing and migration guide](references/workspace.md).

## Example requests

**An existing lab**

> Organize /lab so I can find the navigation prototypes, sort them by name and come back to the same place. Keep the existing experiment links working.

**A visual language**

> Extract the spacing and type relationships from this reference. Tell me which values you could measure and which you inferred. Check the rules on a new empty state.

**A component comparison**

> Compare the supported button sizes with the same long label. Let me inspect each one at full size and open the real menu. Keep submissions local.

**A journey**

> Show the full journey on a canvas. Let me try the booking conflict and retry from the same draft. Mark any transitions we haven’t verified.

**Menu motion**

> Let me tune how the mobile menu opens and closes. Keep each layout’s motion settings separate.

**One-way animation**

> Use $design-lab to tune when the confirmation appears in /lab/receipt. Keep our existing replay button.

**Several effects**

> Give the mark, glow, coin pop and background ripple separate clips. Show the landing marker and let me start the glow 30 ms before landing. Keep the saved timing unchanged.

**A reference match**

> The title wraps differently in my phone screenshot. Compare the same content at the original width and tell me what explains the difference before changing the typography.

**A one-time conversion**

> Convert our timing spreadsheet to the JSON format the player already reads. Keep the source intact, flag any rounding and check the exported file in the player.

**A rare state**

> Open the failed upload row with a long filename. Let me retry, reset while the response is pending and see whether a late response changes the row. Use local examples only.

**A few ways to solve a problem**

> Use $design-lab to compare our current guide navigation with an inline outline and a bottom sheet. Try the longest topic names at phone width. Show me the same state in each version.

> Mix the outline with features from the other versions. Let me toggle the pieces, undo a change and send a favorite to a teammate running the project locally.

**An unfamiliar visual style**

> Use $design-lab to research a two-color print texture for our hero. Show me the sources and proposed rules first. Once we agree, let me shuffle designs and reopen a favorite.

> Lock the palette. Shuffle only the texture settings and show my pinned versions as thumbnails. Copy a prompt so I can reopen my favorite in another chat.

**An engineering decision**

> Use $design-lab to find out whether our SVG coin would feel smoother on Canvas. Match the appearance and gesture, measure on the same phone and explain the trade-offs.

## Ask in your own words

These are shortcuts for requests. Use any one independently.

| Ask | Result |
| --- | --- |
| `diagnose` | Identify what makes the result hard to judge. Propose a direct fix or a focused experiment and stop before building. |
| `research` | Visual vocabulary, sources and proposed constraints. Stop before building for research alone. |
| `explore` or `compare` | New concepts or executions with a gain and cost for each, or a fair comparison of existing options. |
| `branch` | A new round from a chosen draft with a way back to its source and earlier alternatives. |
| `extract` or `measure` | [Find the rules](references/extract.md) that give a reference its character, or inspect one property. |
| `freeform` | [Arrange and branch live drafts](references/canvas.md) with independent or linked edits. |
| `components` | [Compare supported variants](references/components.md) under matched conditions. |
| `journey` | [Trace actions and outcomes](references/journeys.md) with optional recovery branches. |
| `canvas` | Show a spatial overview of live screens and mapped branches. |
| `preview` | Use the current screen at full size and follow the journey from the current step. |
| `comment` or `evidence` | [Pin feedback](references/evidence.md) and explain what was checked. |
| `match` | [Compare a specific target](references/match.md) and isolate the cause of a visible difference. |
| `convert` | [Transform an asset or dataset](references/convert.md) for the format your project expects. |
| `recreate` | [Open a hard-to-reach state](references/states.md) or replay the steps leading to it. |
| `tune` or `riff` | Adjust a value, or try a new direction around a favorite. |
| `timeline` | Scrub coordinated effects together. Drag clips horizontally to change timing or move rows vertically to organize the view. |
| `motion` or `animation` | [Tune both directions](references/tune.md#tune-enter-and-exit) and replay each from its starting state. |
| `easing` | Compare current motion with a preset, custom Bézier curve or spring at the same frame. |
| `lock` or `shuffle` | Protect settled values or vary a selected group within its bounds. |
| `mix` | Combine chosen features and preserve the originals. |
| `generate` | Reproducible variations with a visible seed and live controls. |
| `benchmark` | Evidence about competing implementations and the limits of the measurements. |
| `undo` or `redo` | Reverse or restore a draft edit, including linked effects. Saved settings stay unchanged. |
| `keep` or `archive` | Record a choice, or move an older study out of the active list while keeping it accessible. |
| `save`, `apply` or `harvest` | Write settings to a named destination, integrate the chosen result or produce the requested asset from saved values. |

## Know what changes

**Pin a design** keeps a snapshot in the current browser. A comment pin marks a location in a feedback record. A named preset is a reusable starting point. Use a portable link or JSON export to share a configuration with someone running a compatible copy of the project. Choose whether to load shared settings into the draft.

**Copy prompt** describes the target, chosen values and what to preserve for another agent. Attach the exported settings when exact reproduction matters. Copying a prompt leaves the project unchanged.

**Save settings** writes to the project file shown by the lab. If the product already reads that file, the saved settings become its defaults. For exploration without changes to those defaults, ask for preview only.

When you are ready to use a decision in the product, identify the chosen design and the checks that matter.

> Apply the outline I chose in /lab/navigation. Keep the lab for future comparisons. Check the live guide with a keyboard and at phone width.

A decision belongs to the experiment. Repeated feedback can lead to a proposed project rule. The designer approves its scope before adoption.

[Back to Design Lab](README.md) · [Skill instructions](SKILL.md) · [Changelog](CHANGELOG.md)
