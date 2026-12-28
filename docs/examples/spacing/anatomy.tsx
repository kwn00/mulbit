import { type CSSProperties, Fragment } from "react";
import { HStack, Text, VStack } from "@mulbit/react";

// 여백이 드러나도록 바탕에 색을 칠하고, 내용만 흰 면으로 덮습니다.
const room: CSSProperties = { background: "var(--mulbit-color-bg-brand-weak-pressed)" };
const content: CSSProperties = { background: "var(--mulbit-color-bg-layer-default)" };

const steps = [
  ["x5", 20, "카드 안쪽"],
  ["x4", 16, "내용과 내용"],
  ["x3", 12, "그림과 글"],
  ["x2", 8, "버튼과 버튼"],
  ["x1", 4, "제목과 설명"],
] as const;

const Boat = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="var(--mulbit-color-fg-brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v11M12 4l6 7.500h-6M3.500 14h17l-2.500 5.500h-12z" />
  </svg>
);

export default function Anatomy() {
  return (
    <HStack gap="x12" justify="center" wrap style={{ rowGap: 28 }}>
      <VStack gap="x4" style={{ ...room, width: 280, padding: 20, borderRadius: "var(--mulbit-radius-r6)" }}>
        <HStack gap="x3">
          <div style={{ ...content, display: "grid", placeItems: "center", width: 52, height: 52, borderRadius: "var(--mulbit-radius-r3)" }}>
            <Boat />
          </div>
          <VStack gap="x1" style={{ flex: 1 }}>
            <Text weight="semibold" style={content}>
              섬으로 가는 배
            </Text>
            <Text textStyle="t4" tone="neutralMuted" style={content}>
              오전 9시 출발
            </Text>
          </VStack>
        </HStack>
        <Text textStyle="t4" style={content}>
          배는 20분 전에 떠날 준비를 마쳐요. 조금 일찍 도착해 주세요.
        </Text>
        <HStack gap="x2">
          {["표 보기", "취소"].map((label) => (
            <Text key={label} textStyle="t4" weight="semibold" align="center" style={{ ...content, flex: 1, padding: "8px 0", borderRadius: 99 }}>
              {label}
            </Text>
          ))}
        </HStack>
      </VStack>
      <div style={{ display: "grid", gridTemplateColumns: "20px auto auto", alignItems: "center", gap: "12px 14px" }}>
        {steps.map(([step, size, use]) => (
          <Fragment key={step}>
            <span style={{ ...room, width: size, height: 20, borderRadius: 3 }} />
            <Text textStyle="t4" weight="medium">
              {step} · {size}px
            </Text>
            <Text textStyle="t4" tone="neutralMuted">
              {use}
            </Text>
          </Fragment>
        ))}
      </div>
    </HStack>
  );
}
