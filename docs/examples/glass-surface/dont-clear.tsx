import { GlassSurface, Text } from "@mulbit/react";

export default function DontClear() {
  return (
    <GlassSurface material="clear" elevation="floating" style={{ width: 270, padding: 20 }}>
      <Text as="p" textStyle="t4" tone="inherit">
        오전에는 물이 맑고 바람이 약해요. 오후 세 시부터 파도가 높아지니 그 전에 돌아오세요.
      </Text>
    </GlassSurface>
  );
}
