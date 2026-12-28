import { ActionButton, Card, CardHeader, HStack, TextField, VStack } from "@mulbit/react";

export default function Form() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardHeader title="물때 알림 받기" description="물이 많이 빠지는 날 아침에 알려드려요" />
      <VStack gap="x4" render={<form onSubmit={(event) => event.preventDefault()} />}>
        <TextField label="이메일" type="email" name="email" placeholder="name@example.com" />
        <HStack justify="end">
          <ActionButton type="submit">알림 받기</ActionButton>
        </HStack>
      </VStack>
    </Card>
  );
}
