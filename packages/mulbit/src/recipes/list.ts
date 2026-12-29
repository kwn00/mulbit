import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { corners } from "./utils/corners.ts";
import { disabledText, resetButton, text } from "./utils/index.ts";

const { color, dimension, duration, easing, radius } = vars;

/** Between the edge of a row and the light under it when it is pressed. */
const inset = dimension.x1;
/** Not a ProgressCircle, which is an svg as well, but has a size of its own. */
const ICON = "svg:not([role=progressbar])";
const icon = (size: string) => ({ [`& > ${ICON}`]: { display: "block", width: size, height: size } });
/** A row begins this far from the edge of the list. */
const room = dimension.x4;
const reachOut = { marginInline: `calc(${room} * -1)` };

export default defineSlotRecipe({
  name: "list",
  description: "같은 종류의 항목을 한 줄씩 늘어놓습니다.",
  slots: ["root", "header", "headerTitle", "headerSuffix", "item", "prefix", "body", "content", "title", "description", "suffix"],
  base: {
    root: { "--mulbit-list-radius": radius.r6, margin: 0, padding: 0, listStyle: "none", color: color.fg.neutral },
    header: { display: "flex", alignItems: "center", gap: dimension.x3, paddingInline: room, paddingBlock: dimension.x2 },
    headerTitle: {
      flex: "1 1 0",
      minWidth: 0,
      margin: 0,
      ...text("t4", "semibold"),
      color: color.fg.neutralMuted,
      wordBreak: "keep-all",
      overflowWrap: "break-word",
      _onGlass: { color: color.fg.onGlassMuted },
    },
    headerSuffix: { flexShrink: 0, display: "flex", alignItems: "center", height: vars.lineHeight.t4, ...text("t4"), color: color.fg.neutralMuted, _onGlass: { color: color.fg.onGlassMuted } },
    item: {
      position: "relative",
      // The light under the row lies beneath its text and above the list.
      isolation: "isolate",
      display: "flex",
      alignItems: "stretch",
      paddingInlineStart: room,
    },
    // Taller things than a line, such as an avatar or a switch, take a part of the room above and below.
    prefix: {
      display: "flex",
      alignItems: "center",
      alignSelf: "center",
      flexShrink: 0,
      marginBlock: dimension.x2,
      marginInlineEnd: dimension.x3,
      color: color.fg.neutralMuted,
      _onGlass: { color: color.fg.onGlassMuted },
      "li[data-disabled] &": disabledText,
      ...icon(dimension.x6),
    },
    body: {
      display: "flex",
      alignItems: "center",
      flex: "1 1 0",
      gap: dimension.x3,
      minWidth: 0,
      paddingBlock: dimension.x3_5,
      paddingInlineEnd: room,
      // Buttons go below the text when they leave it no room for some six letters in a line. One control of up to 64px, such as
      // a switch or the button of a menu, never does. Nor does a field to choose from, which gets narrower itself.
      "&:has(> .mulbit-list__suffix :is(a,button):not([role=combobox]))": {
        flexWrap: "wrap",
        // As much above them as there is below, where they reach into the padding.
        rowGap: dimension.x3_5,
        "& > :first-child": { flexBasis: `min(6em, 100% - 64px - ${dimension.x3})` },
        // Beside the text it takes half of the row, with what is written in it in more lines, but it never cuts a button off.
        // Where the letters are too large for two such halves, it is below the text and may take the whole line.
        "& > :last-child": { minWidth: "min-content", maxWidth: "clamp(50%, (14em - 100%) * 999, 100%)" },
        "& > :has([role=combobox])": { minWidth: 0 },
        "& > :last-child:has(> :is(a,button) ~ :is(a,button))": { flexWrap: "wrap", maxWidth: "100%" },
      },
    },
    content: {
      ...resetButton,
      display: "flex",
      flexDirection: "column",
      flex: "1 1 0",
      gap: dimension.x0_5,
      minWidth: 0,
      textAlign: "start",
      cursor: "inherit",
      outline: "none",
      _before: {
        content: '""',
        position: "absolute",
        inset,
        zIndex: -1,
        borderRadius: `calc((var(--mulbit-list-radius) - ${inset}) * var(--mulbit-corner-reach))`,
        cornerShape: "var(--mulbit-corner-shape)",
        transition: `background-color ${duration.color} ${easing.standard}, outline-color ${duration.color} ${easing.standard}`,
      },
      "&:is(a,button,label)": {
        cursor: "pointer",
        userSelect: "none",
        // The ring goes round the row, and not only round its text.
        _before: { outline: "2px solid transparent", outlineOffset: "-2px" },
        // The whole row can be pressed, and what stands at its ends lies above that.
        _after: { content: '""', position: "absolute", inset: 0 },
        _hover: { _before: { background: color.bg.transparentPressed } },
        _active: { _before: { background: color.bg.transparentPressed } },
        _focusVisible: { _before: { outlineColor: color.stroke.focusRing } },
        _forcedColors: {
          _before: { outlineStyle: "none" },
          _active: { _before: { outline: "1px solid Highlight" } },
          _focusVisible: { _before: { outline: "2px solid Highlight" } },
        },
      },
      _selected: {
        color: color.fg.brandContrast,
        _before: { background: color.bg.brandWeak },
        "&:is(a,button,label)": {
          _hover: { _before: { background: color.bg.brandWeakPressed } },
          _active: { _before: { background: color.bg.brandWeakPressed } },
        },
        _forcedColors: { _before: { border: "2px solid Highlight" } },
      },
      _disabled: { ...disabledText, cursor: "not-allowed" },
    },
    // The text lies above the area that is pressed, where tests and tools that look for it can reach it.
    title: { position: "relative", zIndex: 1, ...text("t5"), wordBreak: "keep-all", overflowWrap: "break-word" },
    description: {
      position: "relative",
      zIndex: 1,
      ...text("t3"),
      color: color.fg.neutralMuted,
      wordBreak: "keep-all",
      overflowWrap: "break-word",
      textWrap: "pretty",
      _onGlass: { color: color.fg.onGlassMuted },
      ":is([data-disabled],[aria-disabled=true],:disabled) > &": { color: "inherit" },
    },
    suffix: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      flexShrink: 0,
      gap: dimension.x2,
      maxWidth: "50%",
      marginBlock: `calc(${dimension.x1_5} * -1)`,
      color: color.fg.neutralMuted,
      ...text("t5"),
      textAlign: "end",
      // A long address breaks too, or it would lie over the title.
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      _onGlass: { color: color.fg.onGlassMuted },
      "li[data-disabled] &": disabledText,
      ...icon(dimension.x4_5),
      // An icon has air of its own around it: without it, it ends where a text or a switch does.
      [`& > ${ICON}:last-child`]: { marginInlineEnd: "-2px" },
      // A press on a text or an arrow is one on the row. Controls take their own.
      pointerEvents: "none",
      "& :is(a,button,input,select,textarea,label,[tabindex])": { pointerEvents: "auto" },
    },
  },
  variants: {
    variant: {
      plain: {},
      inset: {
        root: {
          ...corners("var(--mulbit-list-radius)"),
          background: color.bg.layerDefault,
          boxShadow: `0 0 0 1px ${color.stroke.neutralSubtle}`,
          // In a pane it is a quiet field, with corners smaller than those around it.
          _onGlass: { "--mulbit-list-radius": radius.r4, background: color.bg.onGlassWeak, boxShadow: "none" },
          _forcedColors: { border: "1px solid CanvasText" },
        },
        // From where the text begins. It lies on the last line of the row above, so that all rows are as high.
        body: {
          ":not([hidden]) ~ * > &": { marginBlockStart: "-1px", borderBlockStart: `1px solid ${color.stroke.neutralSubtle}` },
        },
      },
    },
    /** In a pane with paddings of its own: the text lines up with the pane, and the light of a press reaches into the paddings. */
    bleed: { true: {} },
  },
  compoundVariants: [{ variant: "plain", bleed: true, css: { root: reachOut, header: reachOut } }],
  defaultVariants: { variant: "plain" },
});
