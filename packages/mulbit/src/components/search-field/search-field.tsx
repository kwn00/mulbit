"use client";

import { forwardRef, type KeyboardEvent } from "react";
import { SearchIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { emptyInput } from "../field/use-field-value.ts";
import { ProgressCircle } from "../progress-circle/progress-circle.tsx";
import { TextField, type TextFieldProps } from "../text-field/text-field.tsx";

export interface SearchFieldProps
  extends Omit<TextFieldProps, "type" | "shape" | "clearable" | "prefix" | "suffixIcon" | "maxCount" | "onSubmit"> {
  /** Called with the text when Enter is pressed. */
  onSubmit?: ((value: string) => void) | undefined;
  /** Results are on their way: a spinner takes the place of the magnifier. */
  loading?: boolean | undefined;
}

/** Escape and the button at the end empty it. Without a `label` it is called "검색". */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { onSubmit, loading = false, prefixIcon = <SearchIcon />, onKeyDown, ...props },
  ref,
) {
  const labels = useLabels();
  const named = props.label || props["aria-labelledby"];
  return (
    <TextField
      aria-label={named ? undefined : labels.search}
      enterKeyHint="search"
      spellCheck={false}
      {...props}
      ref={ref}
      type="search"
      shape="pill"
      clearable
      aria-busy={loading || undefined}
      prefixIcon={loading ? <ProgressCircle size="inherit" tone="inherit" style={{ padding: "10%" }} /> : prefixIcon}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        const input = event.currentTarget;
        // Enter and Escape also end the composition of a syllable. Safari only tells by the key code.
        if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter" && onSubmit) {
          onSubmit(input.value);
          // Puts the keyboard of a phone away, which is over the results.
          if (window.matchMedia("(pointer: coarse)").matches) input.blur();
        } else if (event.key === "Escape" && input.value !== "" && !input.readOnly) {
          // The next Escape is for the dialog around it.
          event.preventDefault();
          event.stopPropagation();
          emptyInput(input);
        }
      }}
    />
  );
});
