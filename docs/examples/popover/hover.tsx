import { ActionButton, Avatar, Card, HStack, Popover, Text, VStack } from "@mulbit/react";

export default function Hover() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <VStack gap="x3" align="start">
        <Text as="p">비 온 다음 날 아침에 가면 나뭇잎마다 물방울이 맺혀 있어요. 가까이서 보면 숲이 거꾸로 들어 있어요.</Text>
        <HStack gap="x1">
          <Avatar src="./bg/leaf.webp" size="xsmall" />
          <Popover.Root>
            <Popover.Trigger openOnHover render={<ActionButton variant="ghost" size="small">윤슬</ActionButton>} />
            <Popover.Content aria-label="윤슬의 프로필" align="start">
              <VStack gap="x4">
                <HStack gap="x3">
                  <Avatar src="./bg/leaf.webp" size="large" />
                  <VStack>
                    <Text weight="semibold">윤슬</Text>
                    <Text textStyle="t4" tone="onGlassMuted">
                      산책로 32곳을 걸었어요
                    </Text>
                  </VStack>
                </HStack>
                <ActionButton size="small">소식 받기</ActionButton>
              </VStack>
            </Popover.Content>
          </Popover.Root>
        </HStack>
      </VStack>
    </Card>
  );
}
