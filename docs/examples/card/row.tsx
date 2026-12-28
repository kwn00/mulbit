import { ActionButton, Card, CardBody, CardFooter, CardHeader, Text } from "@mulbit/react";

const plans = [
  ["하루", "처음 온 분", "장비를 빌려드리고 기초부터 함께해요.", "35,000원"],
  ["주말", "두 번째인 분", "이틀 동안 물때에 맞춰 네 번 들어가요. 점심과 따뜻한 차도 드려요.", "90,000원"],
  ["한 달", "꾸준히 할 분", "원하는 날에 여덟 번 들어가요.", "240,000원"],
];

export default function Row() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, width: "100%" }}>
      {plans.map(([name, who, body, price]) => (
        <Card key={name}>
          <CardHeader title={name} description={who} />
          <CardBody>
            <Text textStyle="t4">{body}</Text>
          </CardBody>
          <CardFooter>
            <Text weight="semibold" style={{ flex: 1 }}>
              {price}
            </Text>
            <ActionButton size="small" variant="neutralWeak" aria-label={`${name} 신청`}>
              신청
            </ActionButton>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
