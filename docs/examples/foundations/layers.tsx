import { ActionButton, GlassSurface, Text } from "@mulbit/react";

const layers = [
  { name: "토큰", note: "색, 글자, 간격의 값" },
  { name: "유리", note: "두께와 빛, 놓을 자리" },
  { name: "원칙", note: "상태, 접근성, 말투" },
  { name: "컴포넌트", note: "셋을 모아 만든 부품" },
];

export default function Layers() {
  return (
    <div style={{ position: "relative", width: "min(100%, 540px)", height: 344 }}>
      {layers.map(({ name, note }, i) => (
        <GlassSurface
          key={name}
          material="thick"
          elevation="floating"
          style={{ position: "absolute", top: i * 64, left: `${i * 11}%`, width: "67%", height: 152, padding: "11px 20px" }}
        >
          <Text as="p" weight="semibold" tone="onGlass">
            {name}
          </Text>
          <Text as="p" textStyle="t3" tone="onGlassMuted">
            {note}
          </Text>
          {name === "컴포넌트" && (
            <ActionButton size="medium" fullWidth style={{ marginTop: 28 }}>
              예약하기
            </ActionButton>
          )}
        </GlassSurface>
      ))}
    </div>
  );
}
