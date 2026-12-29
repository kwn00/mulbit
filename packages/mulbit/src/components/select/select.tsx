"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { createContext, forwardRef, type ReactNode, type RefCallback, useContext, useMemo, useState } from "react";
import { select, type SelectVariants } from "../../generated/recipes/select.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { CheckIcon, ChevronDownIcon } from "../../icons.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx, withClass } from "../../utils/class-name.ts";
import { keepBlur } from "../../utils/keep-blur.ts";
import { useKoreanTypeahead } from "../../utils/korean-typeahead.ts";
import { useInLayer } from "../../utils/layers.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { notWhile, useDisabled } from "../../utils/use-disabled.ts";
import { useAnchor, usePopOut } from "../../utils/use-pop-out.ts";

export type SelectRootProps<Value = string, Multiple extends boolean | undefined = false> = BaseSelect.Root.Props<Value, Multiple>;
interface Shared {
  /** Whether keys have marked the row, and not a pointer. */
  byKeys: boolean;
  setByKeys(byKeys: boolean): void;
  /** For the ref of the trigger: a fieldset around it may turn it off. */
  within: RefCallback<Element> | undefined;
}
const SharedContext = createContext<Shared>({ byKeys: false, setByKeys() {}, within: undefined });

/** The keys that open the list from its trigger. */
const OPENING = /^(?:Enter| |ArrowUp|ArrowDown)$/;

/** Give it the `items` as `[{ value, label }]`, so that the trigger knows the label of the chosen one before the list was open. */
export function SelectRoot<Value, Multiple extends boolean | undefined = false>({
  onValueChange,
  onItemHighlighted,
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: SelectRootProps<Value, Multiple>) {
  const [byKeys, setByKeys] = useState(false);
  const [disabled, within] = useDisabled(props.disabled);
  const shared = useMemo(() => ({ byKeys, setByKeys, within }), [byKeys, within]);
  return (
    <SharedContext.Provider value={shared}>
      <BaseSelect.Root<Value, Multiple>
        {...props}
        // A form that is locked while it saves leaves a list open that was open, and a press on an option does nothing.
        onValueChange={notWhile(disabled, onValueChange)}
        onOpenChange={notWhile(disabled, onOpenChange)}
        onItemHighlighted={(value, details) => {
          onItemHighlighted?.(value, details);
          if (details.reason !== "none") setByKeys(details.reason === "keyboard");
        }}
        onOpenChangeComplete={(open) => {
          onOpenChangeComplete?.(open);
          // The page may open it the next time, and nobody hears by what.
          if (!open) setByKeys(false);
        }}
      />
    </SharedContext.Provider>
  );
}

export interface SelectTriggerProps extends Omit<BaseSelect.Trigger.Props, "children">, SelectVariants {
  /** Shown while nothing is chosen. It does not take the place of a label. */
  placeholder?: ReactNode;
  prefixIcon?: ReactNode;
  /** What is shown for the chosen value, or a function of it. While that is nothing, the placeholder is shown. @default its label */
  children?: BaseSelect.Value.Props["children"];
}

export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
  { placeholder, prefixIcon, className, children, onKeyDown, onPointerDown, ...props },
  ref,
) {
  const [variants, rest] = select.split(props);
  const { setByKeys, within } = useContext(SharedContext);
  const classes = select(variants);
  const pane = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  // It has its colour itself: Base UI marks the trigger also while the label of an option for "none" is shown.
  const hint = placeholder ? <span className={classes.placeholder}>{placeholder}</span> : undefined;
  return (
    <BaseSelect.Trigger
      {...rest}
      ref={useMergedRefs<HTMLButtonElement>(ref, within, pane.ref)}
      className={withClass(cx(pane.className, classes.trigger), className)}
      // What opens the list has marked the row it opens on.
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (OPENING.test(event.key)) setByKeys(true);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        setByKeys(false);
      }}
    >
      {prefixIcon && (
        <span className={classes.prefixIcon} aria-hidden>
          {prefixIcon}
        </span>
      )}
      <BaseSelect.Value className={classes.value} placeholder={hint}>
        {children == null ? undefined : (value) => (typeof children === "function" ? children(value) : children) || hint}
      </BaseSelect.Value>
      <BaseSelect.Icon className={classes.icon}>
        <ChevronDownIcon />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
});

