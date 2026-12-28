import { Card, CardHeader, CardMedia } from "@mulbit/react";

const card = { flex: "1 1 200px", maxWidth: 230 } as const;

export default function Padding() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "start", justifyContent: "center", gap: 20, width: "100%" }}>
      <Card padding="medium" style={card}>
        <CardHeader title="medium" description="둘레에 20px. 목록에 여러 장을 놓을 때 써요." />
      </Card>
      <Card padding="large" style={card}>
        <CardHeader title="large" description="둘레에 24px. 한 장이 화면을 넓게 쓸 때 써요." />
      </Card>
      <Card padding="none" style={card}>
        <CardMedia ratio={2}>
          <img src="./bg/mist.webp" alt="안개 낀 아침 바다" />
        </CardMedia>
      </Card>
    </div>
  );
}
