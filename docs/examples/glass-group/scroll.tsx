import { useState } from "react";
import { GlassGroup, GlassGroupItem } from "@mulbit/react";

const places = ["가까운 곳", "조용한 곳", "바다", "호수", "숲길", "해 질 녘", "아이와 함께", "강아지와 함께"];

export default function Scroll() {
  const [chosen, setChosen] = useState("바다");

  return (
    <GlassGroup
      role="group"
      aria-label="물가 고르기"
      style={{ display: "flex", gap: 12, maxWidth: "min(100%, 420px)", padding: "20px 24px", overflowX: "auto", scrollbarWidth: "none" }}
    >
      {places.map((place) => (
        <GlassGroupItem
          key={place}
          render={<button type="button" aria-pressed={place === chosen} onClick={() => setChosen(place)} />}
          style={{ flex: "none", height: 44, paddingInline: 18, fontWeight: place === chosen ? 700 : 500 }}
        >
          {place}
        </GlassGroupItem>
      ))}
    </GlassGroup>
  );
}
