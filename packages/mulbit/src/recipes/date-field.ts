import { vars } from "../generated/vars.ts";
import { defineSlotRecipe } from "../recipe/define.ts";
import { focusRing, lineBox, popOut, presence, resetButton, rowCorners, shield, softScroll, text } from "./utils/index.ts";

const { color, dimension, duration, easing, scale, zIndex } = vars;

const PADDING = dimension.x3;
/** As in the calendar, which grows with the letters. */
const DAY = lineBox(dimension.x11, "t6");
/** The days in the corners have the same middle as the corners of the pane. */
const CORNERS = rowCorners(PADDING, dimension.x11);
const WEEK = `(${DAY} + ${dimension.x0_5})`;
const WEEKDAYS = lineBox(dimension.x7, "t3");
/** The title, and the button to clear. */
const BUTTON = `max(${dimension.x11}, ${vars.lineHeight.t5})`;
/** What there is above and below the weeks with their names, or the lists of years and months: both of these and the edges. */
const AROUND = `20px + ${BUTTON} + var(--mulbit-date-field-under, 0px)`;
/** In a window lower than this there would be no room for the numbers of even one week, with all else that has to be seen. */
const LOW = `${AROUND} + ${WEEKDAYS} + ${dimension.x6}`;

const LINE = vars.lineHeight.t5;
/** One line in it is as high as in a `Select`, and with a second one it grows. */
const size = (height: string) => ({ trigger: { height: "auto", paddingBlock: `calc((${lineBox(height, "t5")} - ${LINE}) / 2)` } });

/** What is pressed looks like a `Select`, whose classes it has. This is what is different, and what opens under it. */
export default defineSlotRecipe({
  name: "date-field",
  description: "날짜나 기간을 달력에서 고르는 필드입니다.",
  slots: ["trigger", "value", "positioner", "popup", "content", "body", "footer", "clear"],
  base: {
    // Nothing else tells the whole day, as the list of a `Select` does, so it is never cut. A field that is as wide as what
    // is in it has room for one line, which stands in it once more, unseen. With large letters that is wider than a phone,
    // so it counts only up to there.
    value: {
      whiteSpace: "normal",
      wordBreak: "keep-all",
      overflowWrap: "anywhere",
      _after: { content: "attr(data-all)", display: "block", maxWidth: "calc(100vw - 160px)", height: 0, overflow: "hidden", visibility: "hidden", whiteSpace: "nowrap" },
    },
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
    content: {
      ...popOut.content,
      display: "flex",
      flexDirection: "column",
      flex: "0 1 auto",
      minHeight: 0,
      paddingBlock: `${dimension.x1_5} ${dimension.x2_5}`,
      paddingInline: PADDING,
    },
    // The title, the arrows and the names of the days stay in sight, and only the weeks scroll. All of it scrolls in a
    // window that is so low that there would be no room for the weeks alone.
    body: {
      ...softScroll("0px"),
      display: "flex",
      flexDirection: "column",
      // The button to clear is under it.
      "&:not(:last-child)": { "--mulbit-date-field-under": BUTTON },
      "& .mulbit-calendar__root": { minHeight: 0 },
      "& .mulbit-calendar__header": { flexShrink: 0 },
      // Further in, clear of the round corner.
      "& .mulbit-calendar__title": { marginInlineStart: "-4px" },
      "& .mulbit-calendar__body": {
        display: "flex",
        flexDirection: "column",
        // Room for six weeks in every month: the arrows stay where they are, also over the field, where the pane grows upwards.
        "--mulbit-calendar-weeks": "6",
        minHeight: `min(var(--mulbit-calendar-height), max(0px, (${LOW} - var(--available-height)) * 999))`,
      },
      // In a low window the row that is chosen is not to lie further down than one can see.
      "& .mulbit-calendar__body[data-wheels]": { "--mulbit-calendar-height": `clamp(120px, var(--available-height) - (${AROUND}), 6 * ${WEEK} + ${WEEKDAYS})`, flexShrink: 0 },
      "& .mulbit-calendar__grid": { display: "flex", flexDirection: "column", minHeight: 0, containerType: "inline-size" },
      "& .mulbit-calendar__weeks": {
        ...softScroll("0px"),
        // Where they do not scroll, what they lie in may have to.
        "&:not([data-overflow])": { overscrollBehavior: "auto" },
        // A scroll bar takes no room from the days, or they would not stand under their names.
        "& > *": { width: "100cqi" },
      },
    },
    footer: { display: "flex", justifyContent: "center", flexShrink: 0 },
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
  variants: { size: { medium: size(dimension.x11), large: size(dimension.x13) } },
  defaultVariants: { size: "large" },
});
