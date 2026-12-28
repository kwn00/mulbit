import { Divider, GlassSurface, HStack, Text, VStack } from "@mulbit/react";

function Value({ name, children }: { name: string; children: string }) {
  return (
    <VStack align="center" style={{ flex: 1 }}>
      <Text textStyle="t3" tone="neutralMuted">
        {name}
      </Text>
      <Text textStyle="t7" weight="semibold">
        {children}
      </Text>
    </VStack>
  );
}

export default function Vertical() {
  return (
    <GlassSurface material="thick" style={{ width: "min(100%, 360px)", padding: "20px 8px" }}>
      <HStack>
        <Value name="물 온도">17°</Value>
        <Divider orientation="vertical" inset />
        <Value name="파도">0.5m</Value>
        <Divider orientation="vertical" inset />
        <Value name="바람">3m/s</Value>
      </HStack>
    </GlassSurface>
  );
}
