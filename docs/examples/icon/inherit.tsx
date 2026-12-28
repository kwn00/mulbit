import { Card, Icon, Text, VStack } from "@mulbit/react";

const icon = (d: string, label?: string) => (
  <Icon size="inherit" label={label}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  </Icon>
);
const pin = "M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const bell = "M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2.5 6.5h-17C4.5 15.5 6 14 6 10zM10 20a2.2 2.2 0 0 0 4 0";

export default function Inherit() {
  return (
    <Card padding="large" style={{ width: "min(100%, 400px)" }}>
      <VStack gap="x2">
        <Text as="h3" textStyle="sectionTitle">
          {icon(pin)} 자주 가는 해변 저장하기
        </Text>
        <Text as="p" tone="neutralMuted">
          지도에서 {icon(pin, "위치")} 버튼을 누르면 해변이 저장돼요. 저장한 해변의 {icon(bell, "알림")} 버튼을 켜면 물때를 미리 알려드려요.
        </Text>
      </VStack>
    </Card>
  );
}
