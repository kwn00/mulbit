import { useState } from "react";
import { Card, CardBody, CardFooter, CardHeader, Text, ToggleButton } from "@mulbit/react";

const heart = (fill: string) => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" />
  </svg>
);

export default function Controlled() {
  const [liked, setLiked] = useState(false);

  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <CardHeader title="비 온 뒤의 숲" />
      <CardBody>
        <Text tone="neutralMuted">나뭇잎마다 물방울이 맺혀 있어요. 가까이서 보면 숲이 거꾸로 들어 있어요.</Text>
      </CardBody>
      <CardFooter>
        <ToggleButton size="small" icon={heart("none")} pressedIcon={heart("currentColor")} aria-label="좋아요" pressed={liked} onPressedChange={setLiked} />
        <Text textStyle="t4" tone="neutralMuted">
          {liked ? 129 : 128}명이 좋아해요
        </Text>
      </CardFooter>
    </Card>
  );
}
