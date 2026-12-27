"use client";

import { type Ref, type RefCallback, useCallback, useEffect, useInsertionEffect, useLayoutEffect, useRef } from "react";

type PossibleRef<T> = Ref<T> | undefined;

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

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

/**
 * One ref that feeds several. Works the same in React 18, which knows no clean-up functions of refs.
 *
 * It stays the same function, and a ref that is another one in the next render is changed by itself. The page mostly
 * writes its own as `ref={(node) => …}`, which is new each time. That must not take the glass off the node and put it
 * back, or a menu that is just opening would lose its motion.
 */
export function useMergedRefs<T>(...refs: PossibleRef<T>[]): RefCallback<T> {
  const latest = useRef(refs);
  const node = useRef<T | null>(null);
  const given = useRef<Array<{ ref: PossibleRef<T>; back: (() => void) | undefined }>>([]);
  // Before any ref of this commit is called.
  useInsertionEffect(() => void (latest.current = refs));
  useIsoLayoutEffect(() => {
    const { current } = node;
    if (current === null) return;
    refs.forEach((ref, i) => {
      if (given.current[i]?.ref === ref) return;
      given.current[i]?.back?.();
      given.current[i] = { ref, back: assign(ref, current) };
    });
  });
  return useCallback((next: T | null) => {
    for (const { back } of given.current) back?.();
    node.current = next;
    given.current = next === null ? [] : latest.current.map((ref) => ({ ref, back: assign(ref, next) }));
  }, []);
}
