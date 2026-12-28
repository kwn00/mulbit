import { useState } from "react";
import { Card, CardHeader, List, ListHeader, ListItem } from "@mulbit/react";

const trails = [
  { name: "물안개 전망대", about: "강을 따라 평평한 길", far: "0.4km" },
  { name: "초록 온실", about: "비가 와도 괜찮아요", far: "0.8km" },
  { name: "모래톱 산책로", about: "오후 네 시부터 물이 빠져요", far: "1.2km" },
];

export default function Bleed() {
  const [shown, setShown] = useState("초록 온실");

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardHeader title="지금 걷기 좋은 곳" description="누르면 지도에 길을 보여드려요." />
      <div>
        <ListHeader id="trails" bleed suffix="세 곳">
          가까운 산책로
        </ListHeader>
        <List bleed aria-labelledby="trails">
          {trails.map(({ name, about, far }) => (
            <ListItem key={name} selected={name === shown} onClick={() => setShown(name)} title={name} description={about} suffix={far} />
          ))}
        </List>
      </div>
    </Card>
  );
}
