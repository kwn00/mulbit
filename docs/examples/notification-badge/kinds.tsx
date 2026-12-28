import { GlassSurface, HStack, Icon, NotificationBadge, Text, VStack } from "@mulbit/react";

const Bell = () => (
  <Icon size="large">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2.5 6.5h-17C4.5 15.5 6 14 6 10zM10 20a2.2 2.2 0 0 0 4 0" />
    </svg>
  </Icon>
);
const kinds = [
  ["점", undefined],
  ["숫자", 3],
  ["99보다 많을 때", 128],
] as const;

export default function Kinds() {
  return (
    <GlassSurface material="thick" style={{ width: "min(100%, 360px)", padding: "24px 12px" }}>
      <HStack align="start">
        {kinds.map(([name, count]) => (
          <VStack key={name} gap="x2" align="center" style={{ flex: 1 }}>
            <NotificationBadge count={count}>
              <Bell />
            </NotificationBadge>
            <Text textStyle="t3" tone="neutralMuted">
              {name}
            </Text>
          </VStack>
        ))}
      </HStack>
    </GlassSurface>
  );
}
