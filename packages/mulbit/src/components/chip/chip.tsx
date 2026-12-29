"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  type RefCallback,
  useCallback,
  useContext,
  useId,
  useRef,
} from "react";
import { chip, type ChipSlot, type ChipVariants } from "../../generated/recipes/chip.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { CloseIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { buttonProps, toggleProps } from "../../utils/button-props.ts";
import { cx, withClass } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { useOverflowFade } from "../../utils/use-overflow-fade.ts";
import { useFieldValue, useKeptChecks } from "../field/use-field-value.ts";
import { usePressed } from "../toggle-button/use-pressed.ts";

type Looks = Omit<ChipVariants, "overflow" | "disabled">;

const usePane = (looks: Looks, { on = false, disabled = false, interactive = true }) =>
  useGlass({
    material: on ? "neutral" : "thin",
    interactive,
    disabled: disabled || (looks.variant ?? chip.defaults.variant) !== "glass",
  });

interface ContentProps {
  classes: Record<ChipSlot, string>;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  id?: string | undefined;
  children?: ReactNode;
}

function Content({ classes, prefixIcon, suffixIcon, id, children }: ContentProps) {
  return (
    <span className={classes.label}>
      {prefixIcon && (
        <span className={classes.icon} aria-hidden>
          {prefixIcon}
        </span>
      )}
      <span className={classes.text} id={id}>
        {children}
      </span>
      {suffixIcon && (
        <span className={classes.icon} aria-hidden>
          {suffixIcon}
        </span>
      )}
    </span>
  );
}

/** The chip after this one, or else the one before. */
function neighbour(node: HTMLElement): HTMLElement | null {
  // Each may be in a list item of its own.
  const place = node.parentElement?.matches("li,[role=listitem]") ? node.parentElement : node;
  for (const side of [place.nextElementSibling, place.previousElementSibling]) {
    const buttons = side?.querySelectorAll<HTMLElement>("button:not(:disabled)");
    if (buttons?.length) return buttons[buttons.length - 1]!;
    if (side?.matches("button:not(:disabled),input:not(:disabled)")) return side as HTMLElement;
  }
  return null;
}

/**
 * Hands the focus on to the neighbour when a chip is taken out of the page, at once or after a while. The
 * second goes on what removes it: Safari gives no focus to a button that is clicked.
 */
function useSuccession(): [RefCallback<HTMLElement>, () => void] {
  const place = useRef<HTMLElement | null>(null);
  const pressed = useRef(false);
  const ref = useCallback((node: HTMLElement | null) => {
    const last = place.current;
    place.current = node;
    // It is still in the page now, and gone in the next frame.
    const next = !node && last && (pressed.current || last.contains(document.activeElement)) && neighbour(last);
    if (next) requestAnimationFrame(() => void (!place.current && document.activeElement === document.body && next.focus()));
  }, []);
  return [ref, useCallback(() => void (pressed.current = true), [])];
}

export interface ChipProps extends RenderProps<"button">, Looks {
  prefixIcon?: ReactNode;
  /** After the label, such as a chevron on a chip that opens a menu. */
  suffixIcon?: ReactNode;
  /**
   * Adds a button that takes the chip away, and is called when it or the delete key is pressed. The chip
   * around it is then only a button if it has an `onClick` too.
   */
  onRemove?: (() => void) | undefined;
  /** Cannot be used, for now. */
  disabled?: boolean | undefined;
}

/** A small button for a value or a suggestion. For one that stays on, see `ToggleChip` and `ChipGroup`. */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { prefixIcon, suffixIcon, onRemove, disabled: own = false, render, className, style, children, onClick, ...props },
  ref,
) {
  const labels = useLabels();
  const id = useId();
  const [root, going] = useSuccession();
  // A fieldset turns off its buttons, and not the links in it.
  const [disabled, within] = useDisabled(own, !!render);
  const [variants, rest] = chip.split(props);
  const classes = chip({ ...variants, disabled });
  const pressable = !onRemove || !!onClick || !!render;
  const pane = usePane(variants, { disabled, interactive: pressable });
  const outer = { className: cx(pane.className, classes.root, className), style };
  const body = useRender({
    defaultTagName: pressable ? ("button" as const) : ("span" as const),
    render,
    ref: onRemove ? (pressable ? ref : undefined) : [ref, within, pane.ref],
    props: {
      ...(pressable ? buttonProps({ ...rest, onClick, disabled: own }, { render, off: disabled }) : disabled && { "data-disabled": "" }),
      ...(onRemove ? { "data-body": "", className: classes.body } : outer),
      children: (
        <Content classes={classes} prefixIcon={prefixIcon} suffixIcon={suffixIcon} id={onRemove && `${id}-label`}>
          {children}
        </Content>
      ),
    },
  });
  const merged = useMergedRefs<HTMLSpanElement>(root, within, pane.ref);
  if (!onRemove) return body;

  const remove = () => {
    going();
    onRemove();
  };
  return (
    <span
      {...(!pressable && (rest as ComponentPropsWithoutRef<"span">))}
      {...outer}
      ref={merged}
      data-removable=""
      data-disabled={disabled ? "" : undefined}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        // Of a chip that is a button too, it hears the event itself.
        if (!pressable) rest.onKeyDown?.(event as KeyboardEvent<HTMLButtonElement>);
        if (disabled || (event.key !== "Delete" && event.key !== "Backspace")) return;
        event.preventDefault();
        remove();
      }}
    >
      {body}
      <button
        ref={pressable ? undefined : ref}
        type="button"
        disabled={own}
        className={classes.remove}
        id={`${id}-remove`}
        // "서울 지우기": which chip it is, and what happens to it.
        aria-label={labels.remove}
        aria-labelledby={`${id}-label ${id}-remove`}
        onClick={remove}
      >
        <CloseIcon />
      </button>
    </span>
  );
});

