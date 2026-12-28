import { Text, TopNavigation } from "@mulbit/react";

const row = { display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr", padding: "9px 24px", fontVariantNumeric: "tabular-nums" } as const;
const days = ["일", "월", "화", "수", "목", "금", "토"];
const time = (minutes: number) => `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, "0")}`;
const tides = Array.from({ length: 24 }, (_, i) => [`${i + 1}일 ${days[i % 7]}`, time(312 + i * 49), time(688 + i * 49), `${612 + ((i * 53) % 140)}cm`]);

export default function HardEdge() {
  return (
    <div style={{ width: "min(100%, 360px)", height: 360, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root title="6월 물때" headingLevel={2} subtitle="노을 지는 만 기준" scrollEdge="hard" leading={<TopNavigation.BackButton />} />
        <div role="table" aria-label="6월 물때">
          <div role="row" style={row}>
            {["날짜", "만조", "간조", "높이"].map((name) => (
              <Text key={name} role="columnheader" textStyle="t3" tone="neutralMuted">
                {name}
              </Text>
            ))}
          </div>
          {tides.map((cells) => (
            <div key={cells[0]} role="row" style={{ ...row, borderTop: "1px solid var(--mulbit-color-stroke-neutral-subtle)" }}>
              {cells.map((cell) => (
                <Text key={cell} role="cell" textStyle="t4">
                  {cell}
                </Text>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
