import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { BottomSheet } from "../../../src/components/bottom-sheet/index.ts";
import { Calendar } from "../../../src/components/calendar/index.ts";
import { DateField } from "../../../src/components/date-field/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { Popover } from "../../../src/components/popover/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { enLabels, LabelsProvider } from "../../../src/labels.tsx";

const card = { display: "grid", gap: 20, padding: 20, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" } as const;
const booked = ["2026-03-10", "2026-03-11", "2026-03-24"];

const wide = { width: "100%" };
/** For `checks/days.mjs`, which asks for one of them with `show`. */
const SHOWN = {
  fields: () => (
    <div style={card}>
      <DateField label="묵을 날" range defaultValue={["2026-12-30", "2027-01-02"]} data-testid="years" />
      <DateField label="묵을 날" range size="medium" defaultValue={["2026-12-30", "2027-01-02"]} data-testid="years" />
      <DateField label="떠나는 날" defaultValue="2026-12-30" />
      <DateField label="떠나는 날" size="medium" defaultValue="2026-12-30" />
    </div>
  ),
  /** A form as most are written: every field in an element of its own, in a grid. */
  form: () => (
    <form style={{ display: "grid", gap: 16, padding: 16 }}>
      <div>
        <DateField label="떠나는 날" defaultValue="2026-12-30" />
      </div>
      <div>
        <DateField label="묵을 날" range defaultValue={["2026-12-30", "2027-01-02"]} />
      </div>
    </form>
  ),
  english: () => (
    <LabelsProvider labels={enLabels}>
      <div style={{ ...card, margin: 16 }}>
        <Calendar defaultValue="2026-09-14" />
      </div>
    </LabelsProvider>
  ),
  wide: () => (
    <div style={{ display: "grid", gap: 24, paddingBlock: "150px 1500px" }}>
      <DateField label="떠나는 날" defaultValue="2026-10-29" />
      <Popover.Root>
        <Popover.Trigger render={<ActionButton style={wide}>메모</ActionButton>} />
        <Popover.Content title="메모">
          <div style={{ height: 200 }} />
          <TextField label="적을 것" />
        </Popover.Content>
      </Popover.Root>
    </div>
  ),
  layers: () => (
    <div style={{ display: "grid", gap: 24, justifyItems: "start" }}>
      <BottomSheet.Root>
        <BottomSheet.Trigger render={<ActionButton>시트</ActionButton>} />
        <BottomSheet.Content title="떠나는 날">
          <BottomSheet.Body>
            <Calendar defaultMonth="2026-12" />
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet.Root>
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton>창</ActionButton>} />
        <Dialog.Content title="떠나는 날">
          <Dialog.Body>
            <Calendar defaultMonth="2026-12" />
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
      <Popover.Root>
        <Popover.Trigger render={<ActionButton>풍선</ActionButton>} />
        <Popover.Content title="떠나는 날">
          <Calendar defaultMonth="2026-12" />
        </Popover.Content>
      </Popover.Root>
      <Calendar defaultMonth="2026-12" data-testid="page" />
    </div>
  ),
  /** Boxes that are as wide as what is in them, and give the rest to the words beside it. */
  narrow: () => (
    <LabelsProvider labels={enLabels}>
      {Object.entries({ table: "table", row: "flex", column: "grid" }).map(([name, display]) => (
        <section key={name} data-testid={name} style={{ display, gap: 16, gridTemplateColumns: "min-content min-content 1fr" }}>
          {[
            <DateField key="day" aria-label="Day" locale="ko-KR" defaultValue="2026-12-16" />,
            <Calendar key="month" defaultValue="2026-09-14" />,
            "Rooms are ready from three in the afternoon. ".repeat(6),
          ].map((each, i) => (
            <div key={i} style={{ display: display === "table" ? "table-cell" : undefined }}>
              {each}
            </div>
          ))}
        </section>
      ))}
    </LabelsProvider>
  ),
  /** Read from the right, in a page that does not say so. */
  arabic: () => (
    <LabelsProvider labels={{ ...enLabels, locale: "ar-EG" }}>
      <div style={card}>
        <DateField label="Days" range defaultValue={["2026-12-30", "2027-01-02"]} />
        <DateField label="Days" range defaultValue={["2026-05-13", "2026-05-16"]} />
      </div>
    </LabelsProvider>
  ),
  low: () => (
    <div style={{ width: 308, margin: "0 auto", paddingBlock: "110px 600px" }}>
      <DateField label="떠나는 날" defaultValue="2026-10-29" clearable />
    </div>
  ),
};

export default function Scene() {
  const show = new URLSearchParams(location.search).get("show") as keyof typeof SHOWN | null;
  const Shown = show ? SHOWN[show] : Months;
  return <Shown />;
}

function Months() {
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
