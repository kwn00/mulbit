"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, forwardRef, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { materialLenses } from "../../generated/materials.ts";
import { glass, type GlassVariants } from "../../generated/recipes/glass.ts";
import { glassGroup } from "../../generated/recipes/glass-group.ts";
import type { GlassMaterial } from "../../glass/use-glass.ts";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import type { RenderProps } from "../../utils/types.ts";
import { warnOnce } from "../../utils/warn.ts";
import { Flow, type FlowOptions, type Registry } from "./flow.ts";
import { passFocus } from "./pass-focus.ts";

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

interface Group {
  registry: Registry;
  material: GlassMaterial;
  elevation: GlassVariants["elevation"];
}
const GroupContext = createContext<Group | null>(null);

const lensOf = (material: GlassMaterial) =>
  material in materialLenses ? materialLenses[material as keyof typeof materialLenses] : materialLenses.tinted;

/** Clear glass stays as it is, and coloured glass has a colour of its own. */
const ADAPTIVE: ReadonlySet<GlassMaterial> = new Set(["thin", "regular", "thick"]);

export interface GlassGroupProps extends RenderProps<"div"> {
  /**
   * How close two items come, in px, before their glass flows together. With more space between them they
   * are drops of their own. What is less than the gap they have at rest keeps them apart until they move.
   * @default 8
   */
  spacing?: number | undefined;
  /** What the glass is like. It is one pane for all items. @default "regular" */
  material?: GlassMaterial | undefined;
  /** How high it floats, which is how far its shadow reaches. @default "control" */
  elevation?: GlassVariants["elevation"];
  /**
   * Bends what is behind the rim, in browsers that can (Chromium). `false` leaves it frosted.
   * @default true
   */
  refraction?: boolean | undefined;
  /**
   * Looks at what is behind the glass and fits to it, all items at once: they turn dark over dark content and
   * light over light. `false` keeps the theme around it.
   * @default true
   */
  adaptive?: boolean | undefined;
}

/**
 * Glass that belongs together. The items in it share one pane, which flows like water: close items join,
 * an item that appears drops out of its neighbour, and one that goes melts back into it. If it had the focus,
 * its neighbour has it then. Where the items lie is up to the page. They may be anywhere inside, also in a `Stack`.
 * If there are more than fit, let the group itself scroll, and its glass is cut off where the items are.
 */
export const GlassGroup = forwardRef<HTMLDivElement, GlassGroupProps>(function GlassGroup(
  { spacing = 8, material = "regular", elevation = "control", refraction = true, adaptive = true, render, className, children, ...rest },
  ref,
) {
  const [registry] = useState<Registry>(() => ({ items: new Map(), changed() {} }));
  const root = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const flow = useRef<Flow>(undefined);
  const classes = glassGroup();
  const options = useMemo<FlowOptions>(() => {
    const { sheet, shade, cast, pane, inner, rim, light, ghosts } = glassGroup();
    return {
      spacing,
      lens: refraction ? lensOf(material) : null,
      flip: adaptive && ADAPTIVE.has(material) ? material !== "thick" : undefined,
      classes: { sheet, shade, cast, pane: cx(glass({ material, elevation }), pane), inner, rim, light, ghosts },
    };
  }, [spacing, material, elevation, refraction, adaptive]);
  const latest = useRef(options);
  useIsoLayoutEffect(() => {
    if (latest.current === options) return;
    latest.current = options;
    flow.current?.configure(options);
  }, [options]);
  useIsoLayoutEffect(() => {
    const own = new Flow(root.current!, holder.current!, registry, latest.current);
    flow.current = own;
    return () => {
      flow.current = undefined;
      own.destroy();
    };
  }, [registry]);
  const group = useMemo(() => ({ registry, material, elevation }), [registry, material, elevation]);
  return useRender({
    defaultTagName: "div",
    render,
    ref: useMergedRefs<HTMLElement>(ref, root),
    props: {
      ...rest,
      className: cx(classes.root, className),
      children: (
        <GroupContext.Provider value={group}>
          <div ref={holder} className={classes.holder} aria-hidden />
          {children}
        </GroupContext.Provider>
      ),
    },
  });
});

export interface GlassGroupItemProps extends RenderProps<"div"> {
  /** Items with the same `union` are one piece of glass, however far apart they lie. */
  union?: string | undefined;
  /** `none` leaves the corners to your own `border-radius`. @default "pill" */
  shape?: GlassVariants["shape"];
}

/**
 * A drop of glass in a `GlassGroup`, of the size of what is in it. With `render` it is a button or a link
 * itself. The group moves it with `translate` and `scale`, so a place of your own is best a `transform`.
 */
export const GlassGroupItem = forwardRef<HTMLDivElement, GlassGroupItemProps>(function GlassGroupItem(
  { union, shape = "pill", render, className, ...rest },
  ref,
) {
  const group = useContext(GroupContext);
  if (!group) warnOnce("GlassGroupItem: it has to be in a GlassGroup, or its glass flows with nothing.");
  const node = useRef<HTMLDivElement>(null);
  const items = group?.registry.items;
  useIsoLayoutEffect(() => {
    const element = node.current;
    if (!element || !items) return;
    items.set(element, { union });
    return () => void items.delete(element);
  }, [items, union]);
  // Whatever has been drawn again may lie elsewhere. This is after the clean-up too, for an item that goes.
  useIsoLayoutEffect(() => {
    group?.registry.changed();
  });
  useIsoLayoutEffect(() => {
    const element = node.current;
    return () => {
      if (!group) return;
      if (element) passFocus(element, group.registry.items);
      group.registry.changed();
    };
  }, [group]);
  return useRender({
    defaultTagName: "div",
    render,
    ref: useMergedRefs<HTMLElement>(ref, node),
    props: { ...rest, className: cx(glass({ material: group?.material, elevation: group?.elevation }), glassGroup({ shape }).item, className) },
  });
});
