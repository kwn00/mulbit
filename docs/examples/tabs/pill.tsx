import { useState } from "react";
import { Card, CardHeader, CardMedia, Tabs } from "@mulbit/react";

const shows: Record<string, string[][]> = {
  now: [
    ["reef", "수면 아래", "1월 31일까지"],
    ["leaf", "잎맥의 지도", "2월 14일까지"],
  ],
  soon: [
    ["dawn", "새벽의 색", "3월 2일부터"],
    ["mist", "안개를 그리는 법", "4월 10일부터"],
  ],
  past: [
    ["dusk", "해가 진 뒤", "지난해 11월까지"],
    ["reef-night", "밤의 물결", "지난해 8월까지"],
  ],
};

export default function Pill() {
  const [when, setWhen] = useState("now");

  return (
    <Tabs.Root value={when} onValueChange={setWhen} style={{ display: "grid", justifyItems: "center", gap: 20, width: "min(100%, 520px)" }}>
      <Tabs.List variant="pill" aria-label="전시">
        <Tabs.Trigger value="now">전시 중</Tabs.Trigger>
        <Tabs.Trigger value="soon">예정</Tabs.Trigger>
        <Tabs.Trigger value="past">지난 전시</Tabs.Trigger>
      </Tabs.List>
      {Object.entries(shows).map(([value, list]) => (
        <Tabs.Content key={value} value={value} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: "100%" }}>
          {list.map(([picture, title, period]) => (
            <Card key={title}>
              <CardMedia ratio={4 / 3}>
                <img src={`./bg/${picture}.webp`} alt="" />
              </CardMedia>
              <CardHeader title={title} description={period} />
            </Card>
          ))}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
