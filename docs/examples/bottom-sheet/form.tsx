import { type FormEvent, useState } from "react";
import { ActionButton, BottomSheet, ChipGroup, ChipGroupItem, TextArea, VStack } from "@mulbit/react";

export default function Form() {
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState("");

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 여기서 서버로 보냅니다.
    setOpen(false);
    setReview("");
  }

  return (
    <BottomSheet.Root
      open={open}
      onOpenChange={(next, details) => {
        // 쓰던 글이 있으면 실수로 닫히지 않게 합니다. 닫기 버튼과 Esc로는 닫힙니다.
        if (!next && review && (details.reason === "swipe" || details.reason === "outside-press")) return details.cancel();
        setOpen(next);
      }}
    >
      <BottomSheet.Trigger render={<ActionButton variant="glass">후기 쓰기</ActionButton>} />
      <BottomSheet.Content title="산책은 어땠나요?" description="모래톱 산책로, 6월 14일">
        <form onSubmit={send}>
          <BottomSheet.Body>
            <VStack gap="x4">
              <ChipGroup name="mood" defaultValue="calm" aria-label="느낌">
                <ChipGroupItem value="calm">조용했어요</ChipGroupItem>
                <ChipGroupItem value="view">풍경이 좋았어요</ChipGroupItem>
                <ChipGroupItem value="hard">힘들었어요</ChipGroupItem>
              </ChipGroup>
              <TextArea aria-label="후기" name="review" placeholder="다음에 걸을 사람에게 알려주고 싶은 것을 적어주세요" value={review} onValueChange={setReview} />
            </VStack>
          </BottomSheet.Body>
          <BottomSheet.Footer>
            <ActionButton type="submit" size="large" disabled={!review}>
              후기 남기기
            </ActionButton>
          </BottomSheet.Footer>
        </form>
      </BottomSheet.Content>
    </BottomSheet.Root>
  );
}
