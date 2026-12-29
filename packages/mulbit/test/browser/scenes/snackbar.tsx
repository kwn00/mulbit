import { ActionButton } from "../../../src/components/action-button/index.ts";
import { BottomSheet } from "../../../src/components/bottom-sheet/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { FloatingActionButton } from "../../../src/components/floating-action-button/index.ts";
import { snackbar, SnackbarRegion } from "../../../src/components/snackbar/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { InfoCircleIcon } from "../../../src/icons.tsx";

const query = new URLSearchParams(location.search);
/** `&show=stack|kinds|long|one` shows some at once, `&placement=top`, `&max=5`, `&offset=72px`, `&button=20px` has a button that floats so far above the bottom, and `&sheet=plain|snap|write` a sheet with a button that brings one. */
const show = query.get("show");
const stay = { duration: Infinity };

// Called while the module loads, before there is a region.
if (show === "one") snackbar("저장했어요");
if (show === "stack") {
  snackbar({ title: "사진 3장을 앨범에 담았어요", duration: 60_000 });
  snackbar({ title: "동기화를 다시 시작했어요", description: "마지막 동기화는 5분 전이었어요", duration: 60_000 });
  snackbar({ title: "메모를 지웠어요", action: { label: "되돌리기", onClick: () => {} }, duration: 60_000 });
}
if (show === "kinds") {
  snackbar.promise(new Promise(() => {}), { loading: "올리는 중이에요", success: "", error: "" });
  snackbar({ title: "새 버전이 나왔어요", ...stay });
  snackbar.info({ title: "내일 새벽 2시부터 점검해요", description: "그동안 새 글을 올릴 수 없어요", duration: 60_000 });
  snackbar.error({ title: "올리지 못했어요", action: { label: "다시 시도", onClick: () => {} }, duration: 60_000 });
  snackbar.success({ title: "저장했어요", duration: 60_000 });
}
if (show === "long") {
  snackbar.error({
    title: "이 기기에 남은 공간이 없어서 내려받던 파일을 저장하지 못했어요",
    description: "쓰지 않는 파일을 지운 다음 다시 시도해주세요. 지운 파일은 30일 동안 휴지통에 있어요.",
    action: { label: "다시 시도", onClick: () => {} },
    ...stay,
  });
}

let count = 0;
export default function Scene() {
  return (
    <div style={{ padding: 24, display: "flex", flexWrap: "wrap", gap: 12 }}>
      <ActionButton variant="glass" onClick={() => snackbar(`저장했어요 ${++count}`)}>
        알리기
      </ActionButton>
      <ActionButton
        variant="glass"
        onClick={() => snackbar({ title: "메모를 지웠어요", action: { label: "되돌리기", onClick: () => snackbar.success("되돌렸어요") } })}
      >
        지우기
      </ActionButton>
      <ActionButton variant="glass" onClick={() => snackbar.error({ title: "연결이 끊겼어요", description: "다시 연결하고 있어요" })}>
        오류
      </ActionButton>
      <ActionButton
        variant="glass"
        onClick={() =>
          snackbar.promise(new Promise((done) => setTimeout(() => done(3), 1200)), {
            loading: "사진을 올리는 중이에요",
            success: (n) => `사진 ${n}장을 올렸어요`,
            error: "올리지 못했어요",
          })
        }
      >
        올리기
      </ActionButton>
      <ActionButton variant="glass" onClick={() => snackbar({ title: "계속 있어요", icon: <InfoCircleIcon />, duration: Infinity })}>
        계속
      </ActionButton>
      <ActionButton variant="glass" onClick={() => snackbar.dismiss()}>
        모두 닫기
      </ActionButton>
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">창 열기</ActionButton>} />
        <Dialog.Content title="이름 바꾸기">
          <Dialog.Footer>
            <ActionButton onClick={() => snackbar({ title: "이름을 바꿨어요", action: { label: "되돌리기", onClick: () => {} } })}>바꾸기</ActionButton>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      {query.has("sheet") && (
        <BottomSheet.Root defaultOpen snapPoints={query.get("sheet") === "plain" ? undefined : [0.5, 1]}>
          <BottomSheet.Trigger render={<ActionButton variant="glass">후기 쓰기</ActionButton>} />
          <BottomSheet.Content title="산책은 어땠나요?">
            <BottomSheet.Body>{query.get("sheet") === "write" ? <TextField label="후기" /> : "다른 사람이 고르는 데 도움이 돼요."}</BottomSheet.Body>
            <BottomSheet.Footer>
              <BottomSheet.Close render={<ActionButton size="large" variant="neutralWeak">나중에 남기기</ActionButton>} />
              <ActionButton size="large" onClick={() => snackbar.error({ title: "보내지 못했어요. 연결을 확인하고 다시 시도해 주세요", id: "send" })}>
                후기 남기기
              </ActionButton>
            </BottomSheet.Footer>
          </BottomSheet.Content>
        </BottomSheet.Root>
      )}
      <SnackbarRegion
        placement={(query.get("placement") as "top" | null) ?? undefined}
        max={query.get("max") ? Number(query.get("max")) : undefined}
        offset={query.get("offset") ?? undefined}
      />
      {query.has("button") && <FloatingActionButton icon={<InfoCircleIcon />} aria-label="쓰기" style={{ position: "fixed", insetInlineEnd: 20, bottom: query.get("button")! }} />}
    </div>
  );
}
