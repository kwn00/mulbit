import { type CSSProperties, useState } from "react";
import { Card, CardHeader, NotificationBadge, Sidebar, Tooltip } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const places = [
  { value: "map", name: "지도", picture: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14", notes: ["안개 호수", "나루터 가는 길", "버드나무 쉼터"] },
  { value: "walks", name: "산책", picture: "M5 19c5 0 2-7 7-7s2-7 7-7M5 19h.01M19 5h.01", notes: ["호수 한 바퀴", "아침 갈대밭", "강을 따라 두 시간"] },
  { value: "photos", name: "사진", news: 3, picture: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15.500 9h.01", notes: ["물에 비친 산", "첫 배가 뜰 때", "조약돌 세 개"] },
];

export default function Rail() {
  const [value, setValue] = useState("map");
  const place = places.find((each) => each.value === value)!;

  return (
    <div style={{ position: "relative", width: "100%", height: 320, borderRadius: 26, overflow: "clip", background: "url(./bg/mist.webp) center / cover" }}>
      <Sidebar.Root position="absolute" value={value} onValueChange={setValue} style={{ "--mulbit-sidebar-width": "64px", "--mulbit-window-radius": "26px", height: "100%" } as CSSProperties}>
        <Sidebar.Content aria-label="물가 산책">
          <Sidebar.Body>
            <Sidebar.Group>
              {places.map(({ value, name, news, picture }) => (
                <Tooltip key={value} content={name} side="right">
                  <Sidebar.Item value={value} icon={icon(picture)} aria-label={news ? `${name}, 새 사진 ${news}장` : name} suffix={news && <NotificationBadge count={news} />} />
                </Tooltip>
              ))}
            </Sidebar.Group>
          </Sidebar.Body>
        </Sidebar.Content>
        <div style={{ display: "grid", gap: 10, paddingBlock: 20, paddingInline: "calc(var(--mulbit-sidebar-space) + 12px) 20px" }}>
          {place.notes.map((note) => (
            <Card key={note}>
              <CardHeader title={note} description={place.name} />
            </Card>
          ))}
        </div>
      </Sidebar.Root>
    </div>
  );
}
