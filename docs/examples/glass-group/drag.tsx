import { useRef, useState } from "react";
import { GlassGroup, GlassGroupItem } from "@mulbit/react";

export default function Drag() {
  const [place, setPlace] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number }>(null);

  return (
    <GlassGroup spacing={24} elevation="bar" style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <GlassGroupItem
        style={{ display: "grid", placeItems: "center", width: 84, height: 84, fontWeight: 600, userSelect: "none", cursor: "grab", touchAction: "none", transform: `translate(${place.x}px, ${place.y}px)` }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = { x: event.clientX - place.x, y: event.clientY - place.y };
        }}
        onPointerMove={(event) => {
          if (start.current) setPlace({ x: event.clientX - start.current.x, y: event.clientY - start.current.y });
        }}
        onLostPointerCapture={() => (start.current = null)}
      >
        끌기
      </GlassGroupItem>
      <GlassGroupItem style={{ width: 132, height: 84 }} />
    </GlassGroup>
  );
}
