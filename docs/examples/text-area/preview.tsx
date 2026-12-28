import { Card, TextArea } from "@mulbit/react";

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 400px)" }}>
      <TextArea
        label="어떤 점이 좋았나요?"
        description="다음에 머물 사람에게 큰 도움이 돼요"
        placeholder="방에서 보이는 풍경, 아침 식사, 가까운 산책길처럼 기억에 남는 것을 적어주세요"
        maxCount={300}
      />
    </Card>
  );
}
