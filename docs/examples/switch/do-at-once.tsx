import { Card, Switch } from "@mulbit/react";

export default function DoAtOnce() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <Switch labelPosition="start" defaultChecked label="새 글 알림" description="바꾸면 바로 저장돼요" />
    </Card>
  );
}
