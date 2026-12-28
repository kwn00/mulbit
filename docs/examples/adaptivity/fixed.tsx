import { ActionButton } from "@mulbit/react";

export default function Fixed() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16, width: "min(100%, 460px)", padding: "56px 24px", borderRadius: 28, background: 'url("./bg/dusk.webp") 85% 100% / 220%' }}>
      <ActionButton variant="glass">뒤에 맞춘 유리</ActionButton>
      <ActionButton variant="glass" data-mulbit-theme="light">
        늘 밝은 유리
      </ActionButton>
    </div>
  );
}
