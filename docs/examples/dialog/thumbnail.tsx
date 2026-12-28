import { ActionButton, GlassSurface, Text } from "@mulbit/react";

/** The open look, drawn: a picture of a dialog has nothing to close. */
export default function Thumbnail() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ display: "grid", gap: 12, width: 232, padding: 16, borderRadius: 26 }}>
      <Text weight="bold">앨범 이름 바꾸기</Text>
      <div style={{ padding: "8px 12px", borderRadius: 12, background: "var(--mulbit-color-bg-on-glass-weak)" }}>
        <Text textStyle="t4" tone="onGlass">
          여름 바다
        </Text>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <ActionButton variant="neutralWeak" size="small">
          취소
        </ActionButton>
        <ActionButton size="small">저장</ActionButton>
      </div>
    </GlassSurface>
  );
}
