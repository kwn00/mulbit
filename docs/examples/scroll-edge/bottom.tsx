import { type CSSProperties, useRef } from "react";
import { ActionButton, ScrollEdge, Text, TextField } from "@mulbit/react";

const talk = [
  ["은하", "내일 새벽에 나루에서 볼까?"],
  ["나", "좋아. 첫 배가 몇 시였지?"],
  ["은하", "다섯 시 반. 해 뜨는 건 여섯 시쯤이야."],
  ["나", "그럼 다섯 시에 선착장 앞에서 만나자."],
  ["은하", "따뜻한 차는 내가 가져갈게. 바람이 꽤 불더라."],
  ["나", "나는 담요랑 카메라를 챙길게."],
  ["은하", "지난번에 찍은 사진 정말 좋았어. 방에 걸어 뒀어."],
  ["나", "이번에는 물안개도 담아 보자."],
];
const page = "var(--mulbit-color-bg-layer-basement)";

export default function Bottom() {
  const list = useRef<HTMLDivElement>(null);

  return (
    <div style={{ "--mulbit-scroll-edge": page, position: "relative", width: "min(100%, 360px)", height: 440, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: page } as CSSProperties}>
      <div ref={list} tabIndex={0} style={{ display: "grid", gap: 10, height: "100%", padding: "24px 20px 96px", overflowY: "auto" }}>
        {talk.map(([who, words]) => (
          <Text
            key={words}
            as="p"
            tone={who === "나" ? "inherit" : "neutral"}
            style={{
              justifySelf: who === "나" ? "end" : "start",
              maxWidth: "80%",
              margin: 0,
              padding: "10px 16px",
              borderRadius: 20,
              background: who === "나" ? "var(--mulbit-color-bg-brand-solid)" : "var(--mulbit-color-bg-layer-default)",
              color: who === "나" ? "var(--mulbit-color-fg-on-brand-solid)" : undefined,
            }}
          >
            {words}
          </Text>
        ))}
      </div>
      <form style={{ position: "absolute", insetInline: 0, bottom: 0, zIndex: 1, display: "flex", gap: 8, padding: 16 }} onSubmit={(event) => event.preventDefault()}>
        <ScrollEdge side="bottom" scroller={list} />
        <TextField variant="glass" size="medium" shape="pill" label="메시지" hideLabel placeholder="메시지 쓰기" />
        <ActionButton type="submit" aria-label="보내기" icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>} />
      </form>
    </div>
  );
}
