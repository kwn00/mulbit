import { ActionButton, HStack, snackbar } from "@mulbit/react";

export default function Tones() {
  return (
    <HStack gap="x2" wrap justify="center">
      <ActionButton variant="glass" onClick={() => snackbar("맨 위로 옮겼어요")}>
        알리기
      </ActionButton>
      <ActionButton variant="glass" onClick={() => snackbar.success("예약을 마쳤어요")}>
        성공
      </ActionButton>
      <ActionButton
        variant="glass"
        onClick={() => snackbar.error({ title: "사진을 올리지 못했어요", description: "인터넷 연결을 확인해주세요" })}
      >
        오류
      </ActionButton>
      <ActionButton variant="glass" onClick={() => snackbar.info("내일 새벽 2시부터 점검해요")}>
        안내
      </ActionButton>
    </HStack>
  );
}
