import { useState } from "react";
import { ActionButton, Card, CardHeader, Popover, Switch, Text, VStack } from "@mulbit/react";

const photos = ["reef", "mist", "leaf", "dawn", "dusk", "reef-night"];

export default function Preview() {
  const [dates, setDates] = useState(true);
  const [round, setRound] = useState(false);

  return (
    <Card style={{ width: "min(100%, 400px)" }}>
      <CardHeader
        title="여름 바다"
        description="사진 48장"
        trailing={
          <Popover.Root>
            <Popover.Trigger render={<ActionButton variant="neutralWeak" size="small">보기 설정</ActionButton>} />
            <Popover.Content title="보기 설정" description="이 기기에서만 바뀌어요." align="end">
              <VStack gap="x4">
                <Switch label="찍은 날짜 보이기" labelPosition="start" size="small" checked={dates} onCheckedChange={setDates} />
                <Switch label="둥근 모서리" labelPosition="start" size="small" checked={round} onCheckedChange={setRound} />
              </VStack>
            </Popover.Content>
          </Popover.Root>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {photos.map((photo, i) => (
          <VStack key={photo} gap="x1">
            <img src={`./bg/${photo}.webp`} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: round ? 20 : 6 }} />
            {dates && (
              <Text textStyle="t3" tone="neutralMuted">
                6월 {14 + i}일
              </Text>
            )}
          </VStack>
        ))}
      </div>
    </Card>
  );
}
