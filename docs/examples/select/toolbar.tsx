import { useState } from "react";
import { Card, CardHeader, List, ListItem, Select } from "@mulbit/react";

const orders = [
  { value: "near", label: "가까운 순" },
  { value: "score", label: "평점 높은 순" },
  { value: "new", label: "새로 생긴 순" },
];
const cafes = [
  { name: "물결 다방", km: 0.4, score: 4.3, opened: 2019 },
  { name: "낮은 창", km: 1.2, score: 4.8, opened: 2021 },
  { name: "이끼", km: 2.1, score: 4.6, opened: 2026 },
];
const compare = {
  near: (a: (typeof cafes)[0], b: (typeof cafes)[0]) => a.km - b.km,
  score: (a: (typeof cafes)[0], b: (typeof cafes)[0]) => b.score - a.score,
  new: (a: (typeof cafes)[0], b: (typeof cafes)[0]) => b.opened - a.opened,
};

export default function Toolbar() {
  const [order, setOrder] = useState<keyof typeof compare>("near");

  return (
    <Card style={{ width: "min(100%, 400px)" }}>
      <CardHeader
        title="근처 카페"
        trailing={
          <Select.Root items={orders} value={order} onValueChange={(next) => next && setOrder(next)}>
            <Select.Trigger size="medium" aria-label="정렬" style={{ width: 148 }} />
            <Select.Content align="end">
              {orders.map(({ value, label }) => (
                <Select.Item key={value} value={value}>
                  {label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        }
      />
      <List bleed>
        {[...cafes].sort(compare[order]).map(({ name, km, score, opened }) => (
          <ListItem key={name} title={name} description={`${km}km, ${opened}년에 열었어요`} suffix={score} />
        ))}
      </List>
    </Card>
  );
}
