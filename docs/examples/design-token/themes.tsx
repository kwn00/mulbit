import { ActionButton, Badge, Card, CardBody, CardFooter, CardHeader, Text } from "@mulbit/react";

function Trip() {
  return (
    <Card>
      <CardHeader title="바다 산책" description="6월 14일 토요일" trailing={<Badge tone="positive">확정</Badge>} />
      <CardBody>
        <Text textStyle="t4" tone="neutralMuted">
          아침 여섯 시에 등대 앞에서 만나요. 바람이 불 수 있으니 겉옷을 챙겨 주세요.
        </Text>
      </CardBody>
      <CardFooter>
        <ActionButton size="small">길 찾기</ActionButton>
        <ActionButton size="small" variant="neutralWeak">
          일정 바꾸기
        </ActionButton>
      </CardFooter>
    </Card>
  );
}

export default function Themes() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 16, width: "100%" }}>
      {(["light", "dark"] as const).map((theme) => (
        <div
          key={theme}
          data-mulbit-theme={theme}
          style={{ padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-basement)" }}
        >
          <Trip />
        </div>
      ))}
    </div>
  );
}
