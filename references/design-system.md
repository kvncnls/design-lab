# Design Lab interface

The [component gallery](../assets/gallery-example.html) is the working reference. The [shared CSS](../assets/design-system.css) defines the visual defaults. These adapt Monad Design System principles for compact editing tools using plain HTML, CSS and JavaScript.

## Choose the right visual language

| Surface | Decision |
| --- | --- |
| Lab index, controls, inspector, saved drafts, canvas tools, feedback | Use Design Lab in every project. Keep the interface grayscale. Preserve color in previews, artwork, swatches, data and thumbnails. |
| Product with an established design system or local style | Use its actual components, tokens, states, voice and typography. A different theme in the lab must leave the product unchanged. |
| Functional prototype, dashboard or utility with no design direction | Start with these neutral foundations. Follow the task’s hierarchy and the platform’s conventions. Use color where it communicates product meaning. |
| Marketing, identity, illustration or open visual exploration | Follow the brief and [explore](explore.md) distinct directions. Keep the inspector consistent while varying the work. |

A requested style, reference or project requirement takes precedence. For example, compare two mobile docks in the app’s own visual language. Both use the same inspector. A new inventory tool with no visual brief can use the lab's field and action patterns.

## Compose from the task

1. Give the working subject the most space. Keep the common adjustment and its result visible together. On narrow screens, stack or dock controls and keep the preview reachable. Let the control area scroll independently if it floats.
2. Group controls by what they change. Put the label, slider, exact input, unit and individual reset together. Align numbers. Reserve the reset space to prevent movement. Keep Enter and Exit visible together, with independent values.
3. Give one action in a group the strongest emphasis. Use a filled **Save** or **Export JSON**, a secondary **Show saved**, quiet **Reset all**, and labeled icon buttons for Undo and Redo. Keep destructive actions unambiguous. Hide extra detail behind **View changes** or **Presets & sharing**.
4. Use a segmented choice for a few mutually exclusive states such as Canvas and Preview. Prefer a select for a longer list. Keep selection visible through contrast and shape, expose it programmatically and preserve the draft when switching views.

## Use the shared styles

Load `design-system.css` first, then only the [modules](tooling.md) the study uses. Inline them in a single-file experiment. No package, provider, build step or font download is required.

```html
<link rel="stylesheet" href="design-system.css">
<section class="dl-ui" aria-label="Inspector" data-dl-theme="system">
  <label>Layout <select class="dl-input"><option>Compact</option><option>Roomy</option></select></label>
  <button class="dl-button dl-ghost" type="button">Reset</button>
  <button class="dl-button dl-primary" type="button">Apply to draft</button>
</section>
```

Wire actions to the draft. Use `.dl-button` for a secondary action, `.dl-icon` with an accessible name for an icon, and `.dl-segments` around buttons with `aria-pressed`. Keep native form and keyboard behavior. For a complete editor reuse [controls](tooling.md#connect-a-draft) and the [tuning footer](tooling.md#keep-a-tuning-session).

- **Scope.** Set `data-dl-page` on a standalone lab body. In an app, scope `.dl-ui` to a sibling of the preview. Use `data-dl-theme="light"` or `"dark"` on that root to override the system preference. Fixed-color fixtures own their color scheme, font and foreground. Keep lab assets out of the product build.
- **Surfaces.** Use `--dl-page` for the work area, `--dl-surface` for grouping, `--dl-raised` for fields and `--dl-floating` with `--dl-shadow` for floating tools. Separate adjacent rows with one `--dl-line`. Use `--dl-ink` for text and `--dl-muted` for supporting detail.
- **Size.** Use the 4 px spacing scale, 8 px between related controls and 16–24 px between groups. Compact controls are 32 px, regular form fields 36 px with `.dl-form` and touch targets at least 44 px. Use Inter when available, system sans otherwise, tabular numerals for changing values and monospace for code.
- **States.** Gate hover on hover-capable devices. Show pressed feedback immediately. Keep keyboard focus visible and unobscured. Associate error text with its field. Test disabled, selected, dirty, saving and failure states. Honor forced colors.
- **Motion.** Use shared timing for feedback, disclosure, entrance and exit. Respect reduced motion and keep interaction feedback separate from the animation settings being edited.

Check both themes with the same draft, a keyboard and a phone. Test the actual preview before and after a theme change. With Playwright available, run `node tests/design-system.browser.mjs chromium` and repeat with `webkit`.
