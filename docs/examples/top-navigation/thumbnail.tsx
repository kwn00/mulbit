import { TopNavigation } from "@mulbit/react";

const heart = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8 2.100C20 15.200 12 20 12 20z" />
  </svg>
);

export default function Thumbnail() {
  return (
    <div style={{ width: "100%", height: 132, borderRadius: 24, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        title="물가의 빛"
        headingLevel={3}
        position="static"
        scrollEdge={false}
        leading={<TopNavigation.BackButton />}
        trailing={<TopNavigation.IconButton aria-label="좋아요" icon={heart} />}
      />
      <img src="./bg/reef.webp" alt="" style={{ display: "block", width: "calc(100% - 24px)", height: 96, margin: "4px 12px 0", borderRadius: 16, objectFit: "cover" }} />
    </div>
  );
}
