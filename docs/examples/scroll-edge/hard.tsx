import { ScrollEdge, Text } from "@mulbit/react";

const tides = [
  ["얕은 바다", "오전 5:12", "오전 11:20"],
  ["노을 지는 만", "오전 5:31", "오전 11:42"],
  ["새벽 나루", "오전 5:58", "오후 12:07"],
  ["안개 호수", "오전 6:14", "오후 12:25"],
  ["연못 숲길", "오전 6:40", "오후 12:51"],
  ["등대 아래", "오전 6:52", "오후 1:03"],
  ["조약돌 해변", "오전 7:05", "오후 1:18"],
  ["갈대 어귀", "오전 7:21", "오후 1:33"],
  ["바람 언덕", "오전 7:40", "오후 1:52"],
  ["모래톱", "오전 7:58", "오후 2:10"],
];
const row = { display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: 12, paddingInline: 24 };
/** 바 아래로 지나가는 모습이 처음부터 보이게 조금 내려 둔다. */
const start = (list: HTMLElement | null) => list?.scrollTo(0, 70);

export default function Hard() {
  return (
    <div ref={start} role="table" aria-label="물때" tabIndex={0} style={{ width: "min(100%, 440px)", height: 340, borderRadius: 32, overflowY: "auto", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div role="rowgroup" style={{ position: "sticky", top: 0, zIndex: 1, paddingBlock: "20px 10px" }}>
        <ScrollEdge variant="hard" />
        <div role="row" style={row}>
          {["물가", "만조", "간조"].map((name) => (
            <Text key={name} role="columnheader" textStyle="t3" tone="neutralMuted">
              {name}
            </Text>
          ))}
        </div>
      </div>
      <div role="rowgroup">
        {tides.map(([place, ...times]) => (
          <div key={place} role="row" style={{ ...row, paddingBlock: 12 }}>
            <Text role="rowheader" weight="semibold">
              {place}
            </Text>
            {times.map((time) => (
              <Text key={time} role="cell">
                {time}
              </Text>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
