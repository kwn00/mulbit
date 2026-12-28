import { type UIEvent, useRef, useState } from "react";
import { Card, CardBody, CardHeader, FloatingActionButton, Text } from "@mulbit/react";

const Pen = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.5 18.5zM14 7l3 3" />
  </svg>
);
const notes = [
  ["아침 바다", "해가 뜨기 전에 물이 가장 잔잔해요. 사진을 찍는다면 이때가 좋아요."],
  ["비 온 뒤의 숲", "나뭇잎마다 물방울이 맺혀 있어요. 가까이서 보면 숲이 거꾸로 들어 있어요."],
  ["겨울 호수", "얼음 아래로 물풀이 비쳐요. 걸을 때마다 소리가 달라요."],
  ["계곡 끝의 웅덩이", "바닥의 돌까지 보일 만큼 맑아요. 물은 한여름에도 차가워요."],
  ["강가의 안개", "해가 오르면 십 분 만에 사라져요. 다리 위에서 보면 구름 같아요."],
  ["밤의 항구", "배마다 켠 불이 물 위에 길게 늘어져요. 바람이 불면 흔들려요."],
];

export default function Extended() {
  const [extended, setExtended] = useState(true);
  const last = useRef(0);

  function follow(event: UIEvent<HTMLDivElement>) {
    const top = event.currentTarget.scrollTop;
    if (Math.abs(top - last.current) < 8) return;
    setExtended(top < last.current);
    last.current = top;
  }

  return (
    <div style={{ position: "relative", width: "min(100%, 340px)", height: 460, borderRadius: 40, overflow: "hidden", background: "var(--mulbit-color-bg-layer-basement)" }}>
      <div tabIndex={0} onScroll={follow} style={{ height: "100%", overflowY: "auto", padding: "20px 16px 96px", display: "grid", gap: 12 }}>
        {notes.map(([title, body]) => (
          <Card key={title}>
            <CardHeader title={title} />
            <CardBody>
              <Text tone="neutralMuted">{body}</Text>
            </CardBody>
          </Card>
        ))}
      </div>
      <FloatingActionButton icon={Pen} label="기록하기" extended={extended} style={{ position: "absolute", insetInlineEnd: 20, bottom: 20 }} />
    </div>
  );
}
