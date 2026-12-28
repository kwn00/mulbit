import { useState } from "react";
import { Card, ComboboxField } from "@mulbit/react";

const names = ["가지", "감자", "고추", "깻잎", "단호박", "대파", "두부", "마늘", "무", "버섯", "배추", "부추", "상추", "시금치", "애호박", "양배추", "양파", "오이", "콩나물", "토마토"];
const foods = names.map((name) => ({ value: name, label: name }));

export default function Multiple() {
  const [chosen, setChosen] = useState(["두부", "애호박"]);

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <ComboboxField
        label="냉장고에 있는 재료"
        multiple
        clearable
        options={foods}
        value={chosen}
        onValueChange={setChosen}
        placeholder="재료 이름"
        description={chosen.length ? `${chosen.length}가지로 만들 수 있는 요리를 찾아드려요` : "하나만 골라도 요리를 찾아드려요"}
      />
    </Card>
  );
}
