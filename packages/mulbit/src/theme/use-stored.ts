"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Something the reader has chosen that is remembered: how it is read from what was stored, and put on the page. */
export interface Choice<Value extends string | number> {
  /** `undefined` for what is not one of its values. */
  parse(text: string): Value | undefined;
  apply(value: Value): void;
}

const listeners = new Set<() => void>();
/** What could not be stored. The choice then lasts as long as the page. */
const kept = new Map<string, string>();

function read<Value extends string | number>({ parse }: Choice<Value>, key: string, fallback: Value): Value {
  let text = kept.get(key);
  try {
    text ??= localStorage.getItem(key) ?? undefined;
  } catch {
    // Storage is switched off.
  }
  return (text === undefined ? undefined : parse(text)) ?? fallback;
}

/** A choice that is kept in `localStorage`, the same in all tabs. `fallback` is what it is on the server too. */
export function useStored<Value extends string | number>(choice: Choice<Value>, storageKey: string, fallback: Value): [Value, (next: Value) => void] {
  const follow = useCallback(
    (listener: () => void) => {
      // Another tab has chosen. Without a key, everything stored was deleted.
      const stored = ({ key }: StorageEvent) => {
        if (key !== null && key !== storageKey) return;
        kept.delete(storageKey);
        choice.apply(read(choice, storageKey, fallback));
        listener();
      };
      listeners.add(listener);
      window.addEventListener("storage", stored);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", stored);
      };
    },
    [choice, storageKey, fallback],
  );
  const value = useSyncExternalStore(
    follow,
    () => read(choice, storageKey, fallback),
    () => fallback,
  );
  const choose = useCallback(
    (next: Value) => {
      try {
        localStorage.setItem(storageKey, String(next));
        kept.delete(storageKey);
      } catch {
        kept.set(storageKey, String(next));
      }
      choice.apply(next);
      listeners.forEach((listener) => listener());
    },
    [choice, storageKey],
  );
  return [value, choose];
}
