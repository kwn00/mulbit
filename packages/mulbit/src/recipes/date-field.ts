import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { popOut, presence, resetButton, focusRing, lineBox, rowCorners, shield, softScroll, text } from "./utils/index.ts";

const { color, dimension, duration, easing, scale, zIndex } = vars;

const PADDING = dimension.x3;
/** As in the calendar, which grows with the letters. */
const DAY = lineBox(dimension.x11, "t6");
/** The days in the corners have the same middle as the corners of the pane. */
const CORNERS = rowCorners(PADDING, dimension.x11);
/** What there is above and below the lists of years and months: the title, the button to clear and the edges. */
const HEAD = "116px";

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
      width: `calc(7 * ${DAY} + 2 * ${PADDING})`,
      maxWidth: "var(--available-width)",
      maxHeight: "var(--available-height)",
      ...CORNERS.pane,
      "&[hidden]": { display: "none" },
    },
    content: { ...popOut.content, display: "flex", flexDirection: "column", flex: "0 1 auto", minHeight: 0, paddingBlock: `${dimension.x1_5} ${dimension.x2_5}` },
    // Further in, clear of the round corner.
    body: {
      ...softScroll(PADDING),
      "& .mulbit-calendar__title": { marginInlineStart: "-4px" },
      // Room for six weeks in every month: the arrows stay where they are, also over the field, where the pane grows upwards.
      "& .mulbit-calendar__body": { "--mulbit-calendar-weeks": "6" },
      // In a low window the row that is chosen is not to lie further down than one can see.
      "& .mulbit-calendar__body[data-wheels]": { "--mulbit-calendar-height": `clamp(120px, var(--available-height) - ${HEAD}, 6 * (${DAY} + ${dimension.x0_5}) + ${lineBox(dimension.x7, "t3")})` },
    },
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
