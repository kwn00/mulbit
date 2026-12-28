import { Card, Checkbox, CheckboxGroup } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="large" style={{ width: "min(100%, 320px)" }}>
      <CheckboxGroup label="바다에 가져갈 것" defaultValue={["towel", "sunscreen"]}>
        <Checkbox value="towel" label="큰 수건" />
        <Checkbox value="sunscreen" label="선크림" />
        <Checkbox value="water" label="마실 물" description="한 사람에 두 병이면 넉넉해요" />
      </CheckboxGroup>
    </Card>
  );
}
