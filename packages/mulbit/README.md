# Mulbit

English | [한국어](https://github.com/kwn00/mulbit/blob/main/packages/mulbit/README.ko.md)

A liquid glass design system for React: panes that let the page through and bend it at their edges. See and touch every component on the [docs site](https://mulbit-kohl.vercel.app). The docs are in Korean for now; code and prop names are in English. *Mulbit* (물빛) is Korean for the light on water.

- **It folds at the edge.** The rounded rim pulls in what lies behind the glass and mirrors it. This takes nothing but the backdrop filter of the browser: no WebGL, no copy of the page.
- **It looks at what is behind it.** Buttons and bars turn into dark glass over a dark photo by themselves. Light spreads from where you press, and a thumb you pick up becomes a lens.
- **It stays readable.** The default text colour on glass has a contrast of more than 4.5:1 even over pure black or pure white, and tests keep it so. Only `clear` glass, which is made for photos, needs them dimmed.
- **People decide.** You can let them choose how strong the glass is with a slider. Reduced transparency, more contrast and reduced motion are respected.
- **It is complete.** Tokens, a light and a dark theme, 51 components, a Tailwind CSS 4 theme, and docs and a skill for AI coding tools.

Floating glass bends the page in Chromium browsers. In Safari and Firefox it is frosted glass with a bright rim; in Safari the thumbs and the drops of tabs bend what is under them too.

## Install

```sh
npm install @mulbit/react
```

React 18.2 or later is required.

```tsx
import "@mulbit/react/styles.css"; // once in your app
import { ActionButton, Dialog } from "@mulbit/react";

export function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<ActionButton>Book a table</ActionButton>} />
      <Dialog.Content title="Book a table for two?" description="7 pm, by the window.">
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton variant="neutralWeak">Go back</ActionButton>} />
          <Dialog.Close render={<ActionButton>Book</ActionButton>} />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
```

### Set the language

Some words come with the components, such as "Close" or "Search", mostly as names for screen readers. **They are Korean by default.** Put this around an app in English:

```tsx
import { enLabels, LabelsProvider } from "@mulbit/react";

<LabelsProvider labels={enLabels}>
  <App />
</LabelsProvider>
```

For another language, pass your own words instead of `enLabels`.

### Set the page colours

The page itself is yours to style, with the tokens:

```css
body {
  color: var(--mulbit-color-fg-neutral);
  background: var(--mulbit-color-bg-layer-default);
}
#root { isolation: isolate; }
```

Pretendard, a typeface for Korean and Latin, is included. To use another one, change `--mulbit-font-family-sans`.

If you come from an earlier version, first read [`CHANGELOG.md`](https://github.com/kwn00/mulbit/blob/main/packages/mulbit/CHANGELOG.md), which is in Korean: "달라지는 동작" is what behaves differently, and "호환되지 않는 변경" is what breaks.

## With AI coding tools

The skill teaches your tool where to use glass and which component to choose.

```sh
npx skills add kwn00/mulbit
```

The docs are also in the package as Markdown. [Working with AI](https://mulbit-kohl.vercel.app/#ai) tells more.

## What is inside

| Path | What it is |
| --- | --- |
| `@mulbit/react` | React components, `snackbar`, `useGlass`, `useGlassTinting`, `useColorMode`, `ThemeScope` |
| `@mulbit/react/styles.css` | Tokens and the styles of all components. There is also `styles.min.css`, and `styles.unlayered.css` for apps that cannot use cascade layers |
| `@mulbit/react/base.css`, `@mulbit/react/recipes/*.css` | To take only what you need |
| `@mulbit/react/vars` | Typed tokens: `vars.color.fg.neutral` |
| `@mulbit/react/recipes` | Functions that make the class names, for use without React |
| `@mulbit/react/glass` | The glass engine: `attachLens`, `useGlass`, `refreshLenses`, `corners`, `concentric` |
| `@mulbit/react/theme` | `useColorMode`, `useGlassTinting`, `ThemeScope`, and `getThemeScript` and `getGlassTintingScript` for the `<head>` |
| `@mulbit/react/tailwind.css` | A theme for Tailwind CSS 4 |
| `@mulbit/react/tokens.json` | The tokens as written and as computed |
| `llms/*.md` | All docs, for AI tools to read in the installed version |
| `skills/mulbit` | The skill for AI coding tools. `npx skills sync` installs it |

## Browsers

| | Blur, colour, light | Turns dark over dark | Drops that bend | Floating glass that bends |
| --- | --- | --- | --- | --- |
| Chromium 109 and later | Yes | Yes | Yes | Yes |
| Safari 18 and later | Yes | Yes | Yes | A drawn rim instead |
| Safari 16.4 and later | Yes | Follows the theme of the page | Yes | A drawn rim instead |
| Firefox 121 and later | Yes | Yes | Light and colour only | A drawn rim instead |

Every push is tested in Chromium with all scenes, and in Firefox and WebKit, the engine of Safari, with the basic behaviour. The drops that bend have not been checked in old versions of Safari yet.

## License

MIT. Pretendard, which is included, is under the SIL Open Font License 1.1 (`css/fonts/LICENSE.txt`). The structure and the conventions of the API were shaped by the [SEED Design System](https://github.com/daangn/seed-design) of Daangn, and the behaviour builds on [Base UI](https://base-ui.com). `NOTICE` has the details. Mulbit is not affiliated with Daangn.
