import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { HStack } from "../../../src/components/stack/index.ts";
import { Skeleton } from "../../../src/components/skeleton/index.ts";

const card = { background: "var(--mulbit-color-bg-layer-default)", padding: 20, borderRadius: 24, display: "grid", gap: 16, alignContent: "start" } as const;
const line = { fontSize: "var(--mulbit-font-size-t5)", lineHeight: "var(--mulbit-line-height-t5)" } as const;

const Row = () => (
  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
    <Skeleton width={48} height={48} radius="full" />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={line}>
        <Skeleton width="55%" />
      </div>
      <div style={{ fontSize: 13, lineHeight: "18px" }}>
        <Skeleton width="80%" />
      </div>
    </div>
  </div>
);

export default function Scene() {
  return (
    <div style={{ padding: 20, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
      <div style={card} aria-busy>
        <Skeleton height={140} radius="r4" />
        <Row />
        <Row />
        <Row />
      </div>
      <div style={card} aria-busy>
        <p style={{ ...line, margin: 0 }}>
          글이 있던 자리와 똑같은 높이를 차지해야 해요. 그래야 내용이 왔을 때 아무것도 움직이지 않아요. 세 줄이에요.
        </p>
        <p style={{ ...line, margin: 0 }}>
          <Skeleton />
          <Skeleton />
          <Skeleton width="60%" />
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(["r1", "r2", "r3", "r4", "r6", "full"] as const).map((radius) => (
            <Skeleton key={radius} width={56} height={56} radius={radius} />
          ))}
        </div>
        <HStack gap="x3">
          <Skeleton width={40} height={40} radius="full" />
          <Skeleton height={14} />
        </HStack>
      </div>
      <GlassSurface material="regular" elevation="floating" style={{ padding: 20, display: "grid", gap: 16, alignContent: "start" }}>
        <Skeleton height={140} radius="r4" />
        <Row />
        <Row />
      </GlassSurface>
    </div>
  );
}
