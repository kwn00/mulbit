import { useState } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { SearchField } from "../../../src/components/search-field/index.ts";

const card = { display: "grid", gap: 16, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;

export default function Scene() {
  const [said, setSaid] = useState("");
  return (
    <div style={{ padding: 24, display: "grid", gap: 20, maxWidth: 440 }}>
      <SearchField variant="glass" placeholder="장소, 버스, 지하철, 주소 검색" onSubmit={setSaid} data-testid="glass" />
      <SearchField variant="glass" size="medium" defaultValue="을지로 카페" />
      <SearchField variant="glass" size="medium" defaultValue="을지로 카페" loading />
      <div style={card}>
        <SearchField placeholder="설정 검색" />
        <SearchField size="medium" defaultValue="알림" />
        <SearchField size="medium" defaultValue="알림" loading />
        <SearchField size="medium" defaultValue="알림" disabled />
        <SearchField label="파일 찾기" size="medium" placeholder="이름이나 내용" description="휴지통은 빼고 찾아요" />
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 20, borderRadius: 32 }}>
        <SearchField size="medium" placeholder="사람 검색" />
      </GlassSurface>
      <output data-testid="said">{said}</output>
    </div>
  );
}
