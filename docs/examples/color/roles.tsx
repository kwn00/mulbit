import { Badge, Card, CardBody, CardHeader, ProgressBar, Text } from "@mulbit/react";

const roles = [
  ["color.bg.layer-basement", "가장 아래의 바닥"],
  ["color.bg.layer-default", "내용이 놓이는 면"],
  ["color.fg.neutral", "제목과 본문"],
  ["color.fg.neutral-muted", "설명"],
  ["color.bg.brand-solid", "눈에 띄어야 하는 면"],
  ["color.bg.positive-weak", "좋은 소식의 옅은 면"],
];

export default function Roles() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "center", gap: 32, width: "min(100%, 680px)" }}>
      <Card>
        <CardHeader title="수영 강습" description="화요일과 목요일, 저녁 8시" trailing={<Badge tone="positive">자리 있음</Badge>} />
        <CardBody>물에 뜨는 것부터 천천히 시작해요.</CardBody>
        <ProgressBar label="신청한 사람" value={8} max={12} showValue />
      </Card>
      <ul style={{ display: "grid", gap: 14, margin: 0, padding: 0, listStyle: "none" }}>
        {roles.map(([token, use]) => (
          <li key={token} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                flex: "none",
                width: 28,
                height: 28,
                borderRadius: "var(--mulbit-radius-full)",
                background: `var(--mulbit-${token!.replaceAll(".", "-")})`,
                boxShadow: "inset 0 0 0 1px var(--mulbit-color-stroke-neutral-weak)",
              }}
            />
            <span style={{ display: "grid" }}>
              <Text textStyle="t4" weight="medium">
                {use}
              </Text>
              <Text textStyle="t2" tone="neutralMuted" style={{ fontFamily: "var(--mulbit-font-family-mono)" }}>
                {token}
              </Text>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
