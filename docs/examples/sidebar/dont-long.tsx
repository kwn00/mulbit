import type { CSSProperties } from "react";
import { Sidebar } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Long() {
  return (
    <Sidebar.Root position="absolute" defaultValue="home" style={{ "--mulbit-sidebar-width": "200px", width: "100%", height: "100%" } as CSSProperties}>
      <Sidebar.Content aria-label="여행">
        <Sidebar.Body>
          <Sidebar.Group>
            <Sidebar.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
              오늘의 추천이 모인 홈 화면
            </Sidebar.Item>
            <Sidebar.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
              지도에서 가까운 물가 찾기
            </Sidebar.Item>
            <Sidebar.Item value="saved" icon={icon("M7 4h10v16l-5-4-5 4z")}>
              내가 저장한 물가 모두 보기
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Body>
      </Sidebar.Content>
    </Sidebar.Root>
  );
}
