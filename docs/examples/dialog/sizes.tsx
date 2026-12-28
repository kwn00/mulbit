import { ActionButton, Dialog, HStack, Text, TextField } from "@mulbit/react";

export default function Sizes() {
  return (
    <HStack gap="x3" wrap justify="center">
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">small</ActionButton>} />
        <Dialog.Content size="small" title="오늘은 물이 높아요" description="오후 세 시까지는 바닷길이 잠겨 있어요.">
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton>알겠어요</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">medium</ActionButton>} />
        <Dialog.Content title="알림 받을 곳" description="물때가 바뀌기 한 시간 전에 보내드려요.">
          <Dialog.Body>
            <TextField label="메일" type="email" placeholder="name@example.com" />
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">취소</ActionButton>} />
            <Dialog.Close render={<ActionButton>알림 받기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">large</ActionButton>} />
        <Dialog.Content size="large" title="얕은 바다의 아침">
          <Dialog.Body>
            <img
              src="./bg/reef.webp"
              alt="햇빛이 물결 무늬로 비치는 얕은 바다"
              style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: "var(--mulbit-radius-r5)" }}
            />
            <Text as="p" textStyle="t4" tone="onGlassMuted" style={{ marginTop: 12 }}>
              6월 14일 오전 6시 20분, 수심 2m
            </Text>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </HStack>
  );
}
