import { useState } from "react";
import { GlassGroup, GlassGroupItem, type GlassGroupItemProps } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

function Tool({ label, path, ...props }: { label: string; path: string } & GlassGroupItemProps) {
  return (
    <GlassGroupItem render={<button type="button" />} aria-label={label} {...props} style={{ display: "grid", placeItems: "center", width: 48, height: 48, ...props.style }}>
      {icon(path)}
    </GlassGroupItem>
  );
}

export default function Union() {
  const [selecting, setSelecting] = useState(false);

  return (
    <GlassGroup spacing={9} elevation="bar" role="group" aria-label="사진" style={{ display: "flex", justifyContent: "center", width: "100%" }}>
      <Tool key="like" label="좋아요" union="tools" path="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.100C20 15.200 12 20 12 20z" />
      <Tool key="share" label="공유" union="tools" path="M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1" />
      {selecting && <Tool key="remove" label="지우기" path="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" style={{ marginInlineStart: 14 }} />}
      <GlassGroupItem
        key="select"
        union={selecting ? undefined : "tools"}
        render={<button type="button" onClick={() => setSelecting(!selecting)} />}
        style={{ height: 48, paddingInline: 18, marginInlineStart: selecting ? 14 : 0, fontWeight: 600 }}
      >
        {selecting ? "완료" : "선택"}
      </GlassGroupItem>
    </GlassGroup>
  );
}
