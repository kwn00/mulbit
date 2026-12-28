import { Accordion, Card } from "@mulbit/react";

export default function Preview() {
  return (
    <Card padding="none" style={{ width: "min(100%, 440px)", margin: "0 auto", padding: "8px 24px" }}>
      <Accordion.Root defaultValue={["change"]}>
        <Accordion.Item value="change">
          <Accordion.Trigger>날짜를 바꿀 수 있나요?</Accordion.Trigger>
          <Accordion.Content>
            떠나기 하루 전까지는 수수료 없이 바꿀 수 있어요. 예약 보기에서 새 날짜를 골라 주세요.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="refund">
          <Accordion.Trigger>취소하면 언제 돌려받나요?</Accordion.Trigger>
          <Accordion.Content>카드로 냈다면 사흘에서 닷새, 계좌로 보냈다면 다음 날이에요.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="pet">
          <Accordion.Trigger>강아지와 함께 가도 되나요?</Accordion.Trigger>
          <Accordion.Content>숙소마다 달라요. 검색할 때 ‘동물 함께’를 켜면 갈 수 있는 곳만 보여드려요.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </Card>
  );
}
