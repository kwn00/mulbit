import { useState } from "react";
import { Card, Slider, Text } from "@mulbit/react";

const sizes = ["t4", "t5", "t6", "t7", "t8"] as const;

export default function Marks() {
  const [size, setSize] = useState(1);

  return (
    <Card padding="large" style={{ width: "min(100%, 380px)" }}>
      <Text as="p" textStyle={sizes[size]} style={{ minHeight: 90 }}>
        물은 담는 그릇에 따라 모양이 달라져요. 글자도 읽는 사람에 맞춰 커져요.
      </Text>
      <Slider
        label="글자 크기"
        hideLabel
        value={size}
        onValueChange={setSize}
        max={4}
        marks={[{ value: 0, label: "작게" }, { value: 1, label: "보통" }, { value: 2 }, { value: 3 }, { value: 4, label: "크게" }]}
      />
    </Card>
  );
}
