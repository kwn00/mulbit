import { useState } from "react";
import { Card, SelectField } from "@mulbit/react";

const districts: Record<string, string[]> = {
  서울: ["마포구", "성동구", "용산구", "종로구"],
  부산: ["수영구", "영도구", "해운대구"],
  제주: ["서귀포시", "제주시"],
};
const toOptions = (names: string[]) => names.map((name) => ({ value: name, label: name }));

export default function Controlled() {
  const [city, setCity] = useState("서울");
  const [district, setDistrict] = useState("성동구");

  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <SelectField
          label="시/도"
          options={toOptions(Object.keys(districts))}
          value={city}
          onValueChange={(next) => {
            setCity(next);
            setDistrict("");
          }}
        />
        <SelectField
          label="시/군/구"
          options={toOptions(districts[city]!)}
          placeholder="선택"
          value={district}
          onValueChange={setDistrict}
        />
      </div>
    </Card>
  );
}
