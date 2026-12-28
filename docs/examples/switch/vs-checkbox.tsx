import { ActionButton, Card, Checkbox, HStack, Switch } from "@mulbit/react";

export default function VsCheckbox() {
  return (
    <HStack gap="x4" wrap align="start" style={{ width: "min(100%, 600px)" }}>
      <Card padding="large" style={{ flex: "1 1 240px" }}>
        <Switch labelPosition="start" defaultChecked label="댓글 알림" />
        <Switch labelPosition="start" label="밤에도 알림" />
      </Card>
      <Card padding="large" style={{ flex: "1 1 240px" }}>
        <Checkbox defaultChecked label="댓글 허용하기" />
        <Checkbox label="위치 함께 올리기" />
        <ActionButton fullWidth>글 올리기</ActionButton>
      </Card>
    </HStack>
  );
}
