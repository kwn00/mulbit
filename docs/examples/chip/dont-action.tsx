import { Card, CardHeader, Chip, HStack } from "@mulbit/react";

export default function DontAction() {
  return (
    <Card style={{ width: "min(100%, 300px)" }}>
      <CardHeader title="바다에서.jpg" description="4.2MB" />
      <HStack gap="x2">
        <Chip>저장</Chip>
        <Chip>공유</Chip>
        <Chip>삭제</Chip>
      </HStack>
    </Card>
  );
}
