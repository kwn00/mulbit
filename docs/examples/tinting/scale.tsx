import type { CSSProperties } from "react";
import { ActionButton, GlassSurface } from "@mulbit/react";

const steps = [0, 0.25, 0.5, 0.75, 1];

export default function Scale() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
      {steps.map((tinting) => (
        <div key={tinting} style={{ "--mulbit-glass-tinting": tinting, display: "grid", gap: 16, justifyItems: "center" } as CSSProperties}>
          <GlassSurface elevation="floating" style={{ display: "grid", placeItems: "center", width: 104, height: 104, fontWeight: 600 }}>
            {tinting}
          </GlassSurface>
          <ActionButton variant="glass" size="small">
            물결
          </ActionButton>
        </div>
      ))}
    </div>
  );
}
