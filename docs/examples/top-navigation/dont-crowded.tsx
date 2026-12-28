import { TopNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function DontCrowded() {
  return (
    <div style={{ width: 320, maxWidth: "100%", height: 150, borderRadius: 28, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="겨울 바다"
        headingLevel={2}
        leading={<TopNavigation.BackButton />}
        trailing={
          <>
            <TopNavigation.IconButton aria-label="고치기" icon={icon("M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3")} />
            <TopNavigation.IconButton aria-label="저장하기" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")} />
            <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
            <TopNavigation.IconButton aria-label="지우기" icon={icon("M4 7h16M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400l.8-12.500")} />
          </>
        }
      />
      <img src="./bg/reef.webp" alt="" style={{ display: "block", width: "calc(100% - 24px)", height: 120, margin: "4px 12px 0", borderRadius: 18, objectFit: "cover" }} />
    </div>
  );
}
