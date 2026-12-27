import type { ReactNode } from "react";

/** Loud on purpose: glass shows best what it does over hard edges and strong colours. */
const ART: Record<string, ReactNode> = {
  sun: (
    <>
      <path fill="#ff5a3c" d="M0 0h100v100H0z" />
      <circle cx="50" cy="58" r="34" fill="#ffd23f" />
      <path fill="#ff5a3c" d="M0 62h100v5H0zM0 72h100v6H0zM0 83h100v17H0z" />
      <path fill="#1a2a80" d="M0 88h100v12H0z" />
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
      <circle cx="25" cy="25" r="11" fill="#fff3df" />
    </>
  ),
  word: (
    <>
      <path fill="#ff9ccd" d="M0 0h100v100H0z" />
      <text x="50" y="80" textAnchor="middle" fontSize="88" fontWeight="800" fill="#e01e37" stroke="#14161c" strokeWidth="3">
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
      <circle cx="50" cy="50" r="22" fill="#ff5a3c" />
    </>
  ),
  rays: (
    <>
      <path fill="#ff7a1a" d="M0 0h100v100H0z" />
      <path fill="#fff0c9" d="M50 100L-10 60v-30zM50 100L-6-10h22zM50 100L34-10h20zM50 100L74-10h22zM50 100L110 14v28zM50 100l60-32v20z" />
      <circle cx="50" cy="100" r="26" fill="#d1123f" />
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
  { art: "sun", title: "여름의 끝", by: "주황 소년단" },
  { art: "rings", title: "파문", by: "물빛 오케스트라" },
  { art: "petals", title: "꽃길만", by: "윤슬" },
  { art: "stripes", title: "공사 중", by: "안전제일" },
  { art: "word", title: "물", by: "한 글자" },
  { art: "blocks", title: "네모난 마음", by: "도형" },
  { art: "waves", title: "밤바다", by: "여수행" },
  { art: "checks", title: "체크메이트", by: "보라" },
  { art: "rays", title: "해 뜨는 쪽", by: "동쪽 하늘" },
] as const;
