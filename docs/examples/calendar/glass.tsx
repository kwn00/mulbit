import { Calendar, GlassSurface } from "@mulbit/react";

export default function Glass() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ padding: 16, borderRadius: 32 }}>
      <Calendar range defaultValue={["2026-05-20", "2026-05-24"]} />
    </GlassSurface>
  );
}
