/** A pen counts as a finger: both scroll the page from where they come down, and neither can be seen before that. */
export const isFinger = ({ pointerType }: { pointerType: string }): boolean => pointerType === "touch" || pointerType === "pen";
