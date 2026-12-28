import { FloatingActionButton, List, ListItem } from "@mulbit/react";

const Pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3" />
  </svg>
);
const Search = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8" />
  </svg>
);

export default function DontTwo() {
  return (
    <div style={{ position: "relative", width: "min(100%, 270px)", height: 180, borderRadius: 24, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <List>
        <ListItem title="송정 해안 길" description="어제" />
        <ListItem title="수성못 한 바퀴" description="일요일" />
        <ListItem title="비자림 숲길" description="6월 2일" />
      </List>
      <FloatingActionButton tone="neutral" icon={Search} label="검색" extended={false} style={{ position: "absolute", insetInlineEnd: 16, bottom: 84 }} />
      <FloatingActionButton icon={Pen} label="기록하기" style={{ position: "absolute", insetInlineEnd: 16, bottom: 16 }} />
    </div>
  );
}
