import { Card, ComboboxField } from "@mulbit/react";

const stops = ["망원", "상수", "서강대", "합정", "홍대입구"].map((name) => ({ value: name, label: name }));

export default function DontPlaceholder() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <ComboboxField label="내릴 곳" options={stops} placeholder="입력하거나 눌러서 고르세요" />
    </Card>
  );
}
