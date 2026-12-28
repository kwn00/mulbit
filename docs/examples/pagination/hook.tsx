import { ActionButton, Card, CardBody, HStack, Text, usePagination } from "@mulbit/react";

const pages = [
  "물가에 앉으면 먼저 귀가 열린다. 눈은 그다음이다. 한참을 듣고 나서야 물결이 어디로 가는지 보인다.",
  "물은 같은 자리를 두 번 지나지 않지만 소리는 늘 같은 곳에서 난다. 돌이 거기 있기 때문이다.",
  "해가 지면 물빛은 하늘보다 조금 늦게 어두워진다. 그 사이에 집으로 돌아갈 만큼의 빛이 남는다.",
];

export default function Hook() {
  const { page, hasPrevious, hasNext, setPage } = usePagination({ count: pages.length });

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)" }}>
      <CardBody style={{ minHeight: 84 }}>
        <Text textStyle="articleBody">{pages[page - 1]}</Text>
      </CardBody>
      <HStack justify="between">
        <ActionButton variant="neutralWeak" size="small" disabled={!hasPrevious} onClick={() => setPage(page - 1)}>
          앞 장
        </ActionButton>
        <Text textStyle="t4" tone="neutralMuted" aria-live="polite">
          {pages.length}장 중 {page}장
        </Text>
        <ActionButton variant="neutralWeak" size="small" disabled={!hasNext} onClick={() => setPage(page + 1)}>
          다음 장
        </ActionButton>
      </HStack>
    </Card>
  );
}
