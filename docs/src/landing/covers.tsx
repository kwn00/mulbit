import type { ReactNode } from "react";

/** Loud on purpose: glass shows best what it does over hard edges and strong colours. */
const ART: Record<string, ReactNode> = {
  melon: (
    <>
      <path fill="#16c2b0" d="M0 0h100v100H0z" />
      <path fill="#0b7a3e" d="M6 34h88a44 44 0 0 1-88 0z" />
      <path fill="#eafbd0" d="M12 34h76a38 38 0 0 1-76 0z" />
      <path fill="#ff4f79" d="M17 34h66a33 33 0 0 1-66 0z" />
      <path fill="#14161c" d="M32 42q4 4 0 9-4-5 0-9zM50 42q4 4 0 9-4-5 0-9zM68 42q4 4 0 9-4-5 0-9zM41 53q4 4 0 9-4-5 0-9zM59 53q4 4 0 9-4-5 0-9z" />
    </>
  ),
  rings: (
    <>
      <path fill="#1d3bff" d="M0 0h100v100H0z" />
      {[46, 36, 26, 16, 6].map((r, i) => (
        <circle key={r} cx="50" cy="50" r={r} fill={["#ff7ab6", "#1d3bff", "#ffe14a", "#1d3bff", "#ff7ab6"][i]} />
      ))}
    </>
  ),
  stripes: (
    <>
      <path fill="#ffcf24" d="M0 0h100v100H0z" />
      <path stroke="#14161c" strokeWidth="13" d="M-10 30L30-10M-10 66L66-10M-10 102L102-10M12 112L112 12M48 112l64-64M84 112l28-28" />
    </>
  ),
  petals: (
    <>
      <path fill="#0b7a5c" d="M0 0h100v100H0z" />
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <ellipse key={turn} cx="50" cy="27" rx="13" ry="24" fill={turn % 120 ? "#ff8fc4" : "#ff4d6d"} transform={`rotate(${turn} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="12" fill="#ffe14a" />
    </>
  ),
  blocks: (
    <>
      <path fill="#fff3df" d="M0 0h100v100H0z" />
      <path fill="#e6323c" d="M0 0h50v50H0z" />
      <path fill="#1746d1" d="M50 50h50a50 50 0 0 1-50 50z" />
      <path fill="#ffb81c" d="M50 0h50v50A50 50 0 0 1 50 0z" />
      <circle cx="25" cy="75" r="19" fill="#14161c" />
      <path fill="#fff3df" d="M25 12l13 24H12z" />
    </>
  ),
  word: (
    <>
      <path fill="#ff9ccd" d="M0 0h100v100H0z" />
      <text x="50" y="79" textAnchor="middle" fontSize="82" fontWeight="700" fill="#2438ff">
        물
      </text>
    </>
  ),
  waves: (
    <>
      <path fill="#0a1a4f" d="M0 0h100v100H0z" />
      <circle cx="70" cy="28" r="15" fill="#fff0c9" />
      {["#2f6bff", "#19b7d8", "#7af0d6"].map((fill, i) => (
        <path key={fill} fill={fill} d={`M0 ${48 + i * 17}q12.500-13 25 0t25 0 25 0 25 0V100H0z`} />
      ))}
    </>
  ),
  checks: (
    <>
      <path fill="#7a2bf0" d="M0 0h100v100H0z" />
      <path fill="#c8ff3d" d="M0 0h25v25H0zM50 0h25v25H50zM25 25h25v25H25zM75 25h25v25H75zM0 50h25v25H0zM50 50h25v25H50zM25 75h25v25H25zM75 75h25v25H75z" />
      <path fill="#ff8fc4" stroke="#14161c" strokeWidth="4" strokeLinejoin="round" d="M50 27l23 23-23 23-23-23z" />
    </>
  ),
  peaks: (
    <>
      <path fill="#ffd9ec" d="M0 0h100v100H0z" />
      <path fill="#7a5cff" d="M-8 100L30 26l38 74z" />
      <path fill="#fff" d="M30 26L19.700 46l6-3 4.300 5 5-5 5.300 3z" />
      <path fill="#00a88f" d="M28 100l38-58 42 58z" />
      <path fill="#fff" d="M66 42L56.500 56.500l6-1.500 4 5 4-5 6 2z" />
      <path fill="#0b4f45" d="M0 84q25-10 50 0t50 0v16H0z" />
    </>
  ),
};

export type CoverName = keyof typeof ART;
export const Cover = ({ name }: { name: string }) => (
  <svg className="cover" viewBox="0 0 100 100" aria-hidden>
    {ART[name]}
  </svg>
);

export const ALBUMS = [
  { art: "melon", title: "여름의 끝", by: "수박 소년단" },
  { art: "rings", title: "파문", by: "물빛 오케스트라" },
  { art: "petals", title: "꽃길만", by: "윤슬" },
  { art: "stripes", title: "공사 중", by: "안전제일" },
  { art: "word", title: "물", by: "한 글자" },
  { art: "blocks", title: "네모난 마음", by: "도형" },
  { art: "waves", title: "밤바다", by: "여수행" },
  { art: "checks", title: "체크메이트", by: "보라" },
  { art: "peaks", title: "산 너머", by: "메아리" },
] as const;
