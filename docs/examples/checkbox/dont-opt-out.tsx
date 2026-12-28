import { Card, Checkbox, VStack } from "@mulbit/react";

export default function DontOptOut() {
  return (
    <Card>
      <VStack gap="x5" align="start">
        <Checkbox label="서비스 이용약관 (필수)" />
        <Checkbox defaultChecked label="할인 소식 받기 (선택)" />
      </VStack>
    </Card>
  );
}
