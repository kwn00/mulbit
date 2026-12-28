"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentPropsWithoutRef, type CSSProperties, forwardRef, useRef } from "react";
import { type TextAreaSlot, type TextAreaVariants, textArea } from "../../generated/recipes/text-area.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import { countCharacters } from "../../utils/count.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { splitTheme } from "../../utils/split-theme.ts";
import { Field, type FieldProps, splitFieldProps, warnWithoutName } from "../field/field.tsx";
import { useFieldValue } from "../field/use-field-value.ts";
import { useAutoHeight } from "./use-auto-height.ts";

export interface TextAreaProps
  extends Omit<ComponentPropsWithoutRef<"textarea">, "value" | "defaultValue" | "rows" | keyof FieldProps>,
    FieldProps,
    TextAreaVariants {
  value?: string | undefined;
  defaultValue?: string | undefined;
  /** Called with the text on every change. */
  onValueChange?: ((value: string, details: BaseField.Control.ChangeEventDetails) => void) | undefined;
  /** How many lines it is high at least. Without `autoResize` it is always this high. @default 3 */
  minRows?: number | undefined;
  /** How many lines it grows to. From there on it scrolls. Without one it grows with the text. */
  maxRows?: number | undefined;
  /** Grows with the text. @default true */
  autoResize?: boolean | undefined;
  /** Shows how many characters are written, and of how many. More can be typed: the field is then marked. */
  maxCount?: number | undefined;
  /** Class names for the parts inside. `className` is for the field as a whole. */
  classNames?: Partial<Record<TextAreaSlot, string>> | undefined;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { className, style, classNames, onValueChange, minRows = 3, maxRows, maxCount, ...props },
  ref,
) {
  const [variants, others] = textArea.split(props);
  const [fieldProps, input] = splitFieldProps(others);
  const { value, defaultValue = "", ...own } = input;
  const [theme, rest] = splitTheme(own);
  warnWithoutName("TextArea", fieldProps, rest);
  const classes = textArea(variants);
  const pane = useGlass({ material: "regular", disabled: variants.variant !== "glass" });
  const node = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useFieldValue(value, defaultValue, node);
  useAutoHeight(node, text, variants.autoResize ?? textArea.defaults.autoResize!);

  return (
    <Field
      {...fieldProps}
      className={className}
      style={style}
      count={maxCount === undefined ? undefined : countCharacters(text)}
      maxCount={maxCount}
    >
      <div {...theme} ref={pane.ref} className={cx(pane.className, classes.root, classNames?.root)}>
        <BaseField.Control
          // Its types are those of an `<input>`.
          {...(rest as unknown as BaseField.Control.Props)}
          render={<textarea rows={minRows} />}
          ref={useMergedRefs<HTMLElement>(node as React.Ref<HTMLElement>, ref as React.Ref<HTMLElement>)}
          className={cx(classes.input, classNames?.input)}
          style={
            {
              "--mulbit-text-area-min-rows": minRows,
              "--mulbit-text-area-max-rows": maxRows && Math.max(minRows, maxRows),
            } as CSSProperties
          }
          required={fieldProps.required}
          value={text}
          onValueChange={(next, details) => {
            onValueChange?.(next, details);
            if (!details.isCanceled) setText(next);
          }}
        />
      </div>
    </Field>
  );
});
