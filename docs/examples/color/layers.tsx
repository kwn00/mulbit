import type { ReactNode } from "react";
import { Text } from "@mulbit/react";

function Layer({ name, token, shadow = "none", children }: { name: string; token: string; shadow?: string; children?: ReactNode }) {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: "var(--mulbit-radius-r6)",
        background: `var(--mulbit-color-bg-${token})`,
        boxShadow: `var(--mulbit-shadow-${shadow}), 0 0 0 1px var(--mulbit-color-stroke-neutral-subtle)`,
      }}
    >
      <Text as="p" textStyle="t4" weight="semibold">
        {name}
      </Text>
      <Text as="p" textStyle="t2" tone="neutralMuted" style={{ marginBottom: children ? 16 : 0, fontFamily: "var(--mulbit-font-family-mono)" }}>
        {token}
      </Text>
      {children}
    </div>
  );
}

export default function Layers() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: "min(100%, 680px)" }}>
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-mulbit-theme={theme} style={{ flex: "1 1 260px" }}>
          <Layer name="바닥" token="layer-basement">
            <Layer name="내용" token="layer-default" shadow="s1">
              <Layer name="떠 있는 면" token="layer-floating" shadow="s2" />
            </Layer>
          </Layer>
        </div>
      ))}
    </div>
  );
}
