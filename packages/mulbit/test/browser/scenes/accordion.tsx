import { Accordion } from "../../../src/components/accordion/index.ts";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Truck = icon("M3 7h11v9H3zM14 10h4l3 3v3h-7M7.5 18.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM17 18.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z");
const Card = icon("M3 6.500h18v11H3zM3 10.500h18");
const variants = ["plain", "separated", "glass"] as const;
const query = new URLSearchParams(location.search);

export default function Scene() {
  const only = query.get("variant");
  return (
    <div style={{ padding: 20, display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start" }}>
      {variants
        .filter((variant) => !only || only === variant)
        .map((variant) => (
          <div key={variant} style={variant === "plain" ? { background: "var(--mulbit-color-bg-layer-default)", padding: "8px 20px", borderRadius: 24 } : undefined}>
            <Accordion.Root variant={variant} defaultValue={["ship"]} multiple>
              <Accordion.Item value="ship">
                <Accordion.Trigger>배송은 얼마나 걸리나요?</Accordion.Trigger>
                <Accordion.Content>
                  오후 두 시까지 주문하면 다음 날 받을 수 있어요. 제주와 섬 지역은 하루나 이틀이 더 걸려요. <a href="#track">배송 조회</a>
                </Accordion.Content>
              </Accordion.Item>
              <Accordion.Item value="pay">
                <Accordion.Trigger description="카드, 계좌 이체, 간편 결제">결제 방법</Accordion.Trigger>
                <Accordion.Content>주문할 때마다 다르게 고를 수 있어요.</Accordion.Content>
              </Accordion.Item>
              <Accordion.Item value="icon">
                <Accordion.Trigger prefixIcon={Truck} description="주문하고 7일 안에">
                  교환이나 환불을 하고 싶은데 어떻게 신청하면 되나요?
                </Accordion.Trigger>
                <Accordion.Content>주문 내역에서 상품을 고르고 이유를 적어 주세요.</Accordion.Content>
              </Accordion.Item>
              <Accordion.Item value="off" disabled>
                <Accordion.Trigger prefixIcon={Card}>지금은 볼 수 없는 항목</Accordion.Trigger>
                <Accordion.Content>내용</Accordion.Content>
              </Accordion.Item>
            </Accordion.Root>
          </div>
        ))}
    </div>
  );
}
