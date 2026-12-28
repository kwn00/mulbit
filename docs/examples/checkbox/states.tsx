import { Card, Checkbox, VStack } from "@mulbit/react";

export default function States() {
  return (
    <Card padding="large">
      <VStack gap="x5" align="start">
        <Checkbox indeterminate label="사진 12장 중 3장" description="앨범에서 일부만 골랐어요" />
        <Checkbox disabled label="원본으로 보내기" description="와이파이에 연결하면 고를 수 있어요" />
        <Checkbox readOnly defaultChecked label="사용 설명서 포함" description="바꿀 수 없지만 값은 그대로 전달돼요" />
      </VStack>
    </Card>
  );
}
