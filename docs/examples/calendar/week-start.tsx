import { Calendar, Card, enLabels, LabelsProvider } from "@mulbit/react";

export default function WeekStart() {
  return (
    <LabelsProvider labels={enLabels}>
      <LabelsProvider labels={{ locale: "en-GB" }}>
        <Card>
          <Calendar weekStartsOn={1} defaultValue="2026-05-14" aria-label="Departure" />
        </Card>
      </LabelsProvider>
    </LabelsProvider>
  );
}
