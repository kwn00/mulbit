import { Card, HStack, Icon, Text } from "@mulbit/react";

const check = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.2l2.8 2.8L16 9.5";
const clock = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2";
const alert = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5v5M12 16.2h.01";
const states = [
  ["positive", check, "사진 48장을 올렸어요"],
  ["neutralMuted", clock, "영상 두 개가 기다리고 있어요"],
  ["critical", alert, "한 장은 너무 커서 올리지 못했어요"],
] as const;

export default function Color() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      {states.map(([tone, d, line]) => (
        <HStack key={tone} gap="x2" render={<Text tone={tone} />}>
          <Icon>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} />
            </svg>
          </Icon>
          {line}
        </HStack>
      ))}
    </Card>
  );
}
