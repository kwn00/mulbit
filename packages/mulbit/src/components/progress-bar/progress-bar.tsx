"use client";

import { Progress } from "@base-ui/react/progress";
import { forwardRef, type ReactNode } from "react";
import { progressBar, type ProgressBarVariants } from "../../generated/recipes/progress-bar.ts";
import { useLabels } from "../../labels.tsx";
import { withClass } from "../../utils/class-name.ts";

export interface ProgressBarProps extends Omit<Progress.Root.Props, "value" | "children" | "render">, ProgressBarVariants {
  /** How much is done, from `min` to `max`. `null`, or left out, when that is not known. */
  value?: number | null | undefined;
  /** What is going on. Without one the bar is called "불러오는 중", or what its `aria-label` says. */
  label?: ReactNode;
  /** Writes the value at the end of the line above the bar, once it is known. */
  showValue?: boolean | undefined;
  /** How the value is written. @default a share in percent */
  format?: Intl.NumberFormatOptions | undefined;
}

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  { value = null, label, showValue, className, ...props },
  ref,
) {
  const labels = useLabels();
  const [variants, rest] = progressBar.split(props);
  const classes = progressBar(variants);
  const written = showValue && value !== null && Number.isFinite(value);
  return (
    <Progress.Root
      aria-label={label || rest["aria-labelledby"] ? undefined : labels.loading}
      getAriaValueText={(text) => text || labels.loading}
      {...rest}
      ref={ref}
      value={value}
      className={withClass(classes.root, className)}
    >
      {(label || written) && (
        <div className={classes.header}>
          {label && <Progress.Label className={classes.label}>{label}</Progress.Label>}
          {written && <Progress.Value className={classes.value} />}
        </div>
      )}
      <Progress.Track className={classes.track}>
        <Progress.Indicator className={classes.indicator} data-empty={value !== null && value <= (rest.min ?? 0) ? "" : undefined} />
      </Progress.Track>
    </Progress.Root>
  );
});
