import { Text } from "@mulbit/react";

const weights = [
  ["regular", 400, "본문과 설명"],
  ["medium", 500, "작은 글자를 조금 또렷하게"],
  ["semibold", 600, "버튼, 라벨, 카드 제목"],
  ["bold", 700, "화면과 구역의 제목"],
] as const;

export default function Weights() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "28px 40px", width: "min(100%, 500px)" }}>
      {weights.map(([weight, value, use]) => (
        <div key={weight} style={{ display: "grid", gap: 2 }}>
          <Text textStyle="t9" weight={weight}>
            물결이 잔잔해요
          </Text>
          <Text textStyle="t3" tone="neutralMuted">
            {weight} {value} · {use}
          </Text>
        </div>
      ))}
    </div>
  );
}
