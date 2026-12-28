import { ActionButton, Card, CardBody, CardHeader, Menu, Text } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const More = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
    <path d="M5 12h.01M12 12h.01M19 12h.01" />
  </svg>
);
const Pen = icon("M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3.500 3.500");
const Copy = icon("M9 9h10v11H9zM15 5.500V4H5v11h1.500");
const Share = icon("M12 15V4M8 7.500l4-4 4 4M6 12v8h12v-8");
const Trash = icon("M5 7h14M10 4h4M7 7l.8 13h8.400L17 7M10.500 11v5M13.500 11v5");

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader
        title="제주에서 사흘"
        description="어제 고쳤어요"
        trailing={
          <Menu.Root>
            <Menu.Trigger render={<ActionButton variant="ghost" size="small" icon={More} aria-label="메모 관리" />} />
            <Menu.Content align="end">
              <Menu.Item prefixIcon={Pen}>이름 바꾸기</Menu.Item>
              <Menu.Item prefixIcon={Copy}>복제</Menu.Item>
              <Menu.Item prefixIcon={Share}>공유</Menu.Item>
              <Menu.Separator />
              <Menu.Item prefixIcon={Trash} tone="critical">
                삭제
              </Menu.Item>
            </Menu.Content>
          </Menu.Root>
        }
      />
      <CardBody>
        <Text tone="neutralMuted">첫날은 서쪽 바다를 따라 걷고, 저녁에는 숙소 앞에서 해가 지는 걸 봐요.</Text>
      </CardBody>
    </Card>
  );
}
