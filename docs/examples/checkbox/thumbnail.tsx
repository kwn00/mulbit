import { Card, Checkbox, CheckboxGroup } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 200 }}>
      <CheckboxGroup aria-label="바다에 가져갈 것" defaultValue={["towel"]}>
        <Checkbox value="towel" label="큰 수건" />
        <Checkbox value="water" label="마실 물" />
      </CheckboxGroup>
    </Card>
  );
}
