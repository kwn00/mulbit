import clsx, { type ClassValue } from "clsx";

export { clsx as cx };

/** Base UI takes a class name or a function of the part's state. This adds ours to either. */
export function withClass<State>(
  ours: ClassValue,
  theirs: string | ((state: State) => string | undefined) | undefined,
): string | ((state: State) => string | undefined) {
  if (typeof theirs === "function") return (state) => clsx(ours, theirs(state));
  return clsx(ours, theirs);
}
