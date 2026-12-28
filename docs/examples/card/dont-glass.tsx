import { Card, CardBody, CardHeader, Text } from "@mulbit/react";

export default function DontGlass() {
  return (
    <Card variant="glass" style={{ width: 260 }}>
      <CardHeader title="준비물" />
      <CardBody>
        <Text textStyle="t4">미끄럽지 않은 신발과 바람막이를 챙겨 오세요. 물병은 직접 가져오시면 따뜻한 차를 담아드려요.</Text>
      </CardBody>
    </Card>
  );
}
