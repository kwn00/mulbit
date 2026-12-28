import { useState } from "react";
import { ActionButton, Card, QuantityPicker, Text } from "@mulbit/react";

const price = 18000;

export default function Controlled() {
  const [count, setCount] = useState(2);

  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
        <QuantityPicker label="수량" min={1} max={10} value={count} onValueChange={setCount} />
        <Text role="status" textStyle="t7" weight="bold" style={{ lineHeight: "44px" }}>
          {(count * price).toLocaleString("ko-KR")}원
        </Text>
      </div>
      <ActionButton size="large" fullWidth>
        장바구니에 담기
      </ActionButton>
    </Card>
  );
}
