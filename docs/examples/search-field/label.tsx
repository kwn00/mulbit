import { Card, SearchField } from "@mulbit/react";

export default function Label() {
  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <SearchField label="함께 볼 사람" placeholder="이름이나 메일" description="초대한 사람은 앨범에 사진을 더할 수 있어요" />
    </Card>
  );
}
