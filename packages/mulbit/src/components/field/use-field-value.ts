"use client";

import { type Ref, type RefObject, useEffect, useInsertionEffect, useRef, useState } from "react";
import { useMergedRefs } from "../../utils/refs.ts";

type Control = Element & { form?: HTMLFormElement | null };

/** The form an input is sent with. The inputs of a group are inside its element. */
const formOf = (control: Control | null) => control?.form ?? control?.querySelector("input")?.form;

/**
 * The value of an input: the one it is given, or else its own, which starts with `initial` and goes back
 * to it when the form around `control` is reset. The second is for changing its own.
 */
export function useFieldValue<Value>(
  given: Value | undefined,
  initial: Value,
  control: RefObject<Control | null>,
): [Value, (next: Value) => void] {
  const [own, setOwn] = useState(initial);
  const first = useRef(initial);
  // An action can give the form other values to start from. React resets it before all other effects.
  useInsertionEffect(() => void (first.current = initial));
  const controlled = given !== undefined;
  useEffect(() => {
    const page = control.current?.getRootNode();
    if (controlled || !page) return;
    const reset = (event: Event) => {
      if (!event.defaultPrevented && event.target === formOf(control.current)) setOwn(first.current);
    };
    page.addEventListener("reset", reset);
    return () => page.removeEventListener("reset", reset);
  }, [controlled, control]);
  return [controlled ? given : own, setOwn];
}

/**
 * Keeps what a form sends the same as what is seen when it is reset. The browser then puts every checkbox and
 * radio back to its `checked` attribute, which React writes only once. `control` is the input or a group of them.
 */
export function useKeptChecks(control: RefObject<Control | null>, value: unknown): void {
  useEffect(() => {
    const node = control.current;
    const inputs = node?.matches("input") ? [node as HTMLInputElement] : node?.querySelectorAll<HTMLInputElement>("[type=checkbox],[type=radio]");
    for (const input of inputs ?? []) input.defaultChecked = input.checked;
  }, [control, value]);
}

interface CheckedProps<Details> {
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  onCheckedChange?: ((checked: boolean, details: Details) => void) | undefined;
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * Outside a row of its own nothing holds the hidden input, and it would make a page longer that only scrolls in a part of
 * its own. Without a size it does not. Base UI gives it one as soon as the browser has to point at it.
 */
const flat = (node: HTMLInputElement | null) => void (node && Object.assign(node.style, { width: 0, height: 0 }));

/** The same for a control that is on or off: gives back the props that take the place of these. */
export function useChecked<Details extends { isCanceled: boolean }>({
  checked, defaultChecked = false, onCheckedChange, inputRef,
}: CheckedProps<Details>) {
  const input = useRef<HTMLInputElement>(null);
  const [on, setOn] = useFieldValue(checked, defaultChecked, input);
  useKeptChecks(input, on);
  return {
    checked: on,
    onCheckedChange(next: boolean, details: Details) {
      onCheckedChange?.(next, details);
      if (!details.isCanceled) setOn(next);
    },
    inputRef: useMergedRefs(input, inputRef, flat),
  };
}

/** Empties an input the way its reader would, so that everybody who listens to it hears of it. */
export function emptyInput(node: HTMLInputElement | HTMLTextAreaElement): void {
  // React puts a `value` of its own on the element. The one that changes the text is on its prototype.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), "value")?.set?.call(node, "");
  node.dispatchEvent(new Event("input", { bubbles: true }));
}
