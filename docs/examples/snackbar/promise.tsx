import { ActionButton, HStack, snackbar } from "@mulbit/react";

/** Stands for a request that takes a while. */
const upload = (count: number, online = true) =>
  new Promise<number>((resolve, reject) => setTimeout(() => (online ? resolve(count) : reject(new Error("offline"))), 2000));

function follow(request: Promise<number>) {
  snackbar.promise(request, {
    loading: "사진을 올리는 중이에요",
    success: (count) => `사진 ${count}장을 올렸어요`,
    error: { title: "사진을 올리지 못했어요", description: "인터넷 연결을 확인해주세요" },
  });
}

export default function Following() {
  return (
    <HStack gap="x2" wrap justify="center">
      <ActionButton onClick={() => follow(upload(3))}>사진 올리기</ActionButton>
      <ActionButton variant="glass" onClick={() => follow(upload(3, false))}>
        연결 없이 올리기
      </ActionButton>
    </HStack>
  );
}
