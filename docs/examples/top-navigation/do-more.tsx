import { TopNavigation } from "@mulbit/react";

const icon = (d: string, strokeWidth = 2) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function DoMore() {
  return (
    <div style={{ width: 320, maxWidth: "100%", height: 150, borderRadius: 28, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="겨울 바다"
        headingLevel={2}
        leading={<TopNavigation.BackButton />}
        trailing={
          <>
            <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
            <TopNavigation.IconButton aria-label="더 보기" icon={icon("M5 12h.01M12 12h.01M19 12h.01", 3.4)} />
          </>
        }
      />
      <img src="./bg/reef.webp" alt="" style={{ display: "block", width: "calc(100% - 24px)", height: 120, margin: "4px 12px 0", borderRadius: 18, objectFit: "cover" }} />
    </div>
  );
}
