import { Card, CardHeader } from "@mulbit/react";

export default function DoRole() {
  return (
    <div data-mulbit-theme="dark" style={{ width: "min(100%, 280px)" }}>
      <Card>
        <CardHeader
          title={<span style={{ color: "var(--mulbit-color-fg-neutral)" }}>저녁 산책</span>}
          description="해 지기 한 시간 전에 출발해요."
        />
      </Card>
    </div>
  );
}
