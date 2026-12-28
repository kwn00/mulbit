import { ActionButton, Card, Switch } from "@mulbit/react";

export default function DontSaveButton() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <Switch labelPosition="start" defaultChecked label="새 글 알림" />
      <ActionButton fullWidth>저장</ActionButton>
    </Card>
  );
}
