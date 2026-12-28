import { Card, HStack, Icon, Text } from "@mulbit/react";

const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
  </svg>
);
const sizes = [
  ["small", "t4"],
  ["medium", "t5"],
  ["large", "t7"],
] as const;

export default function Sizes() {
  return (
    <Card padding="large" style={{ width: "min(100%, 340px)" }}>
      {sizes.map(([size, textStyle]) => (
        <HStack key={size} gap="x2">
          <Icon size={size}>
            <Pin />
          </Icon>
          <Text textStyle={textStyle} style={{ flex: 1 }}>
            산지등대 앞
          </Text>
          <Text textStyle="t3" tone="neutralSubtle">
            {size}
          </Text>
        </HStack>
      ))}
    </Card>
  );
}
