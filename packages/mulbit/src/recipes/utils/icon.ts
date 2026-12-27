import type { StyleObject } from "../../recipe/define.ts";

/** A slot that holds an icon: whatever `<svg>` it is given takes this size and the slot's colour. */
export const iconSlot = (size: string): StyleObject => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: size,
  height: size,
  "& > svg": { width: "100%", height: "100%", display: "block" },
});

/** Makes a small control as easy to hit as a finger needs, without changing its size. Uses `::after`. */
export const touchTarget = (size = "var(--mulbit-dimension-touch-target)"): StyleObject => ({
  _after: {
    content: '""',
    position: "absolute",
    top: "50%",
    left: "50%",
    width: `max(100%, ${size})`,
    height: `max(100%, ${size})`,
    transform: "translate(-50%, -50%)",
  },
});
