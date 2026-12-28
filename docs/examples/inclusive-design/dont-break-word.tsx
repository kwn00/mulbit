import { Card, Text } from "@mulbit/react";

export default function DontBreakWord() {
  return (
    <Card style={{ width: 230 }}>
      <Text as="h3" textStyle="t7" weight="bold" style={{ wordBreak: "normal" }}>
        물결이 잔잔해지면 알려드릴게요
      </Text>
    </Card>
  );
}
