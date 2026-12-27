---
name: mulbit
description: Builds React interfaces with Mulbit, a liquid glass design system (npm package `mulbit`). Use when a project has `mulbit` in its package.json and UI is added or changed, or when the user asks for liquid glass, refracting glass, frosted navigation, glass buttons, menus, dialogs or sheets with Mulbit. Not for other glass libraries.
---

# Mulbit

The docs of the installed version are in `node_modules/mulbit/llms/`: `index.md` lists every page, `<component>.md` has usage, examples, props and accessibility. Read the page of a component before you use it for the first time. Do not guess props. The docs are in Korean; code and prop names are English.

## Setup, once per app

1. `import "mulbit/styles.css";` in the entry file (`node_modules/mulbit/llms/installation.md`).
2. `body { color: var(--mulbit-color-fg-neutral); background: var(--mulbit-color-bg-layer-default) }` and `isolation: isolate` on the app root. The font (Pretendard) comes with the stylesheet; another one is set with `--mulbit-font-family-sans`.
3. `<SnackbarRegion />` near the root if `snackbar()` is used.

## Rules

1. **Glass floats, content does not.** Bars, floating buttons, menus and dialogs are glass. Text, lists, tables and long forms lie on opaque layers (`Card`, `List`, `var(--mulbit-color-bg-layer-default)`).
2. **No glass in glass.** Inside `Dialog`, `BottomSheet`, `Popover` or a `GlassSurface` use flat variants: `ActionButton variant="neutralWeak"`, inputs with `variant="filled"` (the default). One `brandSolid` action is fine.
3. **One tinted action per screen**: `brandSolid`, `neutralSolid` or `criticalSolid`.
4. **Never fade, filter or mask a wrapper around glass.** `opacity` below 1, `filter`, `mask`, `clip-path`, `mix-blend-mode` or `will-change: opacity` on an ancestor switches the glass off. Animate the glass element itself, or move the wrapper with `transform`. Watch out for page transitions and motion libraries.
5. **Glass needs something behind it.** Let content scroll beneath bars and leave room at its end. On a plain white page prefer flat variants.
6. **`clear` glass only over photos and video you control**, with something dark behind it.
7. **Colours come from tokens** (`vars` from `mulbit/vars`, or `var(--mulbit-…)`), never as hex, so that both themes work. A part of the page in the other theme is a `<ThemeScope theme="dark">`, which its menus and dialogs follow; the attribute `data-mulbit-theme` alone does not reach those. Give the scope `color` and `background` if text lies on it. Tokens are changed in `:root, [data-mulbit-theme] { … }`, not in `:root` alone (`theming.md`). Text on `thin`, `regular` and `thick` glass is `color.fg.onGlass`, and `onGlassMuted` works on the last two.
8. **Icon-only controls need an `aria-label`.** Inputs need a `label`, or an `aria-label` where none is shown.
9. Another element: `render={<Link href="/docs" />}`. There is no `asChild` and no `as`. A trigger draws the button and not the other way round: `<Dialog.Trigger render={<ActionButton>열기</ActionButton>} />`.
10. Do not override `.mulbit-*` classes to change a look. Use props, then tokens, then `className` for layout.

## Which component

| Need | Use | Not |
| --- | --- | --- |
| Run something | `ActionButton` | |
| The main thing to do on a screen, always in reach | `FloatingActionButton` | a second `brandSolid` |
| Two to five related tools | `ButtonGroup`, with `pressed` on an item that stays on | separate glass buttons side by side |
| On or off, at once | `Switch` | `Checkbox` |
| On or off, saved with a form | `Checkbox` | `Switch` |
| Several of a few, under one name | `CheckboxGroup` | `Checkbox`es in a `Field` |
| An input this system does not have, such as a date | `Field` with `FieldControl render={<input type="date" />}` | a bare `<input>` |
| A mark like "saved" or "following" | `ToggleButton` | `Switch` |
| One of 2 to 5, always visible, changes a view | `SegmentedControl` | `RadioGroup` |
| One of a few in a form, with explanations | `RadioGroup` | `SegmentedControl` |
| One of many | `SelectField` | `RadioGroup` |
| Filters | `ChipGroup` | `SegmentedControl` |
| Sections of one page | `Tabs` | `BottomNavigation` |
| The roots of an app on a phone | `BottomNavigation` | `Tabs` |
| Must be answered before going on | `AlertDialog` | `Dialog` |
| A short task over the page | `Dialog`; on phones `BottomSheet` | a new page |
| Actions behind a button | `Menu` | `Popover` |
| A little more about one thing | `Popover` | `Tooltip` |
| The name of an icon | `Tooltip` together with `aria-label` | `Tooltip` alone |
| Something is done | `snackbar("저장했어요")` | `Dialog` |
| Something to know that stays | `Callout` | `snackbar` |

## Before you finish

- Look at it in light and dark, over a bright and a dark background.
- Set `data-mulbit-transparency="reduced"` on `<html>`: everything must still be readable and usable.
- Set `data-mulbit-refraction="off"`: this is what Safari and Firefox show.
