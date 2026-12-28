import { expect, it } from "vitest";
import { isMeant } from "../../src/utils/korean-search.ts";

const finds = (label: string, ...typed: string[]) => {
  for (const each of typed) expect(isMeant([label], each), `"${each}" in "${label}"`).toBe(true);
};
const misses = (label: string, ...typed: string[]) => {
  for (const each of typed) expect(isMeant([label], each), `"${each}" in "${label}"`).toBe(false);
};

it("finds a word at every key on the way to it", () => {
  // As a Korean keyboard shows them, with the letter that will go to the next syllable at the end of this one.
  finds("서귀포", "ㅅ", "서", "석", "서구", "서귀", "서귚", "서귀포");
  finds("과천", "ㄱ", "고", "과", "괓", "과처", "과천");
  misses("서귀포", "서울", "서기", "귀서", "ㅓ");
});

it("finds what is in the middle, by whole syllables and not by parts of them", () => {
  finds("서울 강남구", "강남", "강나", "ㄱㄴㄱ", "남구");
  misses("서울 강남구", "ㅏㅇ", "울가강");
});

it("finds by initial consonants, with and without the spaces", () => {
  finds("빠른 실행", "ㅃㄹ", "ㅅㅎ", "ㅃㄹㅅㅎ", "빠른실행", "빠른 실");
  misses("빠른 실행", "ㅂㄹ");
});

it("takes two consonants that the keyboard has joined for the two they are", () => {
  finds("부산", "ㅄ");
  finds("강서구", "ㄳ", "ㄳㄱ");
  finds("경상북도", "ㄳㅂㄷ");
  finds("남제주", "ㄴㅈ", "ㄵ");
  finds("과천", "ㄱㅘ");
});

it("takes the words in any order, and from any of the names", () => {
  finds("서울 강남구", "강남 서울", "ㄱㄴ 서울", " 서울 ");
  expect(isMeant(["제주국제공항", "Jeju Airport", "CJU"], "제주 airport")).toBe(true);
  expect(isMeant(["제주국제공항", "Jeju Airport", "CJU"], "cju")).toBe(true);
  expect(isMeant(["제주국제공항"], "제주 김포")).toBe(false);
});

it("does not care for capitals and accents, nor for syllables that are taken apart", () => {
  finds("São Paulo", "sao", "PAULO", "são p");
  finds("서울".normalize("NFD"), "서울", "ㅅㅇ");
  finds("서울", "서울".normalize("NFD"));
});

it("finds everything as long as nothing is typed", () => {
  finds("서울", "", "  ");
});
