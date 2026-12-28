import { Card, Switch, VStack } from "@mulbit/react";

export default function DoSteadyLabel() {
  return (
    <Card style={{ width: "min(100%, 260px)" }}>
      <VStack gap="x4">
        <Switch labelPosition="start" size="small" defaultChecked label="위치 기록" />
        <Switch labelPosition="start" size="small" label="자동 재생" />
      </VStack>
    </Card>
  );
}
