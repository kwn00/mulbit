/** The radius of the corners around an element, as the circle it comes closest to. */
const AROUND = "--mulbit-corner";

/** Spread it over a `style` or a recipe. */
export interface CornerStyle {
  borderRadius: string;
  cornerShape: string;
  [AROUND]?: string;
}

const length = (value: string | number) => (typeof value === "number" ? `${value}px` : value);

/**
 * Corners that run smoothly into the sides, where the browser can draw them, and round ones elsewhere. Such a
 * corner starts further out than a round one, so `radius` stands for the circle it looks like.
 */
const drawn = (radius: string): CornerStyle => ({
  borderRadius: `calc(${radius} * var(--mulbit-corner-reach))`,
  cornerShape: "var(--mulbit-corner-shape)",
});

/**
 * Smooth corners for a container. What lies in it can fit its own corners to them with `concentric`.
 * Not for a pill, whose ends are round.
 */
export function corners(radius: string | number): CornerStyle {
  return { [AROUND]: length(radius), ...drawn(length(radius)) };
}

/**
 * Corners with the same middle as those around them: the radius of the container less the `distance` to its
 * edge. The container is one with `corners`, any pane of glass with `shape="rounded"`, or an element that sets
 * `--mulbit-corner` itself. Outside of one, and too far inside, the radius is `least`.
 *
 * ```tsx
 * <GlassSurface style={{ padding: 8 }}>
 *   <img style={concentric(8, 6)} />
 * </GlassSurface>
 * ```
 */
export function concentric(distance: string | number, least: string | number = 0): CornerStyle {
  return drawn(`max(${length(least)}, var(${AROUND}, 0px) - ${length(distance)})`);
}
