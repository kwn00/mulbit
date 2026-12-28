import { useState } from "react";
import { BottomNavigation, Card, CardBody, CardHeader, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const posts = [
  ["아침 바다", "해가 뜨기 전에 물이 가장 잔잔해요. 사진을 찍는다면 이때가 좋아요."],
  ["비 온 뒤의 숲", "나뭇잎마다 물방울이 맺혀 있어요. 가까이서 보면 숲이 거꾸로 들어 있어요."],
  ["겨울 호수", "얼음 아래로 물풀이 비쳐요. 걸을 때마다 소리가 달라요."],
];

export default function Layers() {
  const [tab, setTab] = useState("home");
  return (
    <div style={{ position: "relative", width: "min(100%, 360px)", height: 500, borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-basement)" }}>
      <div tabIndex={0} style={{ height: "100%", overflowY: "auto", padding: "20px 16px 104px", display: "grid", gap: 12, alignContent: "start" }}>
        {posts.concat(posts).map(([title, body], i) => (
          <Card key={i}>
            <CardHeader title={title} />
            <CardBody>
              <Text tone="neutralMuted">{body}</Text>
            </CardBody>
          </Card>
        ))}
      </div>
      <div style={{ position: "absolute", insetInline: 16, bottom: 16 }}>
        <BottomNavigation.Root value={tab} onValueChange={setTab} aria-label="예시 앱" position="static">
          <BottomNavigation.Item value="home" icon={icon("M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z")}>
            홈
          </BottomNavigation.Item>
          <BottomNavigation.Item value="map" icon={icon("M9 4L4 6.500v13L9 17l6 2.500 5-2.500V4l-5 2.500zM9 4v13M15 6.500v13")}>
            지도
          </BottomNavigation.Item>
          <BottomNavigation.Item value="me" icon={icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500")}>
            나
          </BottomNavigation.Item>
        </BottomNavigation.Root>
      </div>
    </div>
  );
}
