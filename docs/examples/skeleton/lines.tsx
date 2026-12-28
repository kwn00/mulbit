import { Card, CardBody, CardHeader, Skeleton } from "@mulbit/react";

export default function Lines() {
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16 }}>
      <Card>
        <CardHeader title="비 온 뒤의 숲" description="6월 12일" />
        <CardBody>나뭇잎마다 물방울이 맺혀 있어요. 가까이서 보면 그 안에 숲이 거꾸로 들어 있어요. 손을 대면 금세 사라져요.</CardBody>
      </Card>
      <Card aria-busy>
        <CardHeader title={<Skeleton width="60%" />} description={<Skeleton width="30%" />} />
        <CardBody>
          <Skeleton />
          <Skeleton />
          <Skeleton width="45%" />
        </CardBody>
      </Card>
    </div>
  );
}
