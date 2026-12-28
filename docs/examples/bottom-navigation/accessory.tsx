import { useRef, useState } from "react";
import { ActionButton, BottomNavigation, Text } from "@mulbit/react";

const icon = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const PLAY = "M8 5l11 7-11 7z";
const PAUSE = "M8.500 5.500v13M15.500 5.500v13";
const NEXT = "M6 6l8.500 6L6 18zM18 6v12";

const sounds = [
  ["reef", "얕은 바다", "52분"],
  ["leaf", "연못의 아침", "38분"],
  ["dusk", "해 질 녘 부두", "45분"],
  ["mist", "안개 낀 호수", "1시간 4분"],
  ["reef-night", "밤바다", "1시간 20분"],
  ["dawn", "새벽 나루", "33분"],
  ["leaf", "비 오는 숲길", "57분"],
  ["reef", "산호 사이로", "41분"],
];

export default function Accessory() {
  const page = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(0);
  const [paused, setPaused] = useState(false);
  const [picture, title] = sounds[playing]!;

  return (
    // 이 상자가 화면을 대신합니다. `contain`이 있어 고정된 독이 그 안에 놓입니다.
    <div style={{ contain: "layout", width: "min(100%, 360px)", height: 620, borderRadius: 44, overflow: "hidden", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div ref={page} tabIndex={0} style={{ height: "100%", padding: "24px 20px calc(24px + var(--mulbit-dock-space, 0px))", overflowY: "auto" }}>
        <Text as="h2" textStyle="t8" weight="bold" style={{ margin: "0 0 16px" }}>
          오늘 들을 물소리
        </Text>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 16px" }}>
          {sounds.map(([cover, name, length], i) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setPlaying(i);
                setPaused(false);
              }}
              style={{ display: "grid", gap: 2, padding: 0, border: 0, background: "none", color: "inherit", font: "inherit", textAlign: "start", cursor: "pointer" }}
            >
              <img src={`./bg/${cover}.webp`} alt="" style={{ width: "100%", aspectRatio: "1", marginBottom: 6, borderRadius: 16, objectFit: "cover" }} />
              <Text weight="semibold">{name}</Text>
              <Text textStyle="t4" tone="neutralMuted">
                {length}
              </Text>
            </button>
          ))}
        </div>
      </div>

      <BottomNavigation.Root
        aria-label="물소리 앱"
        defaultValue="today"
        minimizeOnScroll
        scroller={page}
        accessory={({ minimized }) => (
          <>
            <img src={`./bg/${picture}.webp`} alt="" style={{ width: 30, height: 30, marginInlineStart: -4, borderRadius: 8, objectFit: "cover" }} />
            <Text textStyle="t4" weight="semibold" maxLines={1} style={{ flex: "1 1 0", minWidth: 0 }}>
              {title}
            </Text>
            <ActionButton variant="ghost" size="small" icon={paused ? icon(PLAY, "currentColor") : icon(PAUSE)} aria-label={paused ? "재생" : "멈춤"} onClick={() => setPaused(!paused)} />
            {!minimized && <ActionButton variant="ghost" size="small" icon={icon(NEXT, "currentColor")} aria-label="다음 소리" onClick={() => setPlaying((playing + 1) % sounds.length)} style={{ marginInline: "-6px -8px" }} />}
          </>
        )}
      >
        <BottomNavigation.Item value="today" icon={icon("M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600L18 18M6 18l1.400-1.400M16.600 7.400L18 6M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z")}>
          오늘
        </BottomNavigation.Item>
        <BottomNavigation.Item value="radio" icon={icon("M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM8.500 15.500a5 5 0 0 1 0-7M15.500 8.500a5 5 0 0 1 0 7M6 18a8.500 8.500 0 0 1 0-12M18 6a8.500 8.500 0 0 1 0 12")}>
          라디오
        </BottomNavigation.Item>
        <BottomNavigation.Item value="library" icon={icon("M9 17.500V5l10-1.500v12M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z")}>
          보관함
        </BottomNavigation.Item>
        <BottomNavigation.Item value="search" icon={icon("M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800")}>
          찾기
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
