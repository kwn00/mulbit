# Mulbit: working on this repo

Mulbit (물빛) is a liquid glass design system for React. One published package, `packages/mulbit`, which is `@mulbit/react` on npm, its Korean docs site, `docs`, and the skill for those who build with it, `skills/mulbit`.

## How it fits together

```
tokens/*.yaml ─► src/generated/vars.ts ─► src/recipes/*.ts ─► css/** + src/generated/recipes/*.ts ─► src/components/**
                 (typed var() strings)     (styles, build-time)   (stylesheet)   (class-name functions)     (React, on Base UI)
```

`node scripts/build.ts` (in `packages/mulbit`; `pnpm generate`) runs the whole line. Never edit `src/generated`, `src/index.ts` or `css`. Add `--lenient` while somebody else is working on recipes too: a recipe that cannot be read just now keeps its last styles.

| Path (in `packages/mulbit`) | What |
| --- | --- |
| `tokens/` | Every value. Colours have `light` and `dark`; motion has `reduced`. |
| `src/recipe/` | `defineRecipe`, `defineSlotRecipe`, the state names (`conditions.ts`), and the small runtime. |
| `src/recipes/utils/` | `focusRing`, `presence`, `backdrop`, `text`, `lineBox`, `truncate`, `disabledText`, `resetButton`, `iconSlot`, `buttonIcon`, `touchTarget`, `merge`, `dropFill`, `dropLens` and `lensSize` (a thumb that lifts into a lens), `sunkenTrack` and `magnified` (what is seen through it), `litGlass` and `lit` (how a glass button answers a pointer), `softScroll` (with `controls: true` where a small control can be the last thing in it: what a finger can touch of it would otherwise be something to scroll to), `centred`, `answers` and `popOut` (panes over the page), `corners` and `concentric`, `whenPlain` (less transparency, more contrast), `whenContrast` (more contrast alone) and `edged` (the edge it gives a track), `oldSafari`, `travellingDrop`, `raisedDrop`, `raisedFromPane` and `heldLens` (the mark that travels in a row), `unmarked` with `worn` (what the chosen one wears until that is measured: it must not fade, or it lies over the mark), `itemRow` and `pillRow` (items in one bar of glass, as in `Tabs` and `TopNavigation.Tabs`), and `ITEM` (an item among others in a row, without what is hidden). Use them before writing your own. |
| `src/recipes/glass.ts` | The pane every glass component wears. |
| `src/glass/` | `use-glass.ts` (the hook) and `ambience.tsx` (a large pane as a layer, with the light of what is beside it). What is seen: `optics.ts`, `field.ts` and `lens.ts` (the fold at the rim, as maps and SVG filters), `tones.ts` (what glass makes of the colours behind it), `attach.ts` (keeps both fitting to size, corners and settings), `appear.ts` (materialize), `corners.ts`, and `sight.ts` (what is about to come into view, also in a box that scrolls). What it does: `life.ts`, a script of its own that comes after the first picture, through `withLife` in `later.ts`: `sense.ts`, `paint.ts` and `ground.ts` (how bright it is behind a pane; what has an opacity is a group in `Column.enter`, never multiply one into a single shade), `adapt.ts` (turns with that), `touch.ts` and `flex.ts` (light and give), `recede.ts` (the window). `own.ts`, for WebKit only: what lies under a drop bends itself, as no backdrop can be bent there. What WebKit wants for that is written at its top, and was measured; look with `test/browser/webkit.mjs` before you change it. `support.ts` says where glass is plain. |
| `src/theme/` | `ThemeScope` with `useScopedTheme`, `useColorMode`, `useGlassTinting`, the scripts for the `<head>`. |
| `src/utils/` | What components share: `buttonProps` and `toggleProps` (the same for a `Toggle` of Base UI), `useReturnFocus`, `useKoreanTypeahead`, `tenSteps`, `useMergedRefs` and `useAttached`, `usePopOut` and `useAnchor`, `useTravellingMark`, `cx` and `withClass`, `detailsOf` (Base UI's details for a change of our own), `useLayer`, `useInLayer` and `useLayerAround` (what a press beside it closes, and whether something lies in such a layer), `useDisabled` (whether a control looks off, by itself or by a fieldset of the page) with `notWhile` (what is pressed in a list that was open before that does nothing), `useVeil` (a ref for every `Backdrop`: the strip that is kept for the scroll bar of the page turns dark with it), `useFirstFocus` (what opens is seen from its beginning), `Named` (in the portal: warns when something opens without a name), `isFinger`, `warnOnce`. See Components for when to use them. |
| `src/components/<name>/` | `<name>.tsx`, `index.ts`, and `namespace.ts` for compound components. |
| `test/unit/` | Vitest, jsdom and axe. |
| `test/browser/` | Scenes for a real browser. `node test/browser/shot.mjs <scene> --port <free port>` takes pictures, `run.mjs` checks them. |

Models to copy from: `action-button` (leaf), `text-field` (input with a field), `switch` (label row, liquid thumb), `segmented-control` (family with a travelling mark), `dialog` (compound, overlay).

## Glass

1. **Glass is for what floats**: bars, buttons over content, menus, dialogs, a sidebar. Content (cards of text, lists, tables) is opaque by default.
2. **The filter is on the element that fades.** Put `useGlass` on Base UI's Popup, never on a wrapper or a layer inside it. An ancestor with `opacity`, `filter`, `mask`, `clip-path`, `mix-blend-mode`, `will-change: opacity` or its own `backdrop-filter` cuts glass off from the page. Ancestors may move and scale.
3. **A pane may be a layer** in an element that never fades, where something has to lie over the glass and still see the page: the lens of `SegmentedControl`, `Tabs` (`pill`), `TopNavigation.Tabs` and `BottomNavigation`, a `BottomSheet` with `snapPoints`, `useAmbientGlass` (`Sidebar`, `GlassSurface` with `ambient`). The layer has `data-mulbit-layer` and `aria-hidden`, and comes first. `aria-hidden` alone does not make it one: a page may give that to any pane. What a page puts over it goes into an element with the class `mulbit-on-glass`, or it would not know that it lies on glass (`_onGlass`, `nested`).
4. **One pane per component, and no glass in glass.** Controls inside a pane are flat: `color.bg.onGlassWeak`, `onGlassWeakPressed`, `onGlassRaised`. (Glass put into glass flattens itself, see `nested` in the recipe, but don't build on it.) `GlassGroup` is the exception: many items share one sheet that `flow.ts` cuts out anew in every frame.
5. **Text on glass** has a contract, held by `contrast.test.ts` over every colour a page can have, with the SVG tones and without. `fg.onGlass` has 4.5:1 on `thin`, `regular` and `thick`. `fg.onGlassMuted` and coloured text (`-contrast`) have 4.5:1 on `thick`, and only 3:1 on `regular`: icons and large letters, so not the small label of a dock. The mark under the chosen item of a bar is `material.drop.markOnPane`, a flat shade without a line, as on a phone: `fg.onGlass` has 3.5:1 on it at the worst spot, and the label of a dock is in the colour of the brand like its icon, which is less. So is the chosen name in a `Sidebar`, on `thick`, with 3.5:1. For coloured text on `regular` even that takes a pane that turns with its ground. Small secondary text means `thick`. `fg.onGlassBrand` is for `[data-calm]` only. `fg.neutralMuted` and `neutralSubtle` are for opaque surfaces. On `clear` glass text is `fg.onMedia` and needs something dark behind it.
6. **A small pane has a theme of its own.** `thin` and `regular` up to 120px turn dark over what is dark, with all that lies on them, so what is on glass takes its colours from tokens. `data-mulbit-theme` on the component, or `adaptive: false`, stops that. A pane knows its component by the name in its class (`mulbit-tabs__pane` is a part of `mulbit-tabs__root`). A new bar into which a page puts glass of other components goes into `BARS` in `adapt.ts`.
7. `::before` of a pane is its lit rim. `::after` is yours, except on popups with `popOut`. A pane never scrolls itself, or its rim would go along: what is in it scrolls in a box of its own, with `softSides` or `softScroll`.
8. Disabled glass is flat and grey, not see-through: no `opacity` on a pane. A disabled label that lies directly on glass, in a bar or a menu, is `fg.onGlassDisabled`; elsewhere spread `disabledText`, which is right on glass and beside it.
9. Materials: `thin` small controls, `regular` bars and glass fields, `thick` whatever holds text (menus, lists, popovers, snackbars, dialogs, sheets, cards, the sidebar), `clear` over photos, `brand` / `neutral` / `critical` for the one action that matters.
10. Rounded boxes have `corners(radius)`, and what lies in them `concentric(distance)`. Pills are plain `radius.full`.

What a pane says about itself. Read it in a recipe, never write it, and put a new one into `OURS` in `attach.ts`, or the pane asks for its corners whenever it changes:

| On a pane | Meaning |
| --- | --- |
| `data-lens` | A lens is on it (`_lens`). `bend`: it is too large for light in the filter, and the rim is painted. |
| `data-mulbit-theme` | It has turned away from the theme around it. On the element it is a layer in, if it is one. |
| `data-over` | It lies over `text`, or over one `plain` light colour. The shadow goes by that. |
| `data-calm` | Nothing behind it is against its theme, and has not been for a second and a half. It goes at once. Also on the element it is a layer in. |
| `data-coloured` | What lies behind it has a colour, and is not white, grey or black: `little`, `some` or `strong`. A picture that cannot be read is taken for `strong`: light made for a white page would glow over a pale one. |
| `data-lit` | The light of a touch is on it. |
| `data-popping` | A popup on its way out of its button or back (`popOut`). |
| `--mulbit-glass-thickness` | 0 for a button to 1 for what fills a phone: rim, blur and shadow follow it. |

## Weight

- What is not in the first picture of a page is not in its first script. `later(() => import("./x.ts"))` shares a script that comes later; what it does is told whether it is `late`, and nothing may break without it. Never import `life.ts`, what it exports, or `pop-out.ts` by a plain `import`: `later.test.tsx` follows the imports and notices.
- A new recipe that is much like another one goes beside it in `TOGETHER` in `scripts/build.ts`, and two that meet on one element into `stylesheet.test.ts`.
- A custom property that a pane works out anew in every frame is registered in `base.css` with `inherits: false`, or all that is in the pane is looked at again.

## Recipes

- One file, one recipe, default export, file name = `name`. More than one element → `defineSlotRecipe`.
- Only tokens: no colour, duration or radius written out. Sizes that belong to one component only may be literal.
- States through conditions (`_hover`, `_checked`, `_disabled`, …), never by adding classes. `_active` is "being pressed"; Base UI's `data-active` means "selected" and is in `_selected`.
- Variant values are words, not numbers. Boolean variants have only a `true` key.
- Every pressable: `focusRing()`, a pressed state, `userSelect: "none"`, at least 44px to touch (`touchTarget`) unless it is packed in a row.
- The height of a control with one line in it is `lineBox(height, step)`, never the bare height: it grows with the reader's letters. The icon beside its label is `buttonIcon(size)`, in which an avatar or an emoji keeps its own width.
- `hidden` hides everything with a class of ours, by one rule in `base.css`: no recipe needs `"&[hidden]"`. A component passes `hidden` on to its outermost element, and `splitFieldProps` does so for inputs.
- Transitions, not keyframes, for what opens and closes. Never write a logical shorthand (`inset-inline`) in `transition`.
- Logical properties for left and right (`paddingInline`, `insetInlineEnd`). Korean text: `wordBreak: "keep-all"` on headings and descriptions.
- Forced colours: a state that is only a background needs `_forcedColors`. On paper there are no backgrounds either: what tells by a solid fill that it is chosen goes into the list under `@media print` in `base.css`. Never something whose words have no solid ground of their own, or a dark page prints them white on white.
- A box with `container-type: inline-size` has no width of its own. What a table cell or a column of `min-content` asks about has to stand outside of it, unseen: the title in `calendar.ts`, the day in `date-field.ts`.
- What a flex item needs at least can be limited without setting a width: `minWidth: "auto"` with a `width` beside `flex: "1 1 0"` (the title of a `CardHeader`). Keep a percentage in it, or the limit changes how wide a card is that shrinks to its content.
- What is to hold only with large letters needs no container query: `(14em - 100%) * 999` in a `clamp` or `max`, as `em` grows with them (the suffix of a `ListItem`).
- `atan2` of lengths takes px only: of dvh or em WebKit takes degrees for radians. A custom property that is registered as a length works them out first (`--mulbit-sheet-way`).
- A label that may give way to less than its words cannot use `truncate`: with `nowrap` the least width of its box is all of it. A grid with `gridAutoColumns: "minmax(0, max-content)"` around it may (`answers`). One line of `-webkit-line-clamp` may too (`cut` in `button-group.ts`), but in WebKit it loses a badge in the label, and centred it cuts its own dots off. What stands before and after the text of a `TextField` lies in an element of its own (`affix`) with the height of the field, and takes the room of one line.
- What has something visually hidden in it is `position: relative`. Otherwise that makes the page longer where only a part of it scrolls.
- The safe area to the side is `--mulbit-safe-start` and `--mulbit-safe-end` (`base.css`), which know the direction. What stands beside a `Sidebar` takes `--mulbit-sidebar-start` or `-end` off it.
- What lies on the corner of an icon keeps its size when the letters grow (`ON_CORNER` in `notification-badge.ts`).
- A row of a list that gets the focus from a script has no `focusRing("inside")` but `ROW_RING` under `[data-by-keys]` (`select.ts`). Safari gives no focus to a button that is pressed, and then takes whatever a script focuses next for `:focus-visible`: every tap would draw a ring.
- `focusRing()`, `dropLens()` and other utilities bring keys like `_forcedColors` and `_reducedMotion` along. Setting such a key again after spreading them drops theirs without a word. Use `merge(focusRing(), { … })`, which keeps both. Spread and set it only to replace all of it.
- What the reader's settings change (less transparency, more contrast, and the attributes that ask for the same) goes into `whenPlain(…)`, never into a media query alone: `plain.test.ts` finds what misses one of them. What only more contrast calls for, such as an edge, goes into `whenContrast(…)`.
- What Chrome 109, Safari 16.4 or Firefox 121 lacks stands in `@supports` (`color-mix`, relative colours, `linear()`). A backdrop filter with variables in it needs `oldSafari()`, and a mask of several layers with variables is written as `maskImage` and `maskComposite`.
- In `glass.ts`, what is around a pane stands in `:where(…)` and adds no weight. Otherwise a component could not change its pane in `styles.unlayered.css`, where no layer helps it. `run.mjs` compares the two sheets.
- `corner-shape` is never animated or in a `transition` where `--mulbit-corner-shape` is `round` (Safari): on the way from round to round it works out one that is not quite round, and then draws the blur behind the pane in the wrong place and no shadow. No engine on Linux shows that.
- `resetButton` has `background: none`. Don't spread it on a pane, it would take the tint away.
- Beside the button of an open menu or popover Base UI puts spans, which `:only-child`, `:last-child` and `children` count. In Safari they have no `aria-hidden`, and some are 1px wide. `ITEM` in `utils/item.ts` and `itemsIn` in `use-overflow-fade.ts` leave them out.
- Right to left is `_rtl` or `[dir="rtl"] &`, never `:dir()`: Lightning CSS turns that into a list of languages.

## Components

- `"use client"` in each `.tsx`; `index.ts` and `namespace.ts` have none.
- `forwardRef` with a named function (React 18 is supported). Imports with the file ending (`./x.tsx`).
- Variants come from the recipe: `const [variants, rest] = recipe.split(props)`. Defaults live in the recipe only.
- `className`, `style` and the rest go on the outermost visible element; `ref` on the element one interacts with. Several refs on one element go through `useMergedRefs`, never as an array to `useRender`: an inline ref of the page would take the glass off and put it back with every render. A ref that sets something going on its element is made with `useAttached`: Base UI merges it with that inline ref, and React then takes both off and puts them back with every render.
- What a ref has to find in an element is marked in the markup (`data-drop-lens`), not by another ref. Strict mode hides that mistake.
- Inner parts through `classNames?: Partial<Record<Slot, string>>` where useful.
- `render`, as in Base UI, to draw another element. No `asChild`, no `as` (except where a heading level or list tag has to be chosen).
- A button that `render` may draw as something else takes its props from `buttonProps(props, { render, busy })`. A link knows neither `disabled` nor `type`, so it has to say that it is disabled and turn presses away itself.
- Names: `variant` (emphasis), `tone` (meaning), `size` (`small` `medium` `large`), `prefixIcon` / `suffixIcon` (icons), `prefix` / `suffix` (anything), `title`, `description`, `errorMessage`, `label`. Callbacks get the value first and Base UI's details second: `onValueChange(value, details)`, `onOpenChange(open, details)`.
- Three shapes: a **leaf** (`<Badge>`), a **family** (`<RadioGroup>` + `<RadioGroupItem>`), a **compound** namespace (`Dialog.Root`, `Dialog.Content`), whose parts are also exported flat (`DialogContent`). `Content` already has portal, positioner, backdrop and popup in it.
- Inputs take the `FieldProps` (`label`, `description`, `errorMessage`, …) through `splitFieldProps` and `<Field>`.
- In a `<fieldset disabled>` the browser turns off only its own controls, and tells nobody. `useDisabled(own)` does; the second part of it goes into the ref. A control that Base UI draws as a `<span>` takes `disabled` from it. A native `<input>`, `<textarea>` or `<button>` gets only its own `disabled`, and that from the hook for its looks (`data-disabled`, variants, glass): we hear of an unlocked fieldset a render late, and with the attribute still on it `focus()` does nothing. `Field` tells only its label, so what is no native control in it asks by itself.
- Many forms lock themselves for a moment while they save, also with every choice. So a list that is open then stays open, takes no choice (`notWhile`) and can be closed (a `Combobox` that is `disabled` by itself only once it is not any more: Base UI holds it). Others lock whenever a field loses the focus, and React tells them of every blur in a popup too: one in which the focus goes from row to row has `keepBlur`.
- An input goes back to its default when its form is reset: `useFieldValue` and `useChecked` in `field/use-field-value.ts` do that. `largeStep` starts as `tenSteps(step, max - min)`.
- What is drawn at the end of the document has `{...useScopedTheme()}` on its `Portal`, or a `ThemeScope` around it would not reach it. The ref of its popup includes `useReturnFocus(props.finalFocus !== undefined)`, for when what opened it is gone. What grows out of its button has `usePopOut()` in that ref too, one child that holds all of its content, and `popOut` in the recipe; it is placed by `useAnchor()`, as glass swells under a finger. A popup with rows to choose from has `useKoreanTypeahead()` as `onKeyDownCapture`.
- Browsers take a sticky bar for a part of the page. With `scroll-padding-top` for it, the page jumps whenever a button in the bar gets the focus, and with every letter typed there. The same goes for whatever else sticks, and for a popup in its portal. So a `TopNavigation` gives the page that only for the moment in which the keyboard goes to something that goes along with the page, and longer only where one writes (`watch-page.ts`). Never while a list or menu is open. A dock is fixed, and may always give it.
- One press closes one layer. What a press beside it closes and can hold other popups has `useLayer()` in its root (`Dialog`, `BottomSheet`, `Popover`, `Sidebar`), and a popup that can be opened in one has `useInLayer()` in its ref. Without that Base UI closes the list and the dialog around it at once, with all that was written there.
- What is as high as its content changes its height with a press, and takes the button along from under the finger where it lies in a dialog, sheet or popover. `Calendar` asks `useLayerAround()` and keeps room for six weeks there.
- What a popup gives the focus to is scrolled to where it lies in that very frame, also in the middle of `popOut`. So `attachPopOut` holds the content where it will be for as long as it is not seen.
- A press with a pointer does not answer an `AlertDialog` in its first half second. That is an animation in its recipe and not a clock in the script, so that tests in jsdom, which has no stylesheet, can press at once.
- What lies at the bottom of the screen says on the root how much room it takes, and the snackbar reads it: the dock in `--mulbit-dock-space`, the footer of an open sheet in `--mulbit-sheet-space`.
- What is read on a bar without glass of its own has `data-edge-text` (`EDGE_TEXT` in `scroll-edge/watch-scroll.ts`): the `ScrollEdge` in that bar goes by what is behind it, and not by the average of the bar. A picture is read closer there than behind glass (`words` of `watchGround`), as the limits of small glass were measured with the nearest cell. A `scroller` that a page gives is read through `useScroller`, never in an effect that depends on the ref alone: another element may come into it.
- What Base UI reports with `reason: "none"` may be a choice (a letter on a closed `Select`) or its own doing (an option that went). `SelectField` tells them apart by whether other options are being drawn.
- What a finger does on a button that also scrolls the page counts from its click, never from its pointerdown: nobody knows before whether it scrolls (`use-finger-steps.tsx`). The same goes for what moves away under the finger: the click lands on what is there then, beside a sheet it closes it. Try such things with a finger that rests for 150ms and then goes up, and try what a mouse does with a press of 90ms: `click()` of Playwright takes none.
- Built-in words come from `useLabels()`. Built-in icons from `src/icons.tsx`, replaceable by a prop.
- Behaviour comes from Base UI (`@base-ui/react/<part>`). Don't rebuild what it has.
- What a finger drags to the side has `data-base-ui-swipe-ignore="x"`, or a sheet around it would go along with a finger that is not quite level.
- A finger moves a `Slider` by its thumb alone, within 48px (`reach`), and scrolls the page from all else of it. A mouse may press anywhere on it. One finger at a time: Base UI knows only one, so it must not hear of another while a thumb is held. What is told and when is in `use-slider-touch.ts`: keep to it in anything that is slid, and give a value that matters another way beside it, for those who cannot drag.
- Props have a JSDoc line where the name does not say it all, with `@default`. They end up in the docs. Plain English, short sentences, no history.
- Optional props are typed `?: X | undefined`.

## Checks

`pnpm typecheck`, `pnpm test`, and look at your scene in light and dark, with `--refraction off` and `--transparency reduced`. `run.mjs` checks what a machine can see; `--shard 1/4` splits it, and a new check of one scene goes into a file in `test/browser/checks/`. `webkit.mjs` takes pictures in WebKitGTK, which is as close to Safari as one gets on Linux (`apt install webkit2gtk-driver libwebkitgtk-6.0-4 xvfb`). A check that depends on how wide words are loads Pretendard itself, as `checks/days.mjs` does, or it measures the font of the machine. A browser with scroll bars that take room needs `ignoreDefaultArgs: ["--hide-scrollbars"]`. A headless browser has no graphics card, and draws bent glass wrong where a transform makes it smaller or turns it, or where the window cuts it off under an emulated device ratio. Look at such places with `shot.mjs … --headed` before you call it a fault. Unit tests are about behaviour: roles and names, keyboard, controlled and uncontrolled use, form values, refs. Every component has an axe check.

Every push is checked by `.github/workflows/check.yml`: `pnpm check` on a fresh clone and the docs, `run.mjs` in Chromium, `engines.mjs` in the engines of Firefox and Safari, and `docs.mjs`, which opens every page of the built docs on a phone. What Playwright calls WebKit is close to Safari but not Safari: a new effect is to be seen on an iPhone and a Mac as well.

To release, raise the version in `packages/mulbit/package.json`, write what changed into both changelogs (`packages/mulbit/CHANGELOG.md` and `docs/content/updates/changelog.mdx`) and push to `main`. `.github/workflows/release.yml` checks everything once more, packs, waits for an approval on GitHub, publishes to npm and tags. npm knows that file by its name, so do not rename it, and do not publish by hand.

## Docs

`docs` is a Vite app on the source of the package. `pnpm dev` starts it; `node scripts/generate.ts` (in `docs`) reads the pages, the props and the tokens, and writes the Markdown that also ships in the package.

- A page is `content/<section>/<slug>.mdx` with `title` (English), `description` (one Korean sentence) and `keywords` (what people would type, Korean first). Its place is in `src/nav.ts`.
- A component page has these sections, in this order: `Usage`, `Examples`, `Guidelines` (optional), `Props`, `Accessibility`, `Specification`. Before them: `<Example name="<slug>/preview" />` and `<UseWhen use={[…]} avoid={[…]} />`. `X vs. Y` may stand before `Props`. `action-button.mdx` is the model.
- An example is `examples/<slug>/<name>.tsx`: one default export, imports only from `@mulbit/react` and `react`, code one would copy as it is, believable Korean content. Every component has `preview` and `thumbnail` (what the overview shows; about 260 × 160 px, not interactive).
- What a prop is for is in Korean in `content/props/<slug>.yaml`, by type and prop; `_common.yaml` has the ones that mean the same everywhere, `_defaults.yaml` the defaults that are a sentence.
- H2 and H3 of the structure are English, H3 of guidelines are Korean phrases ending in `-기`. Text is 합니다체, words in examples 해요체. Say why in the same paragraph. No emoji, no exclamation marks, no long dashes, no praise of ourselves.
- Links to pages are `#slug`, to headings `#slug--id`. Only ASCII is safe in them.
- `skills/mulbit/SKILL.md` is what `npx skills add kwn00/mulbit` installs. `scripts/build.ts` copies it into the package, where the copy is not in Git. It has rules and choices, no props: those are in the docs. A new component, or a new way to choose between two, goes into its table.
- `node scripts/check.ts` finds missing pages, dead links, unused examples and wrong sections.
