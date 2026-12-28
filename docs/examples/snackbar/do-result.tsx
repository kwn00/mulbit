import { ActionButton, GlassSurface, Text } from "@mulbit/react";

/** A drawing, as a real one would go to the region of the page. */
export default function DoResult() {
  return (
    <GlassSurface material="thick" shape="pill" elevation="bar" inert style={{ display: "flex", alignItems: "center", gap: 20, padding: "6px 6px 6px 20px" }}>
      <Text textStyle="t4" weight="medium">
        메모를 지웠어요
      </Text>
      <ActionButton variant="neutralWeak" size="small">
        되돌리기
      </ActionButton>
    </GlassSurface>
  );
}
