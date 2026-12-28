import { Card, TextArea } from "@mulbit/react";

export default function Variants() {
  return (
    <div style={{ display: "grid", gap: 24, width: "min(100%, 380px)" }}>
      <TextArea variant="glass" aria-label="사진 이야기" minRows={2} placeholder="이 사진에 담긴 이야기를 적어보세요" />
      <Card>
        <TextArea variant="filled" label="앨범 소개" minRows={2} defaultValue="비가 와서 더 좋았던 사흘을 모았어요." />
      </Card>
    </div>
  );
}
