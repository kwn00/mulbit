import { useState } from "react";
import { ActionButton, Card, QuantityPicker, Text } from "@mulbit/react";

export default function Removable() {
  const [count, setCount] = useState(1);

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, minHeight: 44 }}>
        <Text role="status">{count ? "동백 비누" : "동백 비누를 뺐어요"}</Text>
        {count ? (
          <QuantityPicker aria-label="동백 비누 수량" value={count} onValueChange={setCount} max={10} />
        ) : (
          <ActionButton size="small" variant="neutralWeak" onClick={() => setCount(1)}>
            다시 담기
          </ActionButton>
        )}
      </div>
    </Card>
  );
}
