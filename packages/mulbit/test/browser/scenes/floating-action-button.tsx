import { useState } from "react";
import { FloatingActionButton } from "../../../src/components/floating-action-button/index.ts";
import { PlusIcon, SearchIcon } from "../../../src/icons.tsx";

const pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500zM14 7l3 3" />
  </svg>
);
const row = { display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" } as const;

export default function Scene() {
  const [extended, setExtended] = useState(true);
  return (
    <div style={{ padding: 32, display: "grid", gap: 24 }}>
      {(["brand", "neutral", "glass"] as const).map((tone) => (
        <div key={tone} style={row} data-row={tone}>
          <FloatingActionButton tone={tone} icon={pen} label="글쓰기" />
          <FloatingActionButton tone={tone} icon={pen} label="글쓰기" extended={false} />
          <FloatingActionButton tone={tone} icon={<PlusIcon />} aria-label="추가" />
          <FloatingActionButton tone={tone} icon={<SearchIcon />} label="이 근처 다시 검색" />
        </div>
      ))}
      <div style={row}>
        <FloatingActionButton disabled icon={pen} label="글쓰기" />
        <FloatingActionButton disabled tone="glass" icon={pen} label="글쓰기" />
      </div>
      <div style={{ position: "fixed", insetInlineEnd: 20, bottom: 20 }}>
        <FloatingActionButton id="live" icon={pen} label="글쓰기" extended={extended} onClick={() => setExtended(!extended)} />
      </div>
    </div>
  );
}
