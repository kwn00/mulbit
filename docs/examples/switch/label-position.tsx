import { Card, Switch, VStack } from "@mulbit/react";

export default function LabelPosition() {
  return (
    <VStack gap="x4" style={{ width: "min(100%, 340px)" }}>
      <Card>
        <Switch labelPosition="start" defaultChecked label="start" description="설정 화면처럼 스위치를 끝에 맞출 때" />
      </Card>
      <Card>
        <Switch labelPosition="end" defaultChecked label="end" description="다른 내용 곁에 하나만 둘 때" />
      </Card>
    </VStack>
  );
}
