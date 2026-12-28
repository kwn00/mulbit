import { GlassSurface, HStack, Icon, Text, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <Icon size="large">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  </Icon>
);
const now = [
  ["물결", "0.5m", icon("M3 8c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 13c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 18c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0")],
  ["바람", "3m/s", icon("M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h7")],
  ["물 온도", "17°", icon("M12 3.5c3.6 4 6 6.9 6 10a6 6 0 0 1-12 0c0-3.1 2.4-6 6-10z")],
] as const;

export default function Preview() {
  return (
    <GlassSurface material="thick" style={{ width: "min(100%, 360px)", padding: "24px 12px" }}>
      <HStack>
        {now.map(([name, value, picture]) => (
          <VStack key={name} gap="x1" align="center" style={{ flex: 1 }}>
            {picture}
            <Text textStyle="t6" weight="semibold">
              {value}
            </Text>
            <Text textStyle="t3" tone="neutralMuted">
              {name}
            </Text>
          </VStack>
        ))}
      </HStack>
    </GlassSurface>
  );
}
