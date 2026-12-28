import { Card, Tabs } from "@mulbit/react";

export default function DoEqual() {
  return (
    <Card style={{ width: 300, maxWidth: "100%" }}>
      <Tabs.Root defaultValue="orders">
        <Tabs.List fullWidth aria-label="좋은 예">
          <Tabs.Trigger value="orders">주문</Tabs.Trigger>
          <Tabs.Trigger value="address">배송지</Tabs.Trigger>
          <Tabs.Trigger value="payment">결제 수단</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </Card>
  );
}
