import { useState } from "react";
import { ActionButton, HStack, Switch, Text, VStack } from "@mulbit/react";

// 가로가 시간, 세로가 움직인 정도입니다.
const easings = [
  { name: "standard", use: "색과 제자리에서의 변화", curve: "M0 50C15 50 10 0 50 0" },
  { name: "enter", use: "나타날 때", curve: "M0 50C0 50 7.5 0 50 0" },
  { name: "exit", use: "사라질 때", curve: "M0 50C20 50 50 0 50 0" },
  { name: "liquid", use: "누름과 자리 옮김", curve: "M0 50L1 48 2 43 6.5 14 8.500 3 10-1 12-5 13-5.400 15-4 19 .3 22 1.300 29 .1 33 0H50" },
  { name: "settle", use: "멀리 가거나 크게 바뀌는 유리", curve: "M0 50L2 47.6 4 42 6 34.8 8 27.4 10 20.3 12.5 12.9 15 7.1 17.5 3 20 .4 22.5-1.100 25-1.800 27.5-1.900 30-1.800 35-1 40-.400 45-.100 50 0" },
  { name: "linear", use: "끝없이 도는 것", curve: "M0 50L50 0" },
];

export default function Easings() {
  const [there, setThere] = useState(false);
  const [slow, setSlow] = useState(false);

  return (
    <VStack gap="x5" style={{ width: "min(100%, 560px)" }}>
      {easings.map(({ name, use, curve }) => (
        <HStack key={name} gap="x5">
          <svg viewBox="-2 -8 54 60" width="54" height="60" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden style={{ flex: "none" }}>
            <path d="M0 0H50M0 50H50" stroke="var(--mulbit-color-stroke-neutral-weak)" strokeWidth="1" />
            <path d={curve} stroke="var(--mulbit-color-fg-brand)" />
          </svg>
          <div style={{ flex: 1, minWidth: 0 }}>
            <HStack gap="x2" wrap style={{ rowGap: 0 }}>
              <Text textStyle="t4" weight="semibold">
                {name}
              </Text>
              <Text textStyle="t3" tone="neutralMuted">
                {use}
              </Text>
            </HStack>
            <div style={{ marginTop: 6, borderRadius: 99, background: "var(--mulbit-color-bg-neutral-weak)" }}>
              <div
                style={{
                  width: "calc(88% - 24px)",
                  transform: there ? "translateX(100%)" : "none",
                  transition: `transform ${slow ? "2s" : "var(--mulbit-duration-d10)"} var(--mulbit-easing-${name})`,
                }}
              >
                <div style={{ width: 24, height: 24, borderRadius: 99, background: "var(--mulbit-color-bg-brand-solid)" }} />
              </div>
            </div>
          </div>
        </HStack>
      ))}
      <HStack gap="x5" justify="center">
        <ActionButton onClick={() => setThere(!there)}>{there ? "되돌리기" : "움직이기"}</ActionButton>
        <Switch label="천천히 보기" checked={slow} onCheckedChange={setSlow} />
      </HStack>
    </VStack>
  );
}
