import { Card, TextArea } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 240 }}>
      <TextArea aria-label="여행 메모" size="medium" minRows={3} defaultValue="아침 물때는 6시 40분. 방파제 끝까지 걸어가면 해가 정면에서 떠요." />
    </Card>
  );
}
