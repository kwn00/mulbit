import { ActionButton, Card, CardBody, CardHeader, ProgressCircle } from "@mulbit/react";

export default function DontCover() {
  return (
    <Card aria-busy style={{ width: "min(100%, 260px)", overflow: "hidden" }}>
      <CardHeader title="이번 주 걸음" trailing={<ActionButton size="xsmall" variant="neutralWeak">기록</ActionButton>} />
      <CardBody style={{ height: 80 }} />
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "var(--mulbit-material-dim)" }}>
        <ProgressCircle style={{ color: "var(--mulbit-color-fg-on-media)" }} tone="inherit" />
      </div>
    </Card>
  );
}
