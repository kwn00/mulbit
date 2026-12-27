/**
 * What glass does once it is there: it fits to what lies behind it, answers a touch, and steps back with the
 * window. None of it is seen in the first picture of a page, so it is a script of its own that all panes share
 * and that comes a moment later. Take it from `later.ts` and never from here, or it is part of the first one again.
 */
export { attachAdaptation } from "./adapt.ts";
export { watchGround } from "./ground.ts";
export { watchWindow } from "./recede.ts";
export { attachTouch } from "./touch.ts";
