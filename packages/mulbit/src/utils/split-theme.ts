/** The theme that the page has given to an input or a row of tabs is meant for the whole of it, and above all for its glass. */
export function splitTheme<P extends object>(props: P): [{ "data-mulbit-theme"?: string }, P] {
  const { "data-mulbit-theme": theme, ...rest } = props as P & { "data-mulbit-theme"?: string };
  return [theme === undefined ? {} : { "data-mulbit-theme": theme }, rest as unknown as P];
}
