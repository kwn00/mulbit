import { useState } from "react";
import { Card, Divider, Switch } from "@mulbit/react";

export default function Controlled() {
  const [notified, setNotified] = useState(true);

  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      <Switch labelPosition="start" checked={notified} onCheckedChange={setNotified} label="알림" description={notified ? "소식이 오면 바로 알려드려요" : "앱을 열어야 소식을 볼 수 있어요"} />
      <Divider />
      <Switch labelPosition="start" size="small" disabled={!notified} defaultChecked label="댓글" />
      <Switch labelPosition="start" size="small" disabled={!notified} defaultChecked label="파도 예보" />
      <Switch labelPosition="start" size="small" disabled={!notified} label="이벤트" />
    </Card>
  );
}
