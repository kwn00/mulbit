import { ActionButton } from "@mulbit/react";

/** 색이 번지는 SVG는 안쪽의 색을 읽을 수 없습니다. */
function NightSky({ id, ground }: { id: string; ground?: "dark" | undefined }) {
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="none" data-mulbit-ground={ground} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id={id} cx="0.75" cy="0.1" r="1.1">
          <stop offset="0" stopColor="#4a63a8" />
          <stop offset="0.45" stopColor="#1f2c5c" />
          <stop offset="1" stopColor="#0a1026" />
        </radialGradient>
      </defs>
      <rect width="240" height="150" fill={`url(#${id})`} />
    </svg>
  );
}

export default function Ground() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, width: "min(100%, 540px)" }}>
      {([undefined, "dark"] as const).map((ground) => (
        <div key={ground ?? "none"} style={{ position: "relative", display: "grid", placeItems: "center", height: 170, borderRadius: 20, overflow: "hidden" }}>
          <NightSky id={`sky-${ground ?? "none"}`} ground={ground} />
          <ActionButton variant="glass">{ground ? "어둡다고 알려준 하늘" : "알 수 없는 하늘"}</ActionButton>
        </div>
      ))}
    </div>
  );
}
