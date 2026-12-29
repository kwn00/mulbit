"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { createContext, forwardRef, type ReactNode, useContext, useRef } from "react";
import {
  type SegmentedControlSlot,
  type SegmentedControlVariants,
  segmentedControl,
} from "../../generated/recipes/segmented-control.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { LENS, TRACK, useTravellingMark } from "../../utils/use-travelling-mark.ts";
import { FieldPart } from "../field/field.tsx";
import { useFieldValue, useKeptChecks } from "../field/use-field-value.ts";

const Classes = createContext<Record<SegmentedControlSlot, string>>(segmentedControl());

export interface SegmentedControlProps extends Omit<RadioGroup.Props<string>, "onValueChange">, SegmentedControlVariants {
  /** Called with the value of the chosen segment. */
  onValueChange?: ((value: string, details: RadioGroup.ChangeEventDetails) => void) | undefined;
}

/** Give it an `aria-label`, or a label with `aria-labelledby`. */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(
  { className, children, ...props },
  ref,
) {
  const [variants, rest] = segmentedControl.split(props);
  const classes = segmentedControl(variants);
  const glass = variants.variant === "glass";
  const pane = useGlass({ material: "regular", elevation: "bar", disabled: !glass });
  const mark = useTravellingMark({ chosen: "[data-checked]", items: "[role=radio]" });
  const { value, defaultValue = null, onValueChange } = rest;
  const node = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useFieldValue<string | null>(value, defaultValue, node);
  useKeptChecks(node, chosen);
  const [disabled, within] = useDisabled(rest.disabled);
  return (
    <Classes.Provider value={classes}>
      <RadioGroup<string | null>
        // A sheet around it leaves a finger that goes to the side alone.
        data-base-ui-swipe-ignore="x"
        {...(rest as RadioGroup.Props<string | null>)}
        disabled={disabled}
        ref={useMergedRefs<HTMLDivElement>(node, ref, within, mark)}
        className={withClass(classes.root, className)}
        value={chosen}
        onValueChange={(next, details) => {
          onValueChange?.(next!, details);
          if (!details.isCanceled) setChosen(next);
        }}
        data-marked=""
      >
        {glass ? (
          <span ref={pane.ref} className={cx(pane.className, classes.pane)} data-mulbit-layer="" aria-hidden />
        ) : (
          <span className={classes.track} {...{ [TRACK]: "" }} aria-hidden />
        )}
        <span className={classes.indicator} aria-hidden />
        {children}
        <span className={classes.lens} {...{ [LENS]: "" }} aria-hidden />
      </RadioGroup>
    </Classes.Provider>
  );
});

export interface SegmentedControlItemProps extends Omit<Radio.Root.Props<string>, "render"> {
  value: string;
  icon?: ReactNode;
}

export const SegmentedControlItem = forwardRef<HTMLElement, SegmentedControlItemProps>(function SegmentedControlItem(
  { icon, className, children, ...props },
  ref,
) {
  const classes = useContext(Classes);
  return (
    <FieldPart always>
      <Radio.Root {...props} ref={ref} className={withClass(classes.item, className)}>
        <span className={classes.content}>
          {icon && (
            <span className={classes.icon} aria-hidden>
              {icon}
            </span>
          )}
          {children && <span className={classes.label}>{children}</span>}
        </span>
      </Radio.Root>
    </FieldPart>
  );
});
