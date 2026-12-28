import { FloatingActionButton, List, ListItem, Text } from "@mulbit/react";

const Pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3" />
  </svg>
);
const walks = [
  ["송정 해안 길", "어제", "3.2km"],
  ["수성못 한 바퀴", "일요일", "2.1km"],
  ["비자림 숲길", "6월 2일", "4.6km"],
  ["선유도 다리 건너기", "5월 28일", "1.8km"],
  ["남산 북쪽 순환로", "5월 21일", "3.4km"],
  ["호미곶 등대까지", "5월 14일", "5.0km"],
];

export default function Preview() {
  return (
    <div style={{ position: "relative", width: "min(100%, 340px)", height: 460, borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-basement)" }}>
      <div tabIndex={0} style={{ height: "100%", overflowY: "auto", padding: "28px 16px 96px" }}>
        <Text as="h3" textStyle="sectionTitle" style={{ padding: "0 8px 16px" }}>
          산책 기록
        </Text>
        <List variant="inset">
          {walks.map(([title, day, distance]) => (
            <ListItem key={title} title={title} description={day} suffix={distance} />
          ))}
        </List>
      </div>
      <FloatingActionButton icon={Pen} label="기록하기" style={{ position: "absolute", insetInlineEnd: 20, bottom: 20 }} />
    </div>
  );
}
