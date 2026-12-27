"use client";

import { type Ref, type RefCallback, useCallback, useRef } from "react";

type PossibleRef<T> = Ref<T> | undefined;

/** Hands the node over and returns how to take it back. */
function assign<T>(ref: PossibleRef<T>, node: T): (() => void) | undefined {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => void ref(null);
  }
  if (!ref) return undefined;
  ref.current = node;
  return () => void (ref.current = null);
}

/** One ref that feeds several. Works the same in React 18, which knows no clean-up functions of refs. */
export function useMergedRefs<T>(...refs: PossibleRef<T>[]): RefCallback<T> {
  const cleanups = useRef<Array<(() => void) | undefined>>([]);
  // biome-ignore lint: the refs themselves are the dependencies
  return useCallback((node: T | null) => {
    for (const cleanup of cleanups.current) cleanup?.();
    cleanups.current = node === null ? [] : refs.map((ref) => assign(ref, node));
  }, refs);
}
