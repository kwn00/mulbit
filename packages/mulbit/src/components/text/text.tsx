"use client";

import { useRender } from "@base-ui/react/use-render";
import { type CSSProperties, forwardRef } from "react";
import { text, type TextVariants } from "../../generated/recipes/text.ts";
import { cx } from "../../utils/class-name.ts";
import type { RenderProps } from "../../utils/types.ts";

export interface TextProps extends Omit<RenderProps<"span">, "color">, Omit<TextVariants, "clamp"> {
  /**
   * A step of the type scale (`t1` 11px to `t13` 48px), or a style by its use: `screenTitle`,
   * `sectionTitle`, `articleBody`, `articleNote`.
   * @default "t5"
   */
  textStyle?: TextVariants["textStyle"];
  /** @default the weight that belongs to `textStyle` */
  weight?: TextVariants["weight"];
  /**
   * The role of the text. In a pane of glass the muted and the coloured ones take the stronger step that
   * can be read there. `inherit` is for tinted and clear glass, and for text in a button.
   * @default "neutral"
   */
  tone?: TextVariants["tone"];
  /** Makes the text a block, as an inline one has nothing to be aligned in. */
  align?: TextVariants["align"];
  /** Ends in an ellipsis after this many lines. */
  maxLines?: number | undefined;
  /** The tag. It says what the text is and changes nothing of how it looks. @default "span" */
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "label" | "strong" | undefined;
  /** For `as="label"`: the `id` of the input it names. */
  htmlFor?: string | undefined;
}

/** Text in a size, a weight and a colour of the system. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as = "span", maxLines, render, className, style, ...props },
  ref,
) {
  const [variants, rest] = text.split(props);
  const clamp = maxLines === undefined ? undefined : maxLines > 1 ? "multi" : "single";
  return useRender({
    defaultTagName: as,
    render,
    ref,
    props: {
      ...rest,
      className: cx(text({ ...variants, clamp }), className),
      style: clamp === "multi" ? ({ "--mulbit-text-lines": maxLines, ...style } as CSSProperties) : style,
    },
  });
});
