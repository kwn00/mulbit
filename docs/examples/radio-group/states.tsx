import { Card, HStack, RadioGroup, RadioGroupItem } from "@mulbit/react";

export default function States() {
  return (
    <HStack gap="x4" wrap justify="center" align="stretch">
      <Card padding="large">
        <RadioGroup label="떠나는 시간" defaultValue="10">
          <RadioGroupItem value="8" label="오전 8시" description="자리가 없어요" disabled />
          <RadioGroupItem value="10" label="오전 10시" />
          <RadioGroupItem value="14" label="오후 2시" />
        </RadioGroup>
      </Card>
      <Card padding="large">
        <RadioGroup label="결제 방법" description="결제한 뒤에는 바꿀 수 없어요" disabled defaultValue="card">
          <RadioGroupItem value="card" label="신용카드" />
          <RadioGroupItem value="transfer" label="계좌이체" />
        </RadioGroup>
      </Card>
    </HStack>
  );
}
