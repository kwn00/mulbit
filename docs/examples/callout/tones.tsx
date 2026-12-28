import { Callout } from "@mulbit/react";

export default function Tones() {
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 12 }}>
      <Callout tone="neutral" title="사진은 10장까지 올릴 수 있어요" description="한 장에 20MB를 넘지 않아야 해요." />
      <Callout tone="brand" title="사진 속 글자도 찾아드려요" description="간판이나 메뉴판의 글자를 검색해 보세요." />
      <Callout tone="informative" title="내일 새벽 2시에 점검해요" description="30분 동안 결제를 할 수 없어요." />
      <Callout tone="positive" title="본인 확인을 마쳤어요" description="이제 하루에 500만 원까지 보낼 수 있어요." />
      <Callout tone="warning" title="저장 공간이 거의 찼어요" description="200MB가 남았어요. 곧 사진을 올릴 수 없어요." />
      <Callout tone="critical" title="이번 달 요금을 내지 못했어요" description="등록한 카드의 유효 기간이 지났어요." />
    </div>
  );
}
