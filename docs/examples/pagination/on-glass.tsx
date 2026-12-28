import { useState } from "react";
import { GlassSurface, Pagination } from "@mulbit/react";

const pictures = [
  ["reef", "햇빛이 비치는 얕은 바다"],
  ["dawn", "새벽빛이 번진 하늘"],
  ["leaf", "연못에 비친 숲"],
  ["dusk", "노을이 지는 만"],
];

export default function OnGlass() {
  const [page, setPage] = useState(1);
  const [picture, alt] = pictures[page - 1]!;

  return (
    <div style={{ position: "relative", width: "min(100%, 520px)" }}>
      <img src={`./bg/${picture}.webp`} alt={alt} style={{ display: "block", width: "100%", height: 300, borderRadius: 28, objectFit: "cover" }} />
      <GlassSurface material="thick" shape="pill" style={{ position: "absolute", insetInline: 0, bottom: 16, width: 216, marginInline: "auto", padding: 6 }}>
        <Pagination count={pictures.length} page={page} onPageChange={setPage} aria-label="사진 넘기기" />
      </GlassSurface>
    </div>
  );
}
