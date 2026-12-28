import { GlassSurface, Switch, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <GlassSurface material="regular" elevation="floating" style={{ width: "min(100%, 340px)", padding: 24, borderRadius: 32 }}>
      <VStack gap="x5">
        <Switch labelPosition="start" defaultChecked label="방해 금지" description="아침 7시까지 알림을 멈춰요" />
        <Switch labelPosition="start" label="비행기 모드" />
        <Switch labelPosition="start" defaultChecked label="자동 밝기" />
      </VStack>
    </GlassSurface>
  );
}