export interface ToggleChipProps extends Omit<Toggle.Props<string>, "value" | "color">, Looks {
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
}

/** A chip that is on or off by itself, such as a filter. */
export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(function ToggleChip(
  { prefixIcon, suffixIcon, pressed, defaultPressed, onPressedChange, disabled: own, className, children, ...props },
  ref,
) {
  const [variants, rest] = chip.split(props);
  const [disabled, within] = useDisabled(own);
  const classes = chip({ ...variants, disabled });
  const state = usePressed({ pressed, defaultPressed, onPressedChange });
  const pane = usePane(variants, { on: state.pressed, disabled });
  return (
    <Toggle
      {...toggleProps(rest, own, disabled)}
      {...state}
      ref={useMergedRefs<HTMLButtonElement>(ref, within, pane.ref)}
      className={withClass(cx(pane.className, classes.root), className)}
    >
      <Content classes={classes} prefixIcon={prefixIcon} suffixIcon={suffixIcon}>
        {children}
      </Content>
    </Toggle>
  );
});

interface Group {
  looks: ChipVariants;
  multiple: boolean;
  disabled: boolean;
  chosen: readonly string[];
}
const GroupContext = createContext<Group>({ looks: {}, multiple: false, disabled: false, chosen: [] });

interface ChipGroupCommonProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange">, Omit<ChipVariants, "disabled"> {
  /** `wrap` goes on in the next line, `scroll` stays in one that can be pushed sideways. @default "wrap" */
  overflow?: ChipVariants["overflow"];
  disabled?: boolean | undefined;
}

export interface ChipGroupSingleProps extends ChipGroupCommonProps {
  /** Lets several chips be chosen at once. The value is then a list. @default false */
  multiple?: false | undefined;
  /** The chosen chip. `null` for none yet. */
  value?: string | null | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string, details: RadioGroup.ChangeEventDetails) => void) | undefined;
  /** The key the choice has in a form. */
  name?: string | undefined;
}

export interface ChipGroupMultipleProps extends ChipGroupCommonProps {
  multiple: true;
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[] | undefined;
  onValueChange?: ((value: string[], details: ToggleGroup.ChangeEventDetails) => void) | undefined;
  name?: undefined;
}

export type ChipGroupProps = ChipGroupSingleProps | ChipGroupMultipleProps;

/**
 * Chips to choose from. One of them is chosen as with radio buttons: pressing it again does not take it
 * back, so give the group a chip such as "전체" if nothing in particular is a choice too. With `multiple`
 * each chip is on or off. Give it an `aria-label`, or a label with `aria-labelledby`.
 */
export const ChipGroup = forwardRef<HTMLDivElement, ChipGroupProps>(function ChipGroup(
  { multiple = false, disabled: own, value, defaultValue, onValueChange, className, ...props },
  ref,
) {
  const [looks, rest] = chip.split(props);
  const node = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useFieldValue<string | readonly string[] | null>(value, defaultValue ?? (multiple ? [] : null), node);
  useKeptChecks(node, chosen);
  const [disabled, within] = useDisabled(own);
  const fade = useOverflowFade();
  const change = (next: string | string[], details: RadioGroup.ChangeEventDetails) => {
    (onValueChange as ((value: string | string[], details: RadioGroup.ChangeEventDetails) => void) | undefined)?.(next, details);
    if (!details.isCanceled) setChosen(next);
  };
  const common = { ...rest, ref: useMergedRefs<HTMLDivElement>(node, ref, within, looks.overflow === "scroll" ? fade : undefined), onValueChange: change, className: cx(chip(looks).group, className) };
  const list = chosen === null ? [] : typeof chosen === "string" ? [chosen] : chosen;
  return (
    <GroupContext.Provider value={{ looks, multiple, disabled, chosen: list }}>
      {multiple ? <ToggleGroup<string> {...common} disabled={own} multiple value={list} /> : <RadioGroup {...common} disabled={disabled} value={chosen as string} />}
    </GroupContext.Provider>
  );
});

export interface ChipGroupItemProps extends Omit<ComponentPropsWithoutRef<"button">, "value" | "type"> {
  value: string;
  prefixIcon?: ReactNode;
  /** Cannot be used, for now. */
  disabled?: boolean | undefined;
}

export const ChipGroupItem = forwardRef<HTMLElement, ChipGroupItemProps>(function ChipGroupItem(
  { prefixIcon, disabled: own = false, className, children, ...props },
  ref,
) {
  const group = useContext(GroupContext);
  const disabled = own || group.disabled;
  const classes = chip({ ...group.looks, disabled });
  const pane = usePane(group.looks, { on: group.chosen.includes(props.value), disabled });
  const common = {
    ...props,
    ref: useMergedRefs<HTMLElement>(ref, pane.ref),
    className: cx(pane.className, classes.root, className),
    children: (
      <Content classes={classes} prefixIcon={prefixIcon}>
        {children}
      </Content>
    ),
  };
  return group.multiple ? <Toggle {...toggleProps(common, own, disabled)} /> : <Radio.Root {...(common as Radio.Root.Props<string>)} disabled={disabled} />;
});
