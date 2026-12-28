import { Card, GlassSurface, Text, VStack } from "@mulbit/react";

function Forecast() {
  return (
    <VStack gap="x1">
      <Text textStyle="t4" weight="medium" tone="neutralMuted">
        서귀포
      </Text>
      <Text textStyle="t12" weight="medium">
        17°
      </Text>
      <Text textStyle="t4" tone="informative">
        오후 여섯 시부터 비
      </Text>
      <Text textStyle="t4" tone="neutralMuted">
        파도 0.5m, 바람 약함
      </Text>
    </VStack>
  );
}

export default function OnGlass() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
      <Card style={{ width: 200 }}>
        <Forecast />
      </Card>
      <GlassSurface material="thick" style={{ width: 200, padding: 20 }}>
        <Forecast />
      </GlassSurface>
    </div>
  );
}
