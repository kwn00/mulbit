import { ActionButton, Card, Text, ToggleButton } from "@mulbit/react";

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", height: 44 } as const;

export default function Preview() {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 24, width: "100%" }}>
      <Card style={{ flex: "0 1 264px", gap: 12 }}>
        <div style={row}>
          <Text textStyle="t4">기본</Text>
          <ActionButton variant="neutralWeak">담기</ActionButton>
        </div>
        <div style={row}>
          <Text textStyle="t4">선택됨</Text>
          <ToggleButton defaultPressed>담음</ToggleButton>
        </div>
        <div style={row}>
          <Text textStyle="t4">불러오는 중</Text>
          <ActionButton variant="neutralWeak" loading>
            담기
          </ActionButton>
        </div>
        <div style={row}>
          <Text textStyle="t4">사용할 수 없음</Text>
          <ActionButton variant="neutralWeak" disabled>
            품절
          </ActionButton>
        </div>
      </Card>
      <div style={{ flexShrink: 0, display: "grid", gap: 12, alignContent: "center", justifyItems: "center" }}>
        <ActionButton variant="glass">담기</ActionButton>
        <ToggleButton variant="glass" defaultPressed>
          담음
        </ToggleButton>
        <ActionButton variant="glass" loading>
          담기
        </ActionButton>
        <ActionButton variant="glass" disabled>
          품절
        </ActionButton>
      </div>
    </div>
  );
}
