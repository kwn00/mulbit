"use client";

import { type KeyboardEvent, useCallback, useRef } from "react";

const LEADS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
/** What is typed with two keys is written as two. */
const VOWELS = "ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ".split(" ");
const TAILS = " ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");
/** The letters by themselves, from ㄱ on. Some keyboards join two that are typed one after the other, as ㅂ and ㅅ to ㅄ. */
const LETTERS = [..."ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄸ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅃ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" "), ...VOWELS];

function each(text: string, syllable: (lead: string, vowel: string, tail: string) => string): string {
  // File names from a Mac have their syllables taken apart, in letters that no keyboard sends.
  return text.normalize("NFC").replace(/[가-힣ㄱ-ㅣ]|\s+/g, (part) => {
    const letter = LETTERS[part.charCodeAt(0) - 0x3131];
    if (letter) return letter;
    const code = part.charCodeAt(0) - 0xac00;
    if (code < 0) return "";
    return syllable(LEADS[Math.floor(code / 588)]!, VOWELS[Math.floor((code % 588) / 28)]!, TAILS[code % 28]!);
  });
}

/** The initial consonants: "ㅂㅈ" of "복제", "ㅃㄹㅅㅎ" of "빠른 실행". What is not Korean stays as it is. */
export const initialsOf = (text: string): string => each(text, (lead) => lead);

/** The keys that write it: "ㅂㅗㄱㅈㅔ" for "복제". */
export const keysOf = (text: string): string => each(text, (...parts) => parts.join(""));

/** Whether a label begins with what was typed, be it initial consonants or the word itself, key by key. */
export function beginsWith(label: string, typed: string): boolean {
  const keys = keysOf(typed);
  return keys !== "" && (initialsOf(label).startsWith(keys) || keysOf(label).startsWith(keys));
}

/** What is drawn in front of a name, and in it. An avatar may have letters of its own. */
const DRAWN = '[aria-hidden="true"],[role="img"]';
const EMOJI = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d\ufe0f\s]+/u;

/** A label from its first letter on, without an emoji before it. */
export const lettersOf = (label: string): string => label.replace(EMOJI, "");

/** What a row is called, without its icon and without what stands under its label or after it. */
function nameOf(row: Element): string {
  const read = (node: Node): string => {
    if (node.nodeType === 3) return node.nodeValue ?? "";
    return node.nodeType !== 1 || (node as Element).matches(DRAWN) ? "" : Array.from(node.childNodes, read).join("");
  };
  return row.getAttribute("data-label") ?? lettersOf(read(row.querySelector(".mulbit-select__itemLabel,.mulbit-menu__label") ?? row));
}

/** How long a search goes on after a key, in ms. As long as Base UI's. */
const RESET = 750;
const ITEMS = ':is([role^="menuitem"],[role="option"]):not([data-disabled],[aria-disabled="true"])';
const FIELDS = "input,textarea,select,[contenteditable]";

/**
 * Finds the rows of a menu or a list by the letters of a Korean keyboard. In a popup it sends single letters
 * ("ㅂ"), which Base UI looks for at the start of "복제" and does not find. Latin letters are left to Base UI.
 *
 * The handler goes on the popup as `onKeyDownCapture`, before the rows get to see the key: a space within a
 * search belongs to it and must not press the row. Moving the focus is enough, the highlight follows it. A row
 * that is to be found by other words than its own has them in `data-label`.
 */
export function useKoreanTypeahead(): (event: KeyboardEvent<HTMLElement>) => void {
  const search = useRef({ typed: "", from: -1, time: 0, again: false });
  return useCallback((event) => {
    const popup = event.currentTarget;
    const target = event.target as Element;
    // Keys of a menu inside this one come by here as well, as React sees it inside.
    if (event.key.length !== 1 || !popup.contains(target) || target.closest(FIELDS) || event.nativeEvent.isComposing) return;
    const now = search.current;
    const shortcut = event.ctrlKey || event.metaKey || event.altKey;
    if (shortcut || event.timeStamp - now.time > RESET) now.typed = "";
    now.time = event.timeStamp;
    if (event.key === " " && now.typed) return event.preventDefault();
    if (shortcut || !/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(event.key)) return void (now.typed = "");
    const items = Array.from(popup.querySelectorAll<HTMLElement>(ITEMS));
    const current = items.indexOf((popup.getRootNode() as Document | ShadowRoot).activeElement as HTMLElement);
    const find = (typed: string, from: number) => [...items.slice(from + 1), ...items.slice(0, from + 1)].find((item) => beginsWith(nameOf(item), typed));
    if (!now.typed) now.from = current;
    const same = now.typed !== "" && [...now.typed].every((letter) => letter === event.key);
    let typed = now.typed + event.key;
    // The same letter again may be the next one of a word, as "ㄱㄱ" is for "경기". Where it is not, it goes on to the
    // next row that begins with it, and so does every one after that.
    let next = same && now.again ? undefined : find(typed, now.from);
    now.again = same && !next;
    if (now.again) {
      typed = event.key;
      now.from = current;
      next = find(typed, current);
    }
    now.typed = typed;
    next?.focus();
  }, []);
}
