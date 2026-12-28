import { Calendar, Card } from "@mulbit/react";

export default function States() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 24 }}>
      <Card>
        <Calendar readOnly range defaultValue={["2026-05-13", "2026-05-16"]} aria-label="확정된 일정" />
      </Card>
      <Card>
        <Calendar disabled defaultValue="2026-05-14" aria-label="방을 고른 뒤에 열려요" />
      </Card>
    </div>
  );
}
