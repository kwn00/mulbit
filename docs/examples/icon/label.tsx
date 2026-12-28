import { Card, CardHeader, HStack, Icon, Text } from "@mulbit/react";

const line = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const services = [
  ["주차장", true],
  ["샤워실", true],
  ["반려견 동반", false],
] as const;

export default function Label() {
  return (
    <Card style={{ width: "min(100%, 320px)" }}>
      <CardHeader title="함덕 해변" />
      {services.map(([name, yes]) => (
        <HStack key={name} justify="between">
          <Text>{name}</Text>
          <Text tone={yes ? "positive" : "neutralSubtle"}>
            {yes ? <Icon label="있음">{line("M5 12.5l4.5 4.5L19 7.5")}</Icon> : <Icon label="없음">{line("M6 6l12 12M18 6L6 18")}</Icon>}
          </Text>
        </HStack>
      ))}
    </Card>
  );
}
