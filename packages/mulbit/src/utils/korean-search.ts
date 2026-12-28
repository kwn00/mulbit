import { initialsOf, keysOf } from "./korean-typeahead.ts";

/** As it is compared: without capitals and accents. Syllables that a Mac has taken apart are put together again. */
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

/** A name as it is written key by key, and by its initial consonants, and where in these each letter begins. */
interface Spelling {
  ways: ReadonlyArray<readonly [text: string, starts: readonly number[]]>;
}

/** Taking names apart is the slow part of a search, and the same names are looked through with every key. */
const spellings = new Map<string, Spelling>();
const MOST = 20_000;

function spell(name: string): Spelling {
  const known = spellings.get(name);
  if (known) return known;
  const letters = [...plain(name)];
  const ways = [keysOf, initialsOf].map((write) => {
    let text = "";
    const starts: number[] = [];
    for (const letter of letters) {
      const part = write(letter);
      if (part) starts.push(text.length);
      text += part;
    }
    return [text, starts] as const;
  });
  // What is searched on a server brings ever new names along.
  if (spellings.size >= MOST) spellings.clear();
  const spelling = { ways };
  spellings.set(name, spelling);
  return spelling;
}

/**
 * Whether something with these names is meant by what was typed. A name is found from the beginning of any of its
 * letters on: "강남", "ㄱㄴ" and what is there while the second syllable is still being written ("강나") all find
 * "서울 강남". Spaces do not count. The words may come in any order and from different names: "강남 서울" finds it as
 * well, and "제주 airport" an airport that is also known by its English name.
 */
export function isMeant(names: readonly string[], typed: string): boolean {
  const query = plain(typed).trim();
  if (!query) return true;
  const found = (words: string) => {
    const keys = keysOf(words);
    return names.some((name) => spell(name).ways.some(([text, starts]) => starts.some((at) => text.startsWith(keys, at))));
  };
  return found(query) || (/\s/.test(query) && query.split(/\s+/).every(found));
}
