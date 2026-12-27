"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { type ProgressCircleVariants, progressCircle } from "../../generated/recipes/progress-circle.ts";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";

export interface ProgressCircleProps
  extends Omit<ComponentPropsWithoutRef<"svg">, "children">,
    Omit<ProgressCircleVariants, "indeterminate"> {
  /** How much is done, from `min` to `max`. `null`, or left out, when that is not known: it then turns without end. */
  value?: number | null | undefined;
  /** @default 0 */
  min?: number | undefined;
  /** @default 100 */
  max?: number | undefined;
}

const RADIUS = 17;
const STROKE = 5;
/** How much of the circle, in percent, a round end adds to a line. Without counting it, 97% would look done. */
const CAP = (STROKE / 2 / (2 * Math.PI * RADIUS)) * 100;

/** Its name is "불러오는 중" unless it is given an `aria-label`. */
export const ProgressCircle = forwardRef<SVGSVGElement, ProgressCircleProps>(function ProgressCircle(
  { value, min = 0, max = 100, className, ...props },
  ref,
) {
  const labels = useLabels();
  const [variants, rest] = progressCircle.split(props);
  const known = value !== undefined && value !== null && Number.isFinite(value);
  const classes = progressCircle({ ...variants, indeterminate: !known });
  const now = known ? Math.min(max, Math.max(min, value)) : undefined;
  const share = now === undefined ? 0 : (now - min) / (max - min || 1);
  return (
    <svg
      role="progressbar"
      aria-label={labels.loading}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      viewBox="0 0 40 40"
      {...rest}
      ref={ref}
      className={cx(classes.root, className)}
    >
      <circle className={classes.track} cx="20" cy="20" r={RADIUS} strokeWidth={STROKE} />
      <circle
        className={classes.range}
        cx="20"
        cy="20"
        r={RADIUS}
        strokeWidth={STROKE}
        pathLength={100}
        strokeDasharray={known ? `${share === 1 ? 100 : Math.max(0.01, share * 100 - 2 * CAP).toFixed(2)} 100` : "25 100"}
        strokeDashoffset={known && share < 1 ? -CAP : 0}
        // A round end is drawn even on a line of no length.
        visibility={known && share === 0 ? "hidden" : undefined}
      />
    </svg>
  );
});
