import { useState } from "react";
import { GlassGroup, GlassGroupItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const actions = [
  ["장소 남기기", "M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"],
  ["사진 올리기", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"],
  ["글 쓰기", "M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z"],
] as const;

export default function Preview() {
  const [open, setOpen] = useState(true);

  return (
    <GlassGroup
      spacing={12}
      elevation="bar"
      role="group"
      aria-label="새로 만들기"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "end", gap: 18, height: 270 }}
    >
      {open &&
        actions.map(([label, path]) => (
          <GlassGroupItem
            key={label}
            render={<button type="button" onClick={() => setOpen(false)} />}
            style={{ display: "flex", alignItems: "center", gap: 10, height: 48, paddingInline: "16px 20px", fontWeight: 600 }}
          >
            {icon(path)}
            {label}
          </GlassGroupItem>
        ))}
      <GlassGroupItem
        key="toggle"
        render={<button type="button" onClick={() => setOpen(!open)} />}
        aria-expanded={open}
        aria-label={open ? "닫기" : "새로 만들기"}
        style={{ display: "grid", placeItems: "center", width: 56, height: 56 }}
      >
        <span style={{ display: "grid", rotate: open ? "45deg" : "0deg", transition: "rotate .3s" }}>{icon("M12 5v14M5 12h14")}</span>
      </GlassGroupItem>
    </GlassGroup>
  );
}
