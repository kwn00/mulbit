"use client";

import { type RefCallback, useCallback, useRef } from "react";
import { materialLenses } from "../generated/materials.ts";
import { glass, type GlassVariants } from "../generated/recipes/glass.ts";
import { attachLens, type LensOptions } from "./attach.ts";

export type GlassMaterial = NonNullable<GlassVariants["material"]>;

/** Thick and tinted glass hides what a lens does, so they have none. */
const optics = (material: GlassMaterial): LensOptions | undefined =>
  (materialLenses as Partial<Record<GlassMaterial, LensOptions>>)[material];

/** Puts the light of a press where the pointer came down. */
function followPress(node: HTMLElement): () => void {
  const down = (event: PointerEvent) => {
    const box = node.getBoundingClientRect();
    node.style.setProperty("--mulbit-glass-x", `${Math.round(event.clientX - box.left)}px`);
    node.style.setProperty("--mulbit-glass-y", `${Math.round(event.clientY - box.top)}px`);
  };
  node.addEventListener("pointerdown", down, { passive: true });
  return () => node.removeEventListener("pointerdown", down);
}

export interface UseGlassOptions extends GlassVariants {
  /** Bends what is behind the rim where the browser can (Chromium). `false` leaves it frosted. @default true */
  refraction?: boolean | undefined;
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
  const { refraction = true, disabled = false, ...variants } = options;
  const material = variants.material ?? "regular";
  const interactive = variants.interactive ?? false;
  const off = useRef<() => void>(undefined);
  const ref = useCallback(
    (node: HTMLElement | null) => {
      off.current?.();
      off.current = undefined;
      if (!node || disabled) return;
      const lens = refraction ? optics(material) : undefined;
      const undo = [lens && attachLens(node, lens), interactive ? followPress(node) : undefined];
      off.current = () => undo.forEach((each) => each?.());
    },
    [material, interactive, refraction, disabled],
  );
  return { className: disabled ? "" : glass(variants), ref };
}
