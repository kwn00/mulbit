import type { CSSProperties } from "react";
import { ActionButton, Sidebar, Text } from "@mulbit/react";

const facts = [
  ["찍은 날", "7월 3일 오후 1시"],
  ["곳", "얕은 바다"],
  ["크기", "1920 × 1200"],
  ["조리개", "f/2.8"],
];
const info = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" />
  </svg>
);

export default function End() {
  return (
    <Sidebar.Root
      side="end"
      position="absolute"
      style={{ "--mulbit-window-radius": "26px", "--mulbit-sidebar-width": "200px", position: "relative", width: "100%", height: 380, borderRadius: 26, overflow: "clip", background: "url(./bg/reef.webp) center / cover" } as CSSProperties}
    >
      <Sidebar.Trigger aria-label="사진 정보" render={<ActionButton variant="glass" icon={info} />} style={{ position: "absolute", insetInlineStart: 16, top: 16 }} />
      <Sidebar.Content render={<aside />} aria-label="사진 정보">
        <Sidebar.Header title="물속에 비친 빛" />
        <Sidebar.Body>
          <dl style={{ display: "grid", gap: 14, margin: 0, padding: "4px 10px" }}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <Text render={<dt />} textStyle="t3" tone="onGlassMuted">
                  {name}
                </Text>
                <Text render={<dd style={{ margin: 0 }} />} tone="onGlass">
                  {value}
                </Text>
              </div>
            ))}
          </dl>
        </Sidebar.Body>
      </Sidebar.Content>
    </Sidebar.Root>
  );
}
