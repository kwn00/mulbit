import { Card, Text } from "@mulbit/react";

export default function DontBreakWords() {
  return (
    <Card style={{ width: 232 }}>
      <Text as="h3" textStyle="t7" weight="bold" style={{ wordBreak: "normal", textWrap: "wrap" }}>
        바다거북을 만나면 멀리서 지켜봐 주세요
      </Text>
    </Card>
  );
}
