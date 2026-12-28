import { ActionButton, Dialog, HStack } from "@mulbit/react";

export default function Footer() {
  return (
    <HStack gap="x3" wrap justify="center">
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">row</ActionButton>} />
        <Dialog.Content size="small" title="지금 위치를 쓸까요?" description="가까운 곳부터 보여드릴 수 있어요." showCloseButton={false}>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">나중에</ActionButton>} />
            <Dialog.Close render={<ActionButton>위치 켜기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">stack</ActionButton>} />
        <Dialog.Content size="small" title="지금 위치를 쓸까요?" description="가까운 곳부터 보여드릴 수 있어요." showCloseButton={false}>
          <Dialog.Footer layout="stack">
            <Dialog.Close render={<ActionButton variant="ghost">나중에</ActionButton>} />
            <Dialog.Close render={<ActionButton>위치 켜기</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </HStack>
  );
}
