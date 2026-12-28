import { useGlass } from "@mulbit/react";

export default function Photo() {
  const pane = useGlass({ material: "regular", shape: "pill" });

  return (
    <figure style={{ display: "grid", placeItems: "end center", width: "min(100%, 340px)", height: 230, margin: 0, padding: 16, borderRadius: 28, background: 'url("./bg/reef.webp") center / cover' }}>
      <figcaption ref={pane.ref} className={pane.className} style={{ padding: "8px 16px", fontSize: 14 }}>
        한낮의 얕은 바다, 수심 2m
      </figcaption>
    </figure>
  );
}
