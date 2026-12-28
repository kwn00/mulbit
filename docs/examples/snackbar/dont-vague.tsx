import { ActionButton, GlassSurface, Text } from "@mulbit/react";

/** A drawing, as a real one would go to the region of the page. */
export default function DontVague() {
  return (
    <GlassSurface material="thick" shape="pill" elevation="bar" inert style={{ display: "flex", alignItems: "center", gap: 20, padding: "6px 6px 6px 20px" }}>
      <Text textStyle="t4" weight="medium">
        처리되었습니다
      </Text>
      <ActionButton variant="neutralWeak" size="small">
        확인
      </ActionButton>
    </GlassSurface>
  );
}
