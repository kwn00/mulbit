import type { ReactNode } from "react";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlProps } from "../../../src/components/segmented-control/index.ts";

const List = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01" />
  </svg>
);
const Grid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
    <path d="M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z" />
  </svg>
);

function Period(props: SegmentedControlProps & { words?: string[] }) {
  const { words = ["일간", "주간", "월간"], ...rest } = props;
  return (
    <SegmentedControl defaultValue={words[1]} aria-label="기간" {...rest}>
      {words.map((word) => (
        <SegmentedControlItem key={word} value={word}>
          {word}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
const Row = ({ children }: { children: ReactNode }) => (
  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>{children}</div>
);

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 1fr)" }}>
      <Row>
        <Period variant="glass" />
        <Period variant="glass" size="small" />
      </Row>
      <Row>
        <SegmentedControl defaultValue="grid" aria-label="보기" variant="glass">
          <SegmentedControlItem value="list" icon={<List />}>
            목록
          </SegmentedControlItem>
          <SegmentedControlItem value="grid" icon={<Grid />}>
            앨범
          </SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl defaultValue="list" aria-label="보기" variant="glass">
          <SegmentedControlItem value="list" icon={<List />} aria-label="목록" />
          <SegmentedControlItem value="grid" icon={<Grid />} aria-label="앨범" />
        </SegmentedControl>
      </Row>
      <div style={{ background: "var(--mulbit-color-bg-layer-default)", padding: 20, borderRadius: 20, display: "grid", gap: 16, maxWidth: 480, justifyItems: "start" }}>
        <Period />
        <Period size="small" />
        <Period fullWidth words={["전체", "받은 후기", "보낸 후기", "숨긴 후기"]} />
        <Period disabled />
      </div>
      <GlassSurface material="thick" style={{ padding: 20, borderRadius: 28, maxWidth: 480 }}>
        <Period fullWidth words={["가까운 동네에서만", "조금 떨어진 동네까지", "모든 동네에서 전부"]} />
      </GlassSurface>
    </div>
  );
}
