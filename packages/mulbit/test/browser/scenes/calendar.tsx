import { useState } from "react";
import { Calendar } from "../../../src/components/calendar/index.ts";
import { DateField } from "../../../src/components/date-field/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";

const card = { display: "grid", gap: 20, padding: 20, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;
const booked = ["2026-03-10", "2026-03-11", "2026-03-24"];

export default function Scene() {
  const [day, setDay] = useState("2026-03-14");
  return (
    <div style={{ padding: 24, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      <div style={card}>
        <DateField label="떠나는 날" value={day} onValueChange={setDay} data-testid="day" clearable />
        <DateField label="여행 기간" range placeholder="날짜 선택" defaultMonth="2026-03" isDateDisabled={(each) => booked.includes(each)} data-testid="range" />
        <SelectField label="지역" options={[{ value: "jeju", label: "제주" }]} defaultValue="jeju" />
        <DateField label="태어난 날" size="medium" min="1920-01-01" max="2026-03-14" defaultMonth="1990-06" placeholder="날짜 선택" errorMessage="태어난 날을 알려주세요" required />
        <DateField label="읽기만" defaultValue="2026-03-14" readOnly />
        <DateField label="사용할 수 없음" defaultValue="2026-03-14" disabled />
      </div>
      <div style={card}>
        <Calendar value={day} onValueChange={setDay} data-testid="calendar" />
      </div>
      <div style={card}>
        <Calendar range defaultValue={["2026-03-12", "2026-03-24"]} min="2026-03-05" weekStartsOn={1} aria-label="여행 기간" />
      </div>
      <GlassSurface material="thick" elevation="floating" style={{ padding: 20, borderRadius: 32 }}>
        <Calendar range defaultValue={["2026-05-12", "2026-05-20"]} isDateDisabled={(each) => each.endsWith("8")} />
      </GlassSurface>
      <div style={card}>
        <Calendar defaultValue="2026-02-11" disabled />
      </div>
      <div style={card}>
        <Calendar data-testid="today" />
      </div>
      <DateField variant="glass" aria-label="떠나는 날" defaultValue="2026-03-14" data-testid="glass" />
    </div>
  );
}
