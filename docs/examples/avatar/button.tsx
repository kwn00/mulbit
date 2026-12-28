import { Avatar, GlassSurface, HStack, Popover, Text } from "@mulbit/react";

export default function Button() {
  return (
    <GlassSurface style={{ width: "min(100%, 340px)", padding: "10px 12px 10px 20px" }}>
      <HStack justify="between">
        <Text weight="semibold">오늘의 바다</Text>
        <Popover.Root>
          <Popover.Trigger render={<Avatar render={<button type="button" />} src="./bg/leaf.webp" alt="내 계정" />} />
          <Popover.Content align="end" sideOffset={18} title="나무" description="namu@example.com" />
        </Popover.Root>
      </HStack>
    </GlassSurface>
  );
}
