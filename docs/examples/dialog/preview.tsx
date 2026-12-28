import { ActionButton, Dialog, Switch, VStack } from "@mulbit/react";

export default function Preview() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<ActionButton size="large">앨범 공유하기</ActionButton>} />
      <Dialog.Content title="앨범 공유하기" description="링크를 받은 사람은 로그인하지 않아도 볼 수 있어요.">
        <Dialog.Body>
          <VStack gap="x5">
            <Switch label="사진 내려받기" description="원본 크기로 저장할 수 있어요" labelPosition="start" defaultChecked />
            <Switch label="사진 더하기" description="받은 사람도 앨범에 사진을 올려요" labelPosition="start" />
          </VStack>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton>링크 복사하기</ActionButton>} />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
