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

/** What `attach` has done to an element. */
interface Hold {
  node: unknown;
  attach: unknown;
  /** The ref has just been taken off, maybe only for this moment. */
  loose: boolean;
  end(): void;
}

/**
 * A ref that calls `attach` with the element, and what that returns once the element is gone, or once `attach` is
 * another function. Between renders it has to stay the same one, as with `useCallback`.
 *
 * React takes a ref off and puts it back at once whenever a function that calls it is another one, as with every render
 * in which the element in `render` has an inline ref. Then all stays as it is: a mark that travels goes on, and so does a
 * drag. It ends a moment later if the element does not come back.
 */
export function useAttached<T>(attach: (node: T) => (() => void) | void): RefCallback<T> {
  const held = useRef<Hold>(undefined);
  return useCallback(
    (node: T | null) => {
      const was = held.current;
      if (was && node === null) {
        was.loose = true;
        queueMicrotask(() => was.loose && was.end());
        return;
      }
      if (was?.node === node && was?.attach === attach) return void (was.loose = false);
      was?.end();
      if (node === null) return;
      const detach = attach(node);
      const now: Hold = {
        node,
        attach,
        loose: false,
        end() {
          now.loose = false;
          if (held.current === now) held.current = undefined;
          detach?.();
        },
      };
      held.current = now;
    },
    [attach],
  );
}
