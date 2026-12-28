import { useState } from "react";
import { GlassSurface, Text } from "@mulbit/react";

const moods = ["잔잔한 파도", "비 오는 창가", "모닥불"];

export default function Interactive() {
  const [playing, setPlaying] = useState("잔잔한 파도");

  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
      {moods.map((mood) => (
        <GlassSurface
          key={mood}
          render={<button type="button" aria-pressed={mood === playing} />}
          interactive
          material={mood === playing ? "neutral" : "thin"}
          onClick={() => setPlaying(mood === playing ? "" : mood)}
          style={{ display: "grid", alignContent: "space-between", width: 148, height: 132, padding: 18, textAlign: "start" }}
        >
          <Text weight="semibold" tone="inherit">
            {mood}
          </Text>
          <Text textStyle="t4" tone="inherit">
            {mood === playing ? "재생 중" : "듣기"}
          </Text>
        </GlassSurface>
      ))}
    </div>
  );
}