export interface SelectContentProps
  extends BaseSelect.Popup.Props,
    Pick<BaseSelect.Positioner.Props, "side"> {
  /** Which end of the trigger the list is level with. @default "start" */
  align?: BaseSelect.Positioner.Props["align"];
  /** How far the list is from the trigger, in px. @default 8 */
  sideOffset?: BaseSelect.Positioner.Props["sideOffset"];
  /** Where the list is put. @default document.body */
  container?: BaseSelect.Portal.Props["container"];
}

/** The list, on glass. It is at least as wide as the trigger, and scrolls when it is long. */
export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(function SelectContent(
  { side = "bottom", align = "start", sideOffset = 8, container, className, children, onBlur, onKeyDownCapture, ...props },
  ref,
) {
  const classes = select();
  const pane = useGlass({ material: "thick", elevation: "floating" });
  const popOut = usePopOut();
  const { anchor, anchorRef } = useAnchor();
  const search = useKoreanTypeahead();
  const { byKeys, setByKeys } = useContext(SharedContext);
  return (
    <BaseSelect.Portal container={container} {...useScopedTheme()}>
      <BaseSelect.Positioner
        className={classes.positioner}
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        alignItemWithTrigger={false}
      >
        <BaseSelect.Popup
          {...props}
          ref={useMergedRefs<HTMLDivElement>(ref, pane.ref, anchorRef, popOut, useInLayer())}
          className={withClass(cx(pane.className, classes.popup), className)}
          onBlur={(event) => {
            onBlur?.(event);
            keepBlur(event);
          }}
          onKeyDownCapture={(event) => {
            onKeyDownCapture?.(event);
            const row = event.target as Element;
            if (event.defaultPrevented || !row.matches(":focus")) return;
            search(event);
            if (row.matches(":focus")) return;
            setByKeys(true);
            // The row that had the focus would answer the same key by taking it back.
            event.stopPropagation();
          }}
        >
          <BaseSelect.List className={classes.list} data-by-keys={byKeys ? "" : undefined}>
            {children}
          </BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
});

export interface SelectGroupProps extends BaseSelect.Group.Props {
  /** What the options in it have in common. */
  label?: ReactNode;
}

export const SelectGroup = forwardRef<HTMLDivElement, SelectGroupProps>(function SelectGroup(
  { label, className, children, ...props },
  ref,
) {
  const classes = select();
  return (
    <BaseSelect.Group {...props} ref={ref} className={withClass(classes.group, className)}>
      {label && <BaseSelect.GroupLabel className={classes.groupLabel}>{label}</BaseSelect.GroupLabel>}
      {children}
    </BaseSelect.Group>
  );
});

export interface SelectItemProps extends Omit<BaseSelect.Item.Props, "label"> {
  /** One more line under the label. The trigger does not show it. */
  description?: ReactNode;
  prefixIcon?: ReactNode;
}

export const SelectItem = forwardRef<HTMLElement, SelectItemProps>(function SelectItem(
  { description, prefixIcon, className, children, ...props },
  ref,
) {
  const classes = select();
  return (
    <BaseSelect.Item {...props} ref={ref} className={withClass(classes.item, className)}>
      <span className={classes.indicator} aria-hidden>
        <BaseSelect.ItemIndicator render={<CheckIcon />} />
      </span>
      {prefixIcon && (
        <span className={classes.itemIcon} aria-hidden>
          {prefixIcon}
        </span>
      )}
      <span className={classes.itemText}>
        <BaseSelect.ItemText render={<span />} className={classes.itemLabel}>
          {children}
        </BaseSelect.ItemText>
        {description && <span className={classes.itemDescription}>{description}</span>}
      </span>
    </BaseSelect.Item>
  );
});
