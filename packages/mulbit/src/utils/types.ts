import type { useRender } from "@base-ui/react/use-render";
import type { ComponentPropsWithoutRef, ElementType } from "react";

/** The props of an element that can be drawn as another one with `render`. */
export type RenderProps<Tag extends ElementType> = ComponentPropsWithoutRef<Tag> & {
  /**
   * Draws another element or component in place of the default one, with the same props:
   * `render={<a href="/docs" />}`.
   */
  render?: useRender.RenderProp | undefined;
};
