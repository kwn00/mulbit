import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { popOut, presence, resetButton, focusRing, rowCorners, shield, softScroll, text } from "./utils/index.ts";

const { color, dimension, duration, easing, scale, zIndex } = vars;

const PADDING = dimension.x3;
/** The days in the corners have the same middle as the corners of the pane. */
const CORNERS = rowCorners(PADDING, dimension.x11);

/** What is pressed looks like a `Select`, whose classes it has. This is what opens under it. */
export default defineSlotRecipe({
  name: "date-field",
  description: "날짜나 기간을 달력에서 고르는 필드입니다.",
  slots: ["positioner", "popup", "content", "body", "footer", "clear"],
  base: {
    positioner: { zIndex: zIndex.popup, outline: "none", ...shield },
    popup: {
      ...presence({ from: { scale: scale.enter } }),
      ...popOut.pane,
      outline: "none",
      transformOrigin: "var(--transform-origin)",
      display: "flex",
      flexDirection: "column",
      width: `calc(7 * ${dimension.x11} + 2 * ${PADDING})`,
      maxWidth: "var(--available-width)",
      maxHeight: "var(--available-height)",
      ...CORNERS.pane,
      "&[hidden]": { display: "none" },
    },
    content: { ...popOut.content, display: "flex", flexDirection: "column", flex: "0 1 auto", minHeight: 0, paddingBlock: `${dimension.x1_5} ${dimension.x2_5}` },
    // Further in, clear of the round corner.
    body: { ...softScroll(PADDING), "& .mulbit-calendar__title": { marginInlineStart: "-4px" } },
    footer: { display: "flex", justifyContent: "center", flexShrink: 0, paddingInline: PADDING },
    clear: {
      ...resetButton,
      ...focusRing(),
      minHeight: dimension.x11,
      paddingInline: dimension.x4,
      borderRadius: vars.radius.full,
      ...text("t5", "medium"),
      color: color.fg.onGlassMuted,
      transition: `background-color ${duration.color} ${easing.standard}, outline-color ${duration.color} ${easing.standard}`,
      _hover: { background: color.bg.onGlassWeak },
      _active: { background: color.bg.onGlassWeakPressed },
    },
  },
});
