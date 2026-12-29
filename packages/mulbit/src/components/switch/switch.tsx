"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type CSSProperties, forwardRef, type ReactNode, useId } from "react";
import { switchRecipe, type SwitchVariants } from "../../generated/recipes/switch.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { FieldPart } from "../field/field.tsx";
import { useChecked } from "../field/use-field-value.ts";
import { useSwitchDrop } from "./use-switch-drop.ts";

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "render" | "children" | "className" | "style">, SwitchVariants {
  /** What it turns on. Without one the switch needs an `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export const Switch = forwardRef<HTMLElement, SwitchProps>(function Switch(
  { label, description, className, style, hidden, ...props },
  ref,
) {
  const [variants, rest] = switchRecipe.split(props);
  const classes = switchRecipe(variants);
  const checked = useChecked(rest);
  const [disabled, within] = useDisabled(rest.disabled);
  const id = useId();
  const alone = !label && !description;
  const control = (
    <BaseSwitch.Root
      // Its own label comes before that of a field around it, and the description is no part of the name.
      aria-labelledby={label && !rest["aria-label"] ? `${id}-label` : undefined}
      aria-describedby={description ? `${id}-description` : undefined}
      // A sheet around it leaves a finger that goes to the side alone.
      data-base-ui-swipe-ignore="x"
      {...rest}
      {...checked}
      disabled={disabled}
      ref={useMergedRefs<HTMLElement>(ref, within, useSwitchDrop())}
      className={cx(classes.control, alone && className)}
      style={alone ? style : undefined}
      hidden={alone ? hidden : undefined}
    >
      <span className={classes.track} />
      <BaseSwitch.Thumb className={classes.thumb}>
        <span className={classes.lens} />
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
  if (alone) return control;
  return (
    <label className={cx(classes.root, className)} style={style} hidden={hidden}>
      <FieldPart>{control}</FieldPart>
      <span className={classes.text}>
        {label && (
          <span className={classes.label} id={`${id}-label`}>
            {label}
          </span>
        )}
        {description && (
          <span className={classes.description} id={`${id}-description`}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
});
