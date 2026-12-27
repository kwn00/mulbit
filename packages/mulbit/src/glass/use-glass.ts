"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { materialLenses } from "../generated/materials.ts";
import { glass, type GlassVariants } from "../generated/recipes/glass.ts";
import { attachPane, type LensOptions } from "./attach.ts";
import { withLife } from "./later.ts";
import type { Clearable } from "./tones.ts";

export type GlassMaterial = NonNullable<GlassVariants["material"]>;

const optics = (material: GlassMaterial): LensOptions =>
  material in materialLenses ? materialLenses[material as keyof typeof materialLenses] : materialLenses.tinted;

/** Clear glass stays as it is, and coloured glass has its colour from the filter. */
const isClearable = (material: GlassMaterial): material is Clearable => material === "thin" || material === "regular" || material === "thick";

export interface UseGlassOptions extends GlassVariants {
  /** Bends what is behind the rim where the browser can (Chromium). `false` leaves it frosted. @default true */
  refraction?: boolean | undefined;
  /**
   * Looks at what is behind the pane and fits to it: small panes turn dark over dark content and light over
   * light, and the shadow is deeper over text. `false` keeps the theme around it. @default true
   */
  adaptive?: boolean | undefined;
  /**
   * Lets the pane come out of nothing when it is put on the page: it bends more and more what is behind it.
   * What Base UI opens and closes does so without being asked. Not with reduced motion. @default false
   */
  materialize?: boolean | undefined;
  /** Not glass at all: no class names and no lens. For components with variants that are not made of glass. */
  disabled?: boolean | undefined;
}

export interface GlassPane {
  className: string;
  /** Goes on the element that has the class name. */
  ref: RefCallback<HTMLElement>;
}

/**
 * Makes an element a pane of glass: `<div className={pane.className} ref={pane.ref}>`.
 * The class names alone give frosted glass, on the server too. The ref adds the lens in the browser.
 */
export function useGlass(options: UseGlassOptions = {}): GlassPane {
  const { refraction = true, adaptive = true, materialize = false, disabled = false, ...variants } = options;
  const material = variants.material ?? "regular";
  const interactive = variants.interactive ?? false;
  // Thick glass is for what is large or comes and goes, and keeps its theme. Flat, it is a small mark on a picture.
  const flip = material !== "thick" || variants.elevation === "flat";
  const off = useRef<() => void>(undefined);
  const shown = useRef<{ node: HTMLElement; by: unknown }>(undefined);
  const ref = useCallback(
    function put(node: HTMLElement | null) {
      off.current?.();
      off.current = undefined;
      if (!node || disabled) return;
      // Made of something else it is still the pane that came out of nothing before. (Strict mode puts it there twice.)
      const isNew = shown.current?.node !== node || shown.current.by === put;
      if (isNew) shown.current = { node, by: put };
      const undo = [
        attachPane(node, { ...optics(material), refraction, materialize: materialize && isNew, tone: isClearable(material) ? material : undefined }),
        withLife(({ attachAdaptation, attachTouch, watchWindow }, seen) => {
          const ends = [
            watchWindow(node),
            adaptive && isClearable(material) && attachAdaptation(node, { flip, seen }),
            attachTouch(node, { gives: interactive }),
          ];
          return () => ends.forEach((end) => end && end());
        }),
      ];
      off.current = () => undo.forEach((each) => each());
    },
    [material, flip, interactive, refraction, adaptive, materialize, disabled],
  );
  return { className: disabled ? "" : glass(variants), ref };
}
