import { Card, Switch, VStack } from "@mulbit/react";

export default function States() {
  return (
    <Card padding="large">
      <VStack gap="x5" align="start">
        <Switch disabled label="위성 통신" description="이 기기에서는 쓸 수 없어요" />
        <Switch disabled defaultChecked label="긴급 재난 문자" description="지역 정책에 따라 끌 수 없어요" />
        <Switch readOnly defaultChecked label="백업" description="관리자가 켜 두었어요" />
      </VStack>
    </Card>
  );
}
