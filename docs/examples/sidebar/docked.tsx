import type { CSSProperties } from "react";
import { Card, CardHeader, Sidebar } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const letters = [
  ["은하", "내일 첫 배로 갈게요", "선착장 앞에서 다섯 시에 만나요."],
  ["나루 책방", "주문한 책이 도착했어요", "이번 주 안에 찾으러 와 주세요."],
  ["물가 산책 모임", "토요일은 안개 호수예요", "따뜻한 옷을 꼭 챙겨 오세요."],
];

export default function Docked() {
  return (
    <div style={{ width: "100%", overflowX: "auto", borderRadius: 26 }}>
      <div style={{ position: "relative", minWidth: 560, height: 380, borderRadius: 26, overflow: "clip", background: "url(./bg/dawn.webp) center / cover" }}>
        <Sidebar.Root variant="docked" tone="neutral" position="absolute" defaultValue="inbox" style={{ "--mulbit-sidebar-width": "220px", height: "100%" } as CSSProperties}>
          <Sidebar.Content aria-label="편지">
            <Sidebar.Header title="편지" />
            <Sidebar.Body>
              <Sidebar.Group>
                <Sidebar.Item value="inbox" icon={icon("M4 13l3-8h10l3 8v6H4zM4 13h5l1.500 2.500h3L15 13h5")} suffix={3}>
                  받은 편지
                </Sidebar.Item>
                <Sidebar.Item value="sent" icon={icon("M20 4L4 11l7 2 2 7z")}>
                  보낸 편지
                </Sidebar.Item>
                <Sidebar.Item value="drafts" icon={icon("M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z")} suffix={1}>
                  쓰던 편지
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Body>
          </Sidebar.Content>
          <div style={{ display: "grid", gap: 12, paddingBlock: 20, paddingInline: "calc(var(--mulbit-sidebar-space) + 20px) 20px" }}>
            {letters.map(([from, title, first]) => (
              <Card key={title}>
                <CardHeader title={title} description={`${from} · ${first}`} />
              </Card>
            ))}
          </div>
        </Sidebar.Root>
      </div>
    </div>
  );
}
