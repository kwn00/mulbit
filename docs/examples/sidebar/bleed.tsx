import type { CSSProperties } from "react";
import { ActionButton, Sidebar, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Bleed() {
  return (
    <div style={{ width: "100%", overflowX: "auto", borderRadius: 26 }}>
      <div style={{ "--mulbit-window-radius": "26px", position: "relative", minWidth: 620, height: 460, borderRadius: 26, overflow: "clip", background: "var(--mulbit-color-bg-layer-default)" } as CSSProperties}>
        <Sidebar.Root position="absolute" defaultValue="today" style={{ "--mulbit-sidebar-width": "220px", height: "100%" } as CSSProperties}>
          <Sidebar.Content aria-label="여행">
            <Sidebar.Header title="물가 여행">
              <Sidebar.Trigger />
            </Sidebar.Header>
            <Sidebar.Body>
              <Sidebar.Group>
                <Sidebar.Item value="today" icon={icon("M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800L3.500 9.700l5.900-.9z")}>
                  오늘의 물가
                </Sidebar.Item>
                <Sidebar.Item value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
                  지도
                </Sidebar.Item>
                <Sidebar.Item value="saved" icon={icon("M7 4h10v16l-5-4-5 4z")}>
                  저장한 곳
                </Sidebar.Item>
              </Sidebar.Group>
            </Sidebar.Body>
          </Sidebar.Content>

          <div style={{ paddingInlineStart: "var(--mulbit-sidebar-space)" }}>
            <Sidebar.Trigger hideWhenOpen render={<ActionButton variant="glass" icon={icon("M3.500 5h17v14h-17zM9.500 5v14")} />} style={{ position: "absolute", insetInlineStart: 16, top: 16, zIndex: 1 }} />
            <Sidebar.Bleed>
              <img src="./bg/leaf.webp" alt="연못에 뜬 수련 잎" style={{ display: "block", width: "100%", height: 280, objectFit: "cover" }} />
            </Sidebar.Bleed>
            <div style={{ display: "grid", gap: 6, padding: "20px 24px" }}>
              <Text as="h3" textStyle="t8" weight="bold" style={{ margin: 0 }}>
                연못 숲길
              </Text>
              <Text tone="neutralMuted">수련이 피기 시작했어요. 아침 열 시 전에 가면 꽃이 가장 활짝 열려 있어요.</Text>
            </div>
          </div>
        </Sidebar.Root>
      </div>
    </div>
  );
}
