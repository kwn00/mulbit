import { ActionButton, Card, CardFooter, CardHeader } from "@mulbit/react";

const More = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
    <path d="M5.5 12h.01M12 12h.01M18.5 12h.01" />
  </svg>
);

export default function OnContent() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardHeader
        title="속초 바다 앞 방"
        description="6월 14일부터 2박, 두 사람"
        trailing={<ActionButton variant="ghost" size="small" icon={More} aria-label="예약 관리" />}
      />
      <CardFooter>
        <ActionButton variant="brandWeak" size="small">
          길 찾기
        </ActionButton>
        <ActionButton variant="neutralWeak" size="small">
          날짜 바꾸기
        </ActionButton>
        <ActionButton variant="criticalWeak" size="small">
          예약 취소
        </ActionButton>
      </CardFooter>
    </Card>
  );
}
