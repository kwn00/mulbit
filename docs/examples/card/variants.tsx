import { Card, CardBody, CardHeader, Text } from "@mulbit/react";

const card = { flex: "1 1 220px", maxWidth: 280 } as const;

export default function Variants() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20, width: "100%" }}>
      <Card style={card}>
        <CardHeader title="저장 공간" description="사진이 가장 많아요" />
        <CardBody>
          <Text textStyle="t9" weight="bold">
            48.2GB
          </Text>
        </CardBody>
      </Card>
      <Card variant="glass" style={card}>
        <CardHeader title="지금 서귀포" description="파도 0.5m, 바람 약함" />
        <CardBody>
          <Text textStyle="t9" weight="bold">
            17°
          </Text>
        </CardBody>
      </Card>
    </div>
  );
}
