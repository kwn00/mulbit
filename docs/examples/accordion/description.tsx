import { Accordion, Card } from "@mulbit/react";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

export default function Description() {
  return (
    <Card padding="none" style={{ width: "min(100%, 440px)", margin: "0 auto", padding: "8px 24px" }}>
      <Accordion.Root multiple defaultValue={["ship"]}>
        <Accordion.Item value="ship">
          <Accordion.Trigger prefixIcon={icon("M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM17 18.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z")} description="내일 받을 수 있어요">
            배송
          </Accordion.Trigger>
          <Accordion.Content>오후 2시 전에 주문하면 그날 보내요. 제주와 섬은 하루 더 걸려요.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="pay">
          <Accordion.Trigger prefixIcon={icon("M3 6.500h18v11H3zM3 10.500h18M6.500 14.500h4")} description="카드 끝자리 1234">
            결제
          </Accordion.Trigger>
          <Accordion.Content>물건을 보낼 때 결제돼요. 그 전에는 카드를 바꿀 수 있어요.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="gift" disabled>
          <Accordion.Trigger prefixIcon={icon("M4 9h16v3.500H4zM5.500 12.500h13V20h-13zM12 9v11M12 9c-4 0-5.500-1.500-5.500-3S9.500 3.500 12 9zM12 9c4 0 5.500-1.500 5.500-3S14.500 3.500 12 9z")} description="이 상품은 포장할 수 없어요">
            선물 포장
          </Accordion.Trigger>
          <Accordion.Content>리본과 카드를 고를 수 있어요.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </Card>
  );
}
