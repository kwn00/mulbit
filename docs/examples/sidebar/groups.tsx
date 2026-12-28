import { type CSSProperties, useState } from "react";
import { Card, CardHeader, Sidebar } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const FOLDER = "M4 6.500h6l2 2.500h8v10H4z";
const main = [
  { value: "all", name: "모든 메모", count: 24, picture: "M6 4h12v16H6zM9 9h6M9 13h6", notes: ["안개가 걷히던 순간", "밑줄 그은 문장들", "여름에 마시는 차"] },
  { value: "pinned", name: "고정한 메모", count: 3, picture: "M9 4h6l-1 6 3 3H7l3-3zM12 13v7", notes: ["다음에 갈 물가", "첫 배 시간표", "챙길 것"] },
];
const folders = [
  { value: "walks", name: "물가 산책", count: 9, notes: ["안개가 걷히던 순간", "호수 둘레는 4킬로미터", "주머니 속 조약돌 세 개"] },
  { value: "books", name: "읽은 책", count: 7, notes: ["밑줄 그은 문장들", "나루 책방에서 고른 책", "다시 읽을 책"] },
  { value: "recipes", name: "차 우리는 법", count: 5, notes: ["여름에 마시는 차", "물은 85도까지만", "두 번째 우린 맛"] },
];
const trash = { value: "trash", name: "휴지통", count: 1, notes: ["지난주 장보기"] };
const all = [...main, ...folders, trash];

export default function Groups() {
  const [value, setValue] = useState("walks");
  const folder = all.find((each) => each.value === value)!;

  return (
    <div style={{ width: "100%", overflowX: "auto", borderRadius: 26 }}>
      <div style={{ "--mulbit-window-radius": "26px", position: "relative", minWidth: 560, height: 440, borderRadius: 26, overflow: "clip", background: "url(./bg/reef.webp) center / cover" } as CSSProperties}>
        <Sidebar.Root position="absolute" value={value} onValueChange={setValue} style={{ height: "100%" }}>
          <Sidebar.Content aria-label="메모">
            <Sidebar.Header title="메모" />
            <Sidebar.Body>
              <Sidebar.Group>
                {main.map(({ value, name, count, picture }) => (
                  <Sidebar.Item key={value} value={value} icon={icon(picture)} suffix={count}>
                    {name}
                  </Sidebar.Item>
                ))}
              </Sidebar.Group>
              <Sidebar.Group label="폴더" collapsible>
                {folders.map(({ value, name, count }) => (
                  <Sidebar.Item key={value} value={value} icon={icon(FOLDER)} suffix={count}>
                    {name}
                  </Sidebar.Item>
                ))}
              </Sidebar.Group>
            </Sidebar.Body>
            <Sidebar.Footer>
              <Sidebar.Item value={trash.value} icon={icon("M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13")}>
                {trash.name}
              </Sidebar.Item>
            </Sidebar.Footer>
          </Sidebar.Content>
          <div style={{ display: "grid", gap: 10, paddingBlock: 20, paddingInline: "calc(var(--mulbit-sidebar-space) + 12px) 20px" }}>
            {folder.notes.map((note) => (
              <Card key={note}>
                <CardHeader title={note} description={folder.name} />
              </Card>
            ))}
          </div>
        </Sidebar.Root>
      </div>
    </div>
  );
}
