import { GlassSurface, Switch, VStack } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="regular" elevation="bar" style={{ width: 220, padding: 20, borderRadius: 28 }}>
      <VStack gap="x3">
        <Switch labelPosition="start" defaultChecked label="자동 밝기" />
        <Switch labelPosition="start" label="비행기 모드" />
      </VStack>
    </GlassSurface>
  );
}
