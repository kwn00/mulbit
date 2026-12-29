---
name: mulbit
description: Builds React interfaces with Mulbit, a liquid glass design system (npm package `@mulbit/react`). Use when a project has `@mulbit/react` in its package.json and UI is added or changed, or when the user asks for liquid glass, refracting glass, frosted navigation, glass buttons, menus, dialogs or sheets with Mulbit. Not for other glass libraries.
---

# Mulbit

The docs of the installed version are in `node_modules/@mulbit/react/llms/`: `index.md` lists every page, `<component>.md` has usage, examples, props and accessibility. Read the page of a component before you use it for the first time. Do not guess props. The docs are in Korean; code and prop names are English.

If `@mulbit/react` is not in `package.json` yet, install it with the package manager of the project (`npm install @mulbit/react`, React 18.2 or newer). If the folder cannot be read, the same pages are on the web: `https://mulbit-kohl.vercel.app/llms.txt` and `https://mulbit-kohl.vercel.app/llms/<component>.md`. Those are of the newest version.

This skill may be newer than the package. When something named here is missing from `llms/index.md` or from the page of its component, the installed version does not have it: say so, and offer to update `@mulbit/react`, instead of building a copy of it.

## Setup, once per app

1. `import "@mulbit/react/styles.css";` in the entry file (`node_modules/@mulbit/react/llms/installation.md`).
2. `body { color: var(--mulbit-color-fg-neutral); background: var(--mulbit-color-bg-layer-default) }` and `isolation: isolate` on the app root. The font (Pretendard) comes with the stylesheet; another one is set with `--mulbit-font-family-sans`.
3. `<SnackbarRegion />` near the root if `snackbar()` is used.
4. In an app with settings, offer how see-through the glass is: `useGlassTinting()` with a `Slider`, and `getGlassTintingScript()` in the `<head>` (`tinting.md`).

## Rules

1. **Glass floats, content does not.** Bars, floating buttons, sidebars, menus and dialogs are glass. Text, lists, tables and long forms lie on opaque layers (`Card`, `List`, `var(--mulbit-color-bg-layer-default)`).
2. **No glass in glass.** Inside `Dialog`, `BottomSheet`, `Popover` or a `GlassSurface` use flat variants: `ActionButton variant="neutralWeak"`, inputs with `variant="filled"` (the default). One `brandSolid` action is fine.
3. **One tinted action per screen**: `brandSolid`, `neutralSolid` or `criticalSolid`.
4. **Never fade, filter or mask a wrapper around glass.** `opacity` below 1, `filter`, `mask`, `clip-path`, `mix-blend-mode` or `will-change: opacity` on an ancestor switches the glass off. Move the wrapper with `transform`, or let the glass itself come and go: `<GlassSurface materialize>`, and what opens does so by itself. Watch out for page transitions and motion libraries.
5. **Glass needs something behind it.** Let content scroll beneath bars and leave room at its end. `TopNavigation` and a fixed `BottomNavigation` dissolve what passes beneath them; a bar of your own takes a `<ScrollEdge />`. On a plain white page prefer flat variants (`neutralWeak`, `brandWeak`).
6. **`clear` glass only over photos and video you control**, with something dark behind it.
7. **Small glass looks at what is behind it and turns light or dark by itself.** Do not switch its theme by hand and do not wrap it in a `ThemeScope` for that. Where the browser cannot read a picture (another origin without CORS, an iframe, WebGL), put `data-mulbit-ground="dark"` or `"light"` on the picture, and give it a CSS background of about its colour: the light around a `Sidebar` goes by that. After moving things behind glass with a script animation call `refreshLenses()` (`adaptivity.md`).
8. **Colours come from tokens** (`vars` from `@mulbit/react/vars`, or `var(--mulbit-…)`), never as hex, so that both themes work. A part of the page in the other theme is a `<ThemeScope theme="dark">`, which its menus and dialogs follow; the attribute `data-mulbit-theme` alone does not reach those. Give the scope `color` and `background` if text lies on it. Tokens are changed in `:root, [data-mulbit-theme] { … }`, not in `:root` alone (`theming.md`). Text on `thin`, `regular` and `thick` glass is `color.fg.onGlass`, and `onGlassMuted` works on the last two. A custom brand colour is set for the whole page, never for a part of it.
9. **Icon-only controls need an `aria-label`.** Inputs need a `label`, or an `aria-label` where none is shown.
10. Another element: `render={<Link href="/docs" />}`. There is no `asChild` and no `as`. A trigger draws the button and not the other way round: `<Dialog.Trigger render={<ActionButton>열기</ActionButton>} />`.
11. **A menu opens over its button**, and so does a popover from a glass button. Pass `sideOffset={8}` when the button has to stay in sight.
12. Do not override `.mulbit-*` classes to change a look. Use props, then tokens, then `className` for layout.
13. `BottomNavigation`, `TopNavigation.Tabs` and `Sidebar` in an app with addresses: draw the items as links with `render`, and set `value` as soon as the address changes, not when the page has loaded. Otherwise the drop moves late.

