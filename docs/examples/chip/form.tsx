import { type FormEvent, useState } from "react";
import { ActionButton, Card, ChipGroup, ChipGroupItem, Text, VStack } from "@mulbit/react";

export default function Form() {
  const [sent, setSent] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("time")));
  }

  return (
    <Card padding="large" render={<form onSubmit={submit} />} style={{ width: "min(100%, 340px)" }}>
      <VStack gap="x3">
        <Text as="h3" id="time" textStyle="t6" weight="semibold">
          언제 갈까요?
        </Text>
        <ChipGroup name="time" defaultValue="오전 11시" aria-labelledby="time">
          <ChipGroupItem value="오전 10시" disabled>
            오전 10시
          </ChipGroupItem>
          <ChipGroupItem value="오전 11시">오전 11시</ChipGroupItem>
          <ChipGroupItem value="오후 2시">오후 2시</ChipGroupItem>
          <ChipGroupItem value="오후 4시">오후 4시</ChipGroupItem>
        </ChipGroup>
      </VStack>
      <ActionButton type="submit" fullWidth>
        예약하기
      </ActionButton>
      <Text role="status" textStyle="t4" tone="neutralMuted" align="center">
        {sent ? `${sent}로 보냈어요` : "오전 10시는 자리가 다 찼어요"}
      </Text>
    </Card>
  );
}
