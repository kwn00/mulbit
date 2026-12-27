import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { ProgressBar } from "../../../src/components/progress-bar/index.ts";

const box = { padding: 20, display: "grid", gap: 20, alignContent: "start" } as const;

const Bars = () => (
  <>
    <ProgressBar value={64} label="사진 올리는 중" showValue />
    <ProgressBar value={3} max={12} label="남은 단계" showValue format={{ style: "decimal" }} tone="neutral" />
    <ProgressBar label="불러오는 중" />
    <ProgressBar tone="neutral" />
    <ProgressBar value={40} size="small" />
    <ProgressBar value={40} size="small" tone="neutral" />
    <ProgressBar size="small" />
    <div style={{ display: "grid", gap: 8 }}>
      {[0, 1, 2, 4, 8, 97, 100].map((value) => (
        <ProgressBar key={value} value={value} aria-label={`${value}`} />
      ))}
    </div>
    <ProgressBar value={100} label="아주 긴 이름을 가진 파일을 보관함에 올리는 중이에요 잠시만 기다려 주세요" showValue />
  </>
);

export default function Scene() {
  return (
    <div style={{ padding: 20, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
      <div style={{ ...box, background: "var(--mulbit-color-bg-layer-default)", borderRadius: 24 }}>
        <Bars />
      </div>
      <GlassSurface material="regular" elevation="floating" style={box}>
        <Bars />
      </GlassSurface>
    </div>
  );
}