## Which component

| Need | Use | Not |
| --- | --- | --- |
| Run something | `ActionButton` | |
| The main thing to do on a screen, always in reach | `FloatingActionButton` | a second `brandSolid` |
| Two to five related tools | `ButtonGroup`, with `pressed` on an item that stays on | separate glass buttons side by side |
| Several groups of tools in one row, or tools beside a button with words | `Toolbar` with `ButtonGroup`, `ToolbarButton`, `ToolbarSpacer` | one long `ButtonGroup` |
| Glass that joins, parts, or drops out of a button | `GlassGroup` with `GlassGroupItem` | glass buttons that fade in |
| On or off, at once | `Switch` | `Checkbox` |
| On or off, saved with a form | `Checkbox` | `Switch` |
| Several of a few, under one name | `CheckboxGroup` | `Checkbox`es in a `Field` |
| A day or a range of days (`"2026-05-14"`, not a `Date`) | `DateField`; `Calendar` where it is what the page is about | `<input type="date">` |
| An input this system does not have, such as a time | `Field` with `FieldControl render={<input type="time" />}` | a bare `<input>` |
| A mark like "saved" or "following" | `ToggleButton` | `Switch` |
| One of 2 to 5, always visible, changes a view | `SegmentedControl` | `RadioGroup` |
| One of a few in a form, with explanations | `RadioGroup` | `SegmentedControl` |
| One of many | `SelectField` | `RadioGroup` |
| One of more than about ten, found by typing, or on a server (`filter={null}`, `onQueryChange`) | `ComboboxField` | `SearchField` with a list of your own |
| Several of many | `ComboboxField multiple` | `CheckboxGroup` |
| Filters | `ChipGroup` | `SegmentedControl` |
| Sections of one page | `Tabs` | `BottomNavigation`, `TopNavigation.Tabs` |
| The roots of an app on a phone | `BottomNavigation`, with `BottomNavigation.Search` in `trailing` and what is playing in `accessory`. It keeps its size unless you set `minimizeOnScroll`: then one item is left of it, or with `minimizeMode="scale"` all of them, smaller | `Tabs` |
| Two to six roots of a site or an app on a wide screen | `TopNavigation.Tabs`, inside `TopNavigation.Root` or a bar of your own | `Tabs`, a row of links of your own |
| More places than that, or groups of them | `Sidebar` (a drawer on narrow pages by itself) | `BottomNavigation` |
| Must be answered before going on | `AlertDialog`; `anchored` when the question belongs to the button just pressed | `Dialog` |
| A short task over the page | `Dialog`; on phones `BottomSheet` | a new page |
| Actions behind a button | `Menu` | `Popover` |
| A little more about one thing | `Popover` | `Tooltip` |
| The name of an icon | `Tooltip` together with `aria-label` | `Tooltip` alone |
| Something is done | `snackbar("저장했어요")` | `Dialog` |
| Something to know that stays | `Callout` | `snackbar` |

## Before you finish

- Look at it in light and dark, over a bright and a dark background.
- Set `data-mulbit-transparency="reduced"` on `<html>` (frosted), then `"none"` (solid): everything must still be readable and usable.
- Set `data-mulbit-refraction="off"`: this is what Firefox shows, and Safari but for the drops of controls and tabs, which bend what is under them there too.
