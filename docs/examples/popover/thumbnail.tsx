import { ActionButton, GlassSurface, Switch, Text, VStack } from "@mulbit/react";

/** The open look, drawn: a picture of a popover has nothing to close. */
export default function Thumbnail() {
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 8 }}>
      <ActionButton variant="glass" size="xsmall">
        보기 설정
      </ActionButton>
      <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 10, width: 208, padding: 16, borderRadius: 22 }}>
        <VStack gap="x2">
          <Text textStyle="t4" weight="bold">
            보기 설정
          </Text>
          <Switch label="날짜 보이기" labelPosition="start" size="small" defaultChecked />
          <Switch label="자동 재생" labelPosition="start" size="small" />
        </VStack>
      </GlassSurface>
    </div>
  );
}
