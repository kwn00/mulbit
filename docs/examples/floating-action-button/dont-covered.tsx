import { FloatingActionButton, List, ListItem } from "@mulbit/react";

const Pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3" />
  </svg>
);

export default function DontCovered() {
  return (
    <div style={{ position: "relative", width: "min(100%, 270px)", height: 180, borderRadius: 24, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <List style={{ position: "absolute", insetInline: 0, bottom: 0 }}>
        <ListItem title="5월 28일" suffix="1.8km" />
        <ListItem title="5월 21일" suffix="3.4km" />
        <ListItem title="5월 14일" suffix="5.0km" />
      </List>
      <FloatingActionButton icon={Pen} label="기록하기" style={{ position: "absolute", insetInlineEnd: 16, bottom: 16 }} />
    </div>
  );
}
