import { ActionButton, Avatar, AvatarGroup, GlassSurface, Text, VStack } from "@mulbit/react";

const people = ["leaf", "mist", "dawn", "reef-night"];

export default function Preview() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 340px)", padding: 24, borderRadius: 32 }}>
      <VStack gap="x5" align="center">
        <Avatar size="xlarge" shape="squircle" src="./bg/reef.webp" />
        <VStack gap="x1" align="center">
          <Text textStyle="t7" weight="semibold">
            느린 바다 모임
          </Text>
          <Text textStyle="t4" tone="neutralMuted">
            서귀포에서 매주 만나요
          </Text>
        </VStack>
        <AvatarGroup size="small" total={24} aria-label="함께하는 사람 24명">
          {people.map((name) => (
            <Avatar key={name} src={`./bg/${name}.webp`} />
          ))}
        </AvatarGroup>
        <ActionButton fullWidth>참여하기</ActionButton>
      </VStack>
    </GlassSurface>
  );
}
