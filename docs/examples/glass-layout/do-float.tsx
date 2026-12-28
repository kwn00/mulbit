import { ActionButton, Card, CardBody } from "@mulbit/react";

export default function DoFloat() {
  return (
    <div style={{ position: "relative", width: 260 }}>
      <Card>
        <CardBody>내용은 불투명한 면에 있어 어디서나 또렷하게 읽힙니다. 그 위에 떠 있는 버튼만 유리입니다.</CardBody>
      </Card>
      <ActionButton variant="glass" size="small" style={{ position: "absolute", right: 12, bottom: -18 }}>
        더 보기
      </ActionButton>
    </div>
  );
}
