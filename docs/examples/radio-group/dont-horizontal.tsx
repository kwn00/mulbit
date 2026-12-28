import { Card, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function DontHorizontal() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <RadioGroup label="사진을 볼 수 있는 사람" orientation="horizontal" defaultValue="friends">
        <RadioGroupItem value="all" label="누구나" />
        <RadioGroupItem value="friends" label="친구와 함께 간 사람" />
        <RadioGroupItem value="me" label="나만 보기" />
      </RadioGroup>
    </Card>
  );
}
