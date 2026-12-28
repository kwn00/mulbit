import { Avatar, HStack } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <HStack gap="x4">
      <Avatar size="large" src="./bg/leaf.webp" badge={<span style={{ background: "var(--mulbit-color-bg-positive-solid)" }} />} />
      <Avatar size="large" fallback="서연" />
      <Avatar size="large" shape="squircle" src="./bg/dusk.webp" />
    </HStack>
  );
}
