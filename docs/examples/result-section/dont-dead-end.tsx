import { Card, ResultSection } from "@mulbit/react";

export default function DontDeadEnd() {
  return (
    <Card padding="none" style={{ width: "min(100%, 300px)" }}>
      <ResultSection size="medium" title="오류" description="요청을 처리할 수 없습니다. (E-4031)" />
    </Card>
  );
}
