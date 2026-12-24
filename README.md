# Design Lab

**Make ideas tangible. Make exploration effortless.**

Design Lab is a skill for coding agents. Compare working prototypes side by side, map a user journey on a canvas or fine-tune an animation. Try it in standalone HTML or your project’s development-only `/lab`.

[Install](#quick-install) · [Prompts](#start-with-the-result-you-need) · [Offline demos](#try-it-offline) · [Full guide](GUIDE.md)

![The Print motion study shows two Overtone designs with different fan angles beside the selected print’s duration, start time and editable Bézier curve.](assets/screenshots/print-motion.png)

*In [Print motion](assets/freeform-example.html), change one fan angle and choose **Replay together**. Every slider has a number field for exact values.*

## Quick install

From your project directory, use pnpm 11 or newer with `minimumReleaseAge` set to at least 1,440 minutes.

```sh
pnpm dlx skills@1.10.0 add kvncnls/design-lab --skill design-lab
```

Start a new chat and name a component in your project.

> $design-lab Let me tune how our mobile menu opens and closes. Keep the current version so I can compare.

## Start with the result you need

| Ask | What you can try |
| --- | --- |
| “Show the full journey on a canvas.” | See every reachable branch. Switch to **Preview** to try a screen at full size. |
| “Show me three ways to pick a session.” | Compare working layouts with the same content and starting state. |
| “Keep the second version, but let me change its typography.” | Tune a copy while keeping the original for comparison. |
| “Set the fade to 180 ms.” | Change only the requested timing. |

On `/lab`, drag the floating panel by its title, minimize it or press **Shift+H** to hide and show it. Builders can [change or disable the shortcut](references/tooling.md#move-floating-controls).

## Try it offline

Download or clone the repository, then open [`assets/index-example.html`](assets/index-example.html) from the Design Lab folder in your browser. Keep the neighboring files together. All [12 studies](GUIDE.md#try-it-offline) work without installing the skill or starting a server.

Open the [component gallery](assets/gallery-example.html) to try the [Design Lab system](references/design-system.md). Switch between light and dark while tuning a drawing. Your product preview keeps its own visual identity.

<details>
<summary><strong>Component gallery</strong> · Try the controls in both themes</summary>

![A dark Design Lab gallery with a contour drawing and controls for profile, contours, twist and line weight.](assets/screenshots/component-gallery.png)

</details>

<details>
<summary><strong>Menu motion</strong> · Compare opening and closing</summary>

In [Menu motion](assets/menu-example.html), set **Enter** duration to **320 ms** and leave **Exit** at **180 ms**. Compare **Original** and **Replay** at ½×, then check at 1×. Tune start time, easing, stagger and blur independently for each direction.

![The open palette menu over a sunrise with separate Enter and Exit sliders, number fields and easing selectors.](assets/screenshots/menu-motion.png)

</details>

<details>
<summary><strong>Room booking</strong> · Follow a conflict and retry</summary>

In [Room booking](assets/journey-example.html), open **Design Lab** and switch to **Preview**. Choose **11:00**, continue and try to reserve the room. Pick another time after the conflict. Switch back to **Canvas** to see both outcomes.

![The room booking canvas maps the form, review, confirmation and time conflict. The floating panel switches between Canvas and Preview.](assets/screenshots/room-booking.png)

</details>

<details>
<summary><strong>Festival poster</strong> · Refine a design and export it</summary>

In [Festival poster](assets/poster-example.html), pick **Type as image**, explore **Offset overprint** and select **Tune this design**. Change the type scale. Export SVG for the artwork or JSON to reopen your design rounds.

![The Form and Field poster beside controls for type scale, mark density, branching and SVG or JSON export.](assets/screenshots/festival-poster.png)

</details>

## Keep what works

In Menu motion, Orbit and Save confirmation, **View changes** shows exactly what you edited. Undo a gesture, save a named preset in your browser or export JSON to reopen elsewhere.

To try [saving to a project file](GUIDE.md#save-your-tuning), run `node assets/serve-lab.mjs` from this folder and open [Menu motion](http://127.0.0.1:4173/lab/menu/). **Save** updates only `assets/menu.config.json` in this example. Ask your agent to [apply the design](GUIDE.md#know-what-changes) when you want to use it in your app.

[Prompt reference](GUIDE.md#ask-in-your-own-words) · [Skill instructions](SKILL.md) · [Changelog](CHANGELOG.md)
