import { useState } from "react";
import { ActionButton, GlassSurface, VStack } from "@mulbit/react";

export default function Materialize() {
  const [shown, setShown] = useState(true);
  return (
    <VStack gap="x6" align="center" style={{ width: "min(100%, 460px)" }}>
      <div style={{ display: "grid", placeItems: "center", width: "100%", height: 220, borderRadius: 28, background: 'url("./bg/patchwork.webp") center / 640px' }}>
        {shown && (
          <GlassSurface materialize shape="pill" elevation="bar" style={{ padding: "22px 34px", fontWeight: 600 }}>
            곧 비가 그쳐요
          </GlassSurface>
        )}
      </div>
      <ActionButton onClick={() => setShown(!shown)}>{shown ? "치우기" : "나타내기"}</ActionButton>
    </VStack>
  );
}
