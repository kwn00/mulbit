import { type PointerEvent, useEffect, useRef, useState } from "react";
import { attachLens, GlassSurface, Slider } from "mulbit";

const TEXT = "빛은 곧게 나아가다가 유리의 둥근 가장자리를 만나면 두꺼운 쪽으로 꺾입니다. 그래서 테두리에는 바로 뒤가 아니라 조금 더 안쪽의 풍경이 보입니다. 렌즈를 끌어서 옮겨 보세요. ";

export default function Playground() {
  const lens = useRef<HTMLDivElement>(null);
  const grip = useRef<{ x: number; y: number } | null>(null);
  const [at, setAt] = useState({ x: 60, y: 30 });
  const [bezel, setBezel] = useState(48);
  const [depth, setDepth] = useState(60);

  useEffect(() => attachLens(lens.current!, { bezel, depth, dispersion: 0.05 }), [bezel, depth]);

  function drag(event: PointerEvent) {
    if (grip.current) setAt({ x: event.clientX - grip.current.x, y: event.clientY - grip.current.y });
  }

  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 600 }}>
      <div style={{ position: "relative", height: 230, overflow: "hidden", borderRadius: 20 }}>
        <p style={{ margin: 0, fontSize: 24, lineHeight: 1.6, fontWeight: 600 }}>{TEXT.repeat(2)}</p>
        <GlassSurface
          ref={lens}
          material="clear"
          elevation="floating"
          refraction={false}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            grip.current = { x: event.clientX - at.x, y: event.clientY - at.y };
          }}
          onPointerMove={drag}
          onPointerUp={() => (grip.current = null)}
          style={{ position: "absolute", top: 0, left: 0, width: 240, height: 150, borderRadius: 60, touchAction: "none", cursor: "grab", transform: `translate(${at.x}px, ${at.y}px)` }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
        <Slider label="bezel" min={8} max={75} value={bezel} onValueChange={setBezel} showValue />
        <Slider label="depth" min={0} max={140} value={depth} onValueChange={setDepth} showValue />
      </div>
    </div>
  );
}
