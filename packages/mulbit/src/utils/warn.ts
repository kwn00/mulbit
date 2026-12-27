declare const process: { env: { NODE_ENV?: string } };

const said = new Set<string>();

/** Tells the developer, once, and never in production. Bundlers replace `process.env.NODE_ENV`. */
export function warnOnce(message: string): void {
  if (process.env.NODE_ENV === "production" || said.has(message)) return;
  said.add(message);
  console.warn(`[mulbit] ${message}`);
}
