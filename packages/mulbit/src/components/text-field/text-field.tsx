"use client";

import { Input } from "@base-ui/react/input";
import { type ComponentPropsWithoutRef, forwardRef, type MouseEvent, type ReactNode, useRef } from "react";
import { type TextFieldSlot, type TextFieldVariants, textField } from "../../generated/recipes/text-field.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { ClearIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { countCharacters } from "../../utils/count.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { splitTheme } from "../../utils/split-theme.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { emptyInput, useFieldValue } from "../field/use-field-value.ts";

export interface TextFieldProps
  extends Omit<ComponentPropsWithoutRef<"input">, "size" | "value" | "defaultValue" | "prefix" | keyof FieldProps>,
    FieldProps,
    TextFieldVariants {
  value?: string | undefined;
  defaultValue?: string | undefined;
  /** Called with the text on every change. */
  onValueChange?: ((value: string, details: Input.ChangeEventDetails) => void) | undefined;
  prefixIcon?: ReactNode;
  /** Before the text and not part of it, such as `https://`. */
  prefix?: ReactNode;
  /** After the text and not part of it, such as `원`. */
  suffix?: ReactNode;
  suffixIcon?: ReactNode;
  /** A button that empties the field, while there is something in it. */
  clearable?: boolean | undefined;
  /** Shows how many characters are written, and of how many. More can be typed: the field is then marked. */
  maxCount?: number | undefined;
  /** Class names for the parts inside. `className` is for the field as a whole. */
  classNames?: Partial<Record<TextFieldSlot, string>> | undefined;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { className, style, classNames, onValueChange, prefixIcon, prefix, suffix, suffixIcon, clearable, maxCount, ...props },
  ref,
) {
  const labels = useLabels();
  const [variants, others] = textField.split(props);
  const [fieldProps, input] = splitFieldProps(others);
  const { value, defaultValue = "", ...own } = input;
  const [theme, rest] = splitTheme(own);
  warnWithoutName("TextField", fieldProps, rest);
  const classes = textField(variants);
  const pane = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  const node = useRef<HTMLInputElement>(null);
  const [text, setText] = useFieldValue(value, defaultValue, node);
  const slot = (name: TextFieldSlot) => cx(classes[name], classNames?.[name]);

  return (
    <Field
      {...fieldProps}
      className={className}
      style={style}
      count={maxCount === undefined ? undefined : countCharacters(text)}
      maxCount={maxCount}
    >
      <div
        {...theme}
        ref={pane.ref}
        className={cx(pane.className, slot("root"))}
        data-affix={prefix || suffix ? "" : undefined}
        // Pressing beside the text puts the cursor into it, as pressing a field does everywhere.
        onMouseDown={(event: MouseEvent) => {
          const at = event.target as Element;
          // Not beside another control, nor in a popup of one: that is somewhere else on the page.
          if (at.closest("a,button,input,label,select,textarea,[tabindex]") || !event.currentTarget.contains(at)) return;
          event.preventDefault();
          node.current?.focus();
        }}
      >
        {prefixIcon && (
          <span className={slot("prefixIcon")} aria-hidden>
            {prefixIcon}
          </span>
        )}
        {prefix && (
          <span className={slot("affix")}>
            <span className={slot("prefix")}>{prefix}</span>
          </span>
        )}
        <Input
          {...rest}
          ref={useMergedRefs(node, ref)}
          className={slot("input")}
          required={fieldProps.required}
          value={text}
          onValueChange={(next, details) => {
            onValueChange?.(next, details);
            if (!details.isCanceled) setText(next);
          }}
        />
        {clearable && text !== "" && !fieldProps.disabled && !rest.readOnly && (
          <button
            type="button"
            className={slot("clear")}
            aria-label={labels.clear}
            onClick={() => {
              if (!node.current) return;
              emptyInput(node.current);
              node.current.focus();
            }}
          >
            <ClearIcon width="20" height="20" />
          </button>
        )}
        {suffix && (
          <span className={slot("affix")}>
            <span className={slot("suffix")}>{suffix}</span>
          </span>
        )}
        {suffixIcon && (
          <span className={slot("suffixIcon")} aria-hidden>
            {suffixIcon}
          </span>
        )}
      </div>
    </Field>
  );
});
