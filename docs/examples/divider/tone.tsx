import { Fragment } from "react";
import { Card, Divider, HStack, Text, VStack } from "@mulbit/react";

const hours = [
  ["오전 6시", "0.4m"],
  ["정오", "0.6m"],
  ["오후 6시", "1.1m"],
];

export default function Tone() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <VStack gap="x0_5">
        <Text textStyle="t3" tone="neutralMuted">
          지금 파도
        </Text>
        <Text textStyle="t9" weight="bold">
          0.5m
        </Text>
      </VStack>
      <Divider />
      <VStack gap="x2_5">
        {hours.map(([hour, height], i) => (
          <Fragment key={hour}>
            {i > 0 && <Divider tone="subtle" />}
            <HStack justify="between">
              <Text tone="neutralMuted">{hour}</Text>
              <Text>{height}</Text>
            </HStack>
          </Fragment>
        ))}
      </VStack>
    </Card>
  );
}
