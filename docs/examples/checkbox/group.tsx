import { useState } from "react";
import { ActionButton, Card, Checkbox, CheckboxGroup } from "@mulbit/react";

const stays = [
  { name: "파도 소리 방", has: ["sea", "bath"] },
  { name: "감귤밭 집", has: ["kitchen", "pet"] },
  { name: "언덕 위 오두막", has: ["sea", "kitchen", "pet"] },
  { name: "돌담 안채", has: ["bath", "kitchen"] },
];

export default function Group() {
  const [wanted, setWanted] = useState(["sea"]);
  const found = stays.filter((stay) => wanted.every((each) => stay.has.includes(each)));

  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      <CheckboxGroup label="꼭 있어야 하는 것" value={wanted} onValueChange={setWanted}>
        <Checkbox value="sea" label="바다가 보이는 창" />
        <Checkbox value="bath" label="욕조" />
        <Checkbox value="kitchen" label="주방" />
        <Checkbox value="pet" label="반려동물과 함께" />
      </CheckboxGroup>
      <ActionButton fullWidth disabled={found.length === 0}>
        {found.length > 0 ? `숙소 ${found.length}곳 보기` : "맞는 숙소가 없어요"}
      </ActionButton>
    </Card>
  );
}
