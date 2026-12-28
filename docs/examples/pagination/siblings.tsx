import { Pagination, Text, VStack } from "@mulbit/react";

export default function Siblings() {
  return (
    <VStack gap="x5" style={{ width: "100%" }}>
      {[0, 1, 2].map((siblings) => (
        <VStack key={siblings} gap="x2">
          <Text textStyle="t3" tone="neutralMuted" align="center">
            siblings={siblings}
          </Text>
          <Pagination count={24} defaultPage={12} siblings={siblings} aria-label={`양옆에 ${siblings}개`} />
        </VStack>
      ))}
    </VStack>
  );
}
