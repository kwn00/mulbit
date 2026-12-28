import { useState } from "react";
import { ActionButton, HStack, Menu } from "@mulbit/react";

const orders = { near: "가까운 순", popular: "많이 찾는 순", latest: "새로 생긴 순" };

export default function SideOffset() {
  const [order, setOrder] = useState<keyof typeof orders>("near");
  return (
    <HStack gap="x4" wrap justify="center" style={{ marginBottom: 160 }}>
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="glass">덮으며 열기</ActionButton>} />
        <Menu.Content>
          <Menu.Item>길 찾기</Menu.Item>
          <Menu.Item>저장하기</Menu.Item>
          <Menu.Item>공유하기</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger render={<ActionButton variant="glass">{orders[order]}</ActionButton>} />
        <Menu.Content sideOffset={8}>
          <Menu.RadioGroup value={order} onValueChange={(value) => setOrder(value as keyof typeof orders)}>
            {Object.entries(orders).map(([value, label]) => (
              <Menu.RadioItem key={value} value={value}>
                {label}
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Root>
    </HStack>
  );
}
