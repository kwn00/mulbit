import { useState } from "react";
import { Card, RadioGroup, RadioGroupItem, TextField } from "@mulbit/react";

export default function Controlled() {
  const [place, setPlace] = useState("door");

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <RadioGroup label="받을 곳" value={place} onValueChange={setPlace}>
        <RadioGroupItem value="door" label="문 앞" />
        <RadioGroupItem value="office" label="경비실" />
        <RadioGroupItem value="other" label="다른 곳" />
      </RadioGroup>
      {place === "other" && <TextField label="어디에 둘까요?" placeholder="1층 택배 보관함" />}
    </Card>
  );
}
