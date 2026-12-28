import { type PointerEvent, useEffect, useRef, useState } from "react";
import { attachLens, GlassSurface, Slider } from "@mulbit/react";

export default function Playground() {
  const lens = useRef<HTMLDivElement>(null);
  const grip = useRef<{ x: number; y: number } | null>(null);
  const [at, setAt] = useState({ x: 48, y: 44 });
  const [bezel, setBezel] = useState(16);
  const [bend, setBend] = useState(2.5);
  const [dispersion, setDispersion] = useState(0);

  useEffect(() => attachLens(lens.current!, { bezel, bend, dispersion }), [bezel, bend, dispersion]);

  function drag(event: PointerEvent) {
    if (grip.current) setAt({ x: event.clientX - grip.current.x, y: event.clientY - grip.current.y });
  }

  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 620 }}>
      <div style={{ position: "relative", height: 260, overflow: "hidden", borderRadius: 24, background: 'url("./bg/patchwork.webp") center / 720px' }}>
        <GlassSurface
          ref={lens}
          material="clear"
          elevation="floating"
          shape="none"
          refraction={false}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            grip.current = { x: event.clientX - at.x, y: event.clientY - at.y };
          }}
          onPointerMove={drag}
          onPointerUp={() => (grip.current = null)}
          style={{ position: "absolute", top: 0, left: 0, width: 230, height: 150, borderRadius: 60, touchAction: "none", cursor: "grab", transform: `translate(${at.x}px, ${at.y}px)` }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 24 }}>
        <Slider label="bezel" min={4} max={30} value={bezel} onValueChange={setBezel} showValue />
        <Slider label="bend" min={0} max={4} step={0.1} value={bend} onValueChange={setBend} showValue />
        <Slider label="dispersion" min={0} max={0.1} step={0.01} value={dispersion} onValueChange={setDispersion} showValue />
      </div>
    </div>
  );
}
