import { Card, Field, SegmentedControl, SegmentedControlItem, TextField } from "@mulbit/react";

export default function FullWidth() {
  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <Field group label="여정">
        <SegmentedControl fullWidth name="trip" defaultValue="round">
          <SegmentedControlItem value="round">왕복</SegmentedControlItem>
          <SegmentedControlItem value="one-way">편도</SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <TextField label="떠나는 곳" defaultValue="완도항" />
      <TextField label="가는 곳" defaultValue="제주항" />
    </Card>
  );
}
